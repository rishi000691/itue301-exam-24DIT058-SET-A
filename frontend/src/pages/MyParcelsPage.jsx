import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await api('/parcels/my', { token, signal: controller.signal });
        setParcels(res.data);
        setError('');
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        // an aborted (stale) request must not end the loading state of the new one
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [token, logout, navigate]);

  // Filtered during render - no second copy of the list in state.
  const visibleParcels = parcels.filter((p) => statusFilter === 'all' || p.status === statusFilter);
  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    setCancelError('');
    try {
      const res = await api(`/parcels/${target._id}/cancel`, { method: 'PATCH', token });
      // Replace only this parcel's status; every other object stays the same.
      setParcels((current) =>
        current.map((p) => (p._id === target._id ? { ...p, status: res.data.status } : p))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setCancelError(err.message);
    }
  };

  if (loading) {
    return (
      <section aria-busy="true">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Parcels</h1>
            <p className="page-subtitle">Track shipments, review charges, and manage active bookings.</p>
          </div>
          <Link to="/book" className="btn-primary">Book parcel</Link>
        </div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="stat-card">
              <div className="skeleton skeleton-sm" />
              <div className="skeleton skeleton-lg" />
            </div>
          ))}
        </div>
        <div className="grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card">
              <div className="skeleton skeleton-sm" />
              <div className="skeleton skeleton-md" />
              <div className="skeleton skeleton-sm" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track shipments, review charges, and manage active bookings.</p>
        </div>
        <Link to="/book" className="btn-primary">Book parcel</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total</span>
          <span className="stat-value">{totalCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Booked</span>
          <span className="stat-value">{bookedCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">In transit</span>
          <span className="stat-value">{inTransitCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Delivered</span>
          <span className="stat-value">{deliveredCount}</span>
        </div>
      </div>

      <div className="filter-bar">
        <label className="filter-control">
          <span>Filter by status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <span className="result-count">{visibleParcels.length} {visibleParcels.length === 1 ? 'parcel' : 'parcels'}</span>
      </div>

      {cancelError && <p className="error">{cancelError}</p>}

      {visibleParcels.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No parcels to show</p>
          <p className="empty-state-text">
            {parcels.length === 0
              ? 'You have not booked any shipments yet. Create a booking to see tracking updates here.'
              : `No parcels currently have the "${statusFilter}" status.`}
          </p>
          {parcels.length === 0 ? (
            <Link to="/book" className="btn-primary">Book parcel</Link>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setStatusFilter('all')}>Show all parcels</button>
          )}
        </div>
      ) : (
        <div className="grid">
          {visibleParcels.map((p) => (
            <ParcelCard
              key={p._id}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
