export default function DoctorPanel() {
  return (
    <div className="container">
      <div className="card">
        <h2>Doctor Panel</h2>
        <p style={{ marginTop: '0.75rem', color: '#475569' }}>
          Manage patient visit progression (booked → checked-in → in-consultation → completed)
          and toggle doctor availability from this workspace.
        </p>
      </div>
    </div>
  );
}
