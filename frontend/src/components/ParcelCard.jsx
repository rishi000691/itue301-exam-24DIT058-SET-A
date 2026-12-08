const STATUS_COLOURS = {
  booked: '#2563eb',
  'in-transit': '#b45309',
  'out-for-delivery': '#7c3aed',
  delivered: '#15803d',
  cancelled: '#b91c1c',
};

// Presentational only: no state, no API calls. Everything comes from props.
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <article className="card">
      <header className="card-header">
        <code className="tracking-id">{trackingId}</code>
        <span className="pill" style={{ '--pill-color': STATUS_COLOURS[status] || '#64748b' }}>
          {status}
        </span>
      </header>
      <div className="card-destination-wrap">
        <span className="card-destination-label">Destination</span>
        <p className="card-destination">{destinationCity}</p>
      </div>
      <div className="card-meta-row">
        <div className="card-meta-specs">
          <span>{weightKg} kg</span>
          {serviceType === 'express' ? (
            <span className="express-tag">EXPRESS</span>
          ) : (
            <span className="service-tag">{serviceType}</span>
          )}
        </div>
        <span className="card-charge">₹{charge}</span>
      </div>
      {status === 'booked' && (
        <div className="card-actions">
          <button type="button" className="btn-danger-outline btn-sm" onClick={() => onCancel(trackingId)}>Cancel</button>
        </div>
      )}
    </article>
  );
}
