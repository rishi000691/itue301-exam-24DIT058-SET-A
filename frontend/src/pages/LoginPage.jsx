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
    <section>
      <h1>{isRegister ? 'Register' : 'Login'}</h1>
      <form onSubmit={handleSubmit} className="form">
        {isRegister && (
          <>
            <label>Name<input name="name" value={form.name} onChange={handleChange} required /></label>
            <label>Phone<input name="phone" value={form.phone} onChange={handleChange} /></label>
          </>
        )}
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} minLength={6} required />
        </label>
        <button type="submit" disabled={busy}>{isRegister ? 'Create account' : 'Login'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button type="button" className="link-button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
        {isRegister ? 'Already have an account? Login' : 'New customer? Register'}
      </button>
    </section>
  );
}
