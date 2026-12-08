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
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Panel</h1>
          <p className="page-subtitle">Manage hub operational status and update shipment progress.</p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="agent-layout">
        <div className="panel">
          <h2 className="section-title">Hubs</h2>
          <p className="section-subtitle">Toggle hub availability for new parcel bookings.</p>
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Hubs">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {hubs.map((hub) => (
                  <tr key={hub._id}>
                    <td className="hub-name-cell">{hub.name}</td>
                    <td>{hub.city}</td>
                    <td>
                      <span className={`status-badge ${hub.isOperational ? 'is-operational' : 'is-closed'}`}>
                        {hub.isOperational ? 'Operational' : 'Closed'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="btn-secondary btn-sm" onClick={() => toggleHub(hub._id)}>
                        {hub.isOperational ? 'Close' : 'Open'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h2 className="section-title">Update parcel status</h2>
          <p className="section-subtitle">Advance an active shipment to the next delivery stage.</p>
          <form onSubmit={updateStatus} className="form">
            <label className="form-field">
              <span className="form-label">Parcel ID</span>
              <input value={parcelId} onChange={(e) => setParcelId(e.target.value)} required />
              <span className="form-hint">Use the parcel ID shown on booking confirmation.</span>
            </label>
            <label className="form-field">
              <span className="form-label">New status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {NEXT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <button type="submit" className="btn-primary">Update status</button>
          </form>
          {message && <p className="success">{message}</p>}
        </div>
      </div>
    </section>
  );
}
