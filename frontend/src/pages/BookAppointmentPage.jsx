import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const json = await res.json();
        if (active && res.ok && Array.isArray(json.data)) {
          setDoctors(json.data);
          const firstAvailable = json.data.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          } else if (json.data.length > 0) {
            setDoctorId(json.data[0]._id);
          }
        }
      } catch {
        if (active) setError('Unable to load doctors list.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render — never stored in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Failed to book appointment.');
        return;
      }

      setBookedNo(json.data.appointmentNo);
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '580px' }}>
      <div className="card">
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 className="page-title" style={{ fontSize: '1.45rem' }}>
            Book an Appointment
          </h2>
          <p className="page-subtitle">
            Select a specialist, preferred date, and 30-minute morning slot.
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedNo && (
          <div className="alert alert-success">
            Appointment confirmed! Reference No: <strong>{bookedNo}</strong>
          </div>
        )}

        {loadingDoctors ? (
          <p style={{ color: '#64748b' }}>Loading available specialists...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Select Doctor</label>
              <select
                id="doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date</label>
              <input
                id="date"
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Time Slot</label>
              <div className="slot-grid">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="visit-type-grid">
                <button
                  type="button"
                  className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                  onClick={() => setVisitType('in-person')}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>In-Person Visit</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Standard clinic fee</div>
                </button>
                <button
                  type="button"
                  className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Video Consultation</div>
                  <div style={{ fontSize: '0.8rem', color: '#0d9488', fontWeight: 600 }}>
                    20% discount applied
                  </div>
                </button>
              </div>
            </div>

            <div className="fee-banner">
              <span>Payable fee: ₹{payableFee}</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#0369a1' }}>
                {visitType === 'video' ? '80% Video Rate' : '100% Clinic Rate'}
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !doctorId}
              style={{ width: '100%', padding: '0.75rem' }}
            >
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
