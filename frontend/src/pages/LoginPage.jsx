import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already logged in (or just logged in) -> leave the login page.
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) await api('/auth/register', { method: 'POST', body: form });
      const data = await api('/auth/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      });
      login(data.user, data.token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="login-split">
      <div className="login-brand-panel">
        <img
          src="/images/parcel-shelves.jpg"
          alt="Organized parcel shelves and transport carts inside a SwiftParcel logistics hub"
          className="login-brand-image"
        />
        <div className="login-brand-scrim" aria-hidden="true" />
        <div className="login-brand-content">
          <div className="login-brand-header">
            <span className="login-brand-name">SwiftParcel</span>
            <span className="login-brand-tag">Operations Console</span>
          </div>

          <div className="login-brand-main">
            <h2 className="login-brand-headline">Parcel dispatch and shipment tracking</h2>
            <p className="login-brand-copy">
              Book customer shipments from operational hubs, monitor transit milestones, and manage hub capacity from one workspace.
            </p>
          </div>

          <dl className="login-brand-facts">
            <div className="login-brand-fact">
              <dt>Booking</dt>
              <dd>Instant charge estimates for standard and express tiers</dd>
            </div>
            <div className="login-brand-fact">
              <dt>Tracking</dt>
              <dd>Status visibility from booked through final delivery</dd>
            </div>
            <div className="login-brand-fact">
              <dt>Hub Control</dt>
              <dd>Real-time operational status toggles for dispatch agents</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="login-form-panel">
        <div className="panel login-card">
          <div className="login-card-header">
            <h1 className="page-title">{isRegister ? 'Register' : 'Login'}</h1>
            <p className="page-subtitle">
              {isRegister ? 'Create a customer account to book and track parcels.' : 'Sign in to manage your parcels and bookings.'}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="form">
            {isRegister && (
              <>
                <label className="form-field">
                  <span className="form-label">Name</span>
                  <input name="name" value={form.name} onChange={handleChange} required />
                </label>
                <label className="form-field">
                  <span className="form-label">Phone</span>
                  <input name="phone" value={form.phone} onChange={handleChange} />
                  <span className="form-hint">Optional contact number for delivery updates.</span>
                </label>
              </>
            )}
            <label className="form-field">
              <span className="form-label">Email</span>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span className="form-label">Password</span>
              <input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} required />
              <span className="form-hint">Minimum 6 characters.</span>
            </label>
            <button type="submit" className="btn-primary btn-block" disabled={busy}>
              {isRegister ? 'Create account' : 'Login'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
          <button type="button" className="link-button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
            {isRegister ? 'Already have an account? Login' : 'New customer? Register'}
          </button>
        </div>
      </div>
    </section>
  );
}
