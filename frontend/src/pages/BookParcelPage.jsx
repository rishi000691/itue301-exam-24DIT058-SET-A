import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  const hasValidWeight = kg >= 0.1 && kg <= 30;
  const weightCharge = hasValidWeight ? Number((20 * kg).toFixed(2)) : null;
  const isExpress = form.serviceType === 'express';
  const estimate =
    hasValidWeight
      ? Math.round((50 + 20 * kg) * (isExpress ? 1.5 : 1))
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">Select an origin hub, enter package weight, and choose a service tier.</p>
        </div>
        <Link to="/my-parcels" className="btn-secondary">My parcels</Link>
      </div>

      <div className="book-layout">
        <div className="panel">
          <h2 className="section-title">Shipment details</h2>
          <p className="section-subtitle">All fields are required unless marked optional.</p>
          <form onSubmit={handleSubmit} className="form">
            <label className="form-field">
              <span className="form-label">Origin hub</span>
              <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
                <option value="">Select a hub</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city}){hub.isOperational ? '' : ' - closed'}
                  </option>
                ))}
              </select>
              <span className="form-hint">Closed hubs cannot accept new bookings.</span>
            </label>
            <label className="form-field">
              <span className="form-label">Destination city</span>
              <input name="destinationCity" value={form.destinationCity} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span className="form-label">Weight (kg)</span>
              <input type="number" name="weightKg" value={form.weightKg} onChange={handleChange} min="0.1" max="30" step="any" required />
              <span className="form-hint">Accepted weight range: 0.1 kg to 30 kg.</span>
            </label>
            <label className="form-field">
              <span className="form-label">Service type</span>
              <select name="serviceType" value={form.serviceType} onChange={handleChange}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
              <span className="form-hint">Express priority applies a 1.5x multiplier to the base total.</span>
            </label>
            <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Booking...' : 'Book parcel'}</button>
          </form>

          {error && <p className="error">{error}</p>}
          {booked && (
            <div className="success">
              <p>Parcel booked! Tracking ID: <strong>{booked.trackingId}</strong></p>
              <p>Charge: ₹{booked.charge}</p>
              <p>Parcel ID (for agent status updates): <code>{booked._id}</code></p>
            </div>
          )}
        </div>

        <aside className="panel summary-card" aria-label="Price summary">
          <h2 className="section-title">Price summary</h2>
          <p className="section-subtitle">Estimated breakdown before booking.</p>
          <dl className="summary-list">
            <div className="summary-row">
              <dt>Base fee</dt>
              <dd>₹50</dd>
            </div>
            <div className="summary-row">
              <dt>Weight charge (₹20/kg)</dt>
              <dd>{weightCharge !== null ? `₹${weightCharge}` : '--'}</dd>
            </div>
            <div className="summary-row">
              <dt>Express multiplier</dt>
              <dd>{isExpress ? '×1.5' : '×1 (Standard)'}</dd>
            </div>
          </dl>
          <div className="summary-total">
            <span className="summary-total-label">Estimated total</span>
            <span className="summary-total-value">₹{estimate ?? '--'}</span>
          </div>
          <p className="summary-note">Final charge is calculated and verified by the server on submission.</p>
        </aside>
      </div>
    </section>
  );
}
