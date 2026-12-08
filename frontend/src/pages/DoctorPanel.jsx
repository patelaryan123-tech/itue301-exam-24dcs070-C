export default function DoctorPanel() {
  return (
    <div className="container">
      <div className="card">
        <h2 className="page-title" style={{ fontSize: '1.5rem' }}>
          Doctor Panel
        </h2>
        <p className="page-subtitle" style={{ marginTop: '0.4rem' }}>
          Lazy-loaded specialist workspace for visit progression and availability management.
        </p>

        <div
          style={{
            marginTop: '1.25rem',
            padding: '1rem',
            background: '#f8fafc',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
          }}
        >
          <strong>Patient Visit Workflow:</strong>
          <p style={{ marginTop: '0.4rem', color: '#475569', fontSize: '0.92rem' }}>
            booked → checked-in → in-consultation → completed
          </p>
        </div>
      </div>
    </div>
  );
}
