import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const NEXT_STATUSES = ['in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [status, setStatus] = useState(NEXT_STATUSES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then((res) => setHubs(res.data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError('Unable to load hubs. Please try again.');
      });
    return () => controller.abort();
  }, []);

  const handleError = (err) => {
    if (err.status === 401) {
      logout();
      navigate('/');
      return;
    }
    setError(err.message);
  };

  const toggleHub = async (id) => {
    setError('');
    setMessage('');
    try {
      const res = await api(`/hubs/${id}`, { method: 'PATCH', token });
      setHubs((current) => current.map((h) => (h._id === id ? res.data : h)));
    } catch (err) {
      handleError(err);
    }
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api(`/parcels/${encodeURIComponent(parcelId.trim())}/status`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      setMessage(`${res.data.trackingId} is now ${res.data.status}`);
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <section>
      <h1>Agent Panel</h1>
      {error && <p className="error">{error}</p>}

      <h2>Hubs</h2>
      <ul>
        {hubs.map((hub) => (
          <li key={hub._id}>
            {hub.name} ({hub.city}) - {hub.isOperational ? 'operational' : 'closed'}{' '}
            <button type="button" onClick={() => toggleHub(hub._id)}>
              {hub.isOperational ? 'Close' : 'Open'}
            </button>
          </li>
        ))}
      </ul>

      <h2>Update parcel status</h2>
      <form onSubmit={updateStatus} className="form">
        <label>Parcel ID<input value={parcelId} onChange={(e) => setParcelId(e.target.value)} required /></label>
        <label>
          New status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {NEXT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <button type="submit">Update status</button>
      </form>
      {message && <p className="success">{message}</p>}
    </section>
  );
}
