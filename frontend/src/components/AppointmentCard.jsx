const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function formatDateDDMMYYYY(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <div className="appointment-card">
      <div className="appt-header">
        <span className="appt-no">#{appointmentNo}</span>
        <span className="badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
        {doctorName}
      </div>

      <div className="appt-meta">
        <div>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)} &nbsp;·&nbsp; <strong>Slot:</strong>{' '}
          {timeSlot}
        </div>
        <div>
          <strong>Visit:</strong> {visitType}
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
      </div>

      <div className="appt-footer">
        <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0369a1' }}>₹{fee}</div>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
