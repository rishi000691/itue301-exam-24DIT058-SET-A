import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = { originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' };

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then((res) => setHubs(res.data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError('Unable to load hubs. Please try again.');
      });
    return () => controller.abort();
  }, []);

  // Derived during render - not state. Same formula as the server (display only;
  // the server calculates the real charge itself).
  const kg = Number(form.weightKg);
  const estimate =
    kg >= 0.1 && kg <= 30
      ? Math.round((50 + 20 * kg) * (form.serviceType === 'express' ? 1.5 : 1))
      : null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBooked(null);
    setBusy(true);
    try {
      const res = await api('/parcels', {
        method: 'POST',
        token,
        body: { ...form, weightKg: Number(form.weightKg) },
      });
      setBooked(res.data);
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h1>Book a Parcel</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Origin hub
          <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
            <option value="">Select a hub</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} ({hub.city}){hub.isOperational ? '' : ' - closed'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Destination city
          <input name="destinationCity" value={form.destinationCity} onChange={handleChange} required />
        </label>
        <label>
          Weight (kg)
          <input type="number" name="weightKg" value={form.weightKg} onChange={handleChange} min="0.1" max="30" step="any" required />
        </label>
        <label>
          Service type
          <select name="serviceType" value={form.serviceType} onChange={handleChange}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p>Estimated charge: ₹{estimate ?? '--'}</p>
        <button type="submit" disabled={busy}>{busy ? 'Booking...' : 'Book parcel'}</button>
      </form>

      {error && <p className="error">{error}</p>}
      {booked && (
        <div className="success">
          <p>Parcel booked! Tracking ID: <strong>{booked.trackingId}</strong></p>
          <p>Charge: ₹{booked.charge}</p>
          <p>Parcel ID (for agent status updates): <code>{booked._id}</code></p>
        </div>
      )}
    </section>
  );
}
