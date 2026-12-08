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
        <code>{trackingId}</code>
        <span className="pill" style={{ backgroundColor: STATUS_COLOURS[status] || '#6b7280' }}>
          {status}
        </span>
      </header>
      <p>To: <strong>{destinationCity}</strong></p>
      <p>
        {weightKg} kg · ₹{charge}
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </p>
      {status === 'booked' && (
        <button type="button" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </article>
  );
}
