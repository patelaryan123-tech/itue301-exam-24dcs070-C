import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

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

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const apptJson = await apptRes.json();
        const docJson = await docRes.json();

        if (!apptRes.ok) {
          throw new Error(apptJson.message || 'Failed to load appointments');
        }

        if (active) {
          setAppointments(apptJson.data || []);
          setDoctors(docJson.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load Doctor Panel data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (apptId) => {
    setBusyId(apptId);
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${apptId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Unable to update status');
        return;
      }

      setAppointments((prev) =>
        prev.map((a) => (a._id === apptId ? { ...a, status: json.data.status } : a))
      );
    } catch {
      setError('Network error while updating appointment status.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setBusyId(doctorId);
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Unable to update availability');
        return;
      }

      setDoctors((prev) =>
        prev.map((d) => (d._id === doctorId ? json.data : d))
      );
    } catch {
      setError('Network error while toggling availability.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Doctor Panel</h2>
          <p className="page-subtitle">
            Manage doctor availability and advance patient visits (booked → checked-in → in-consultation → completed)
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="card">Loading doctor tools...</div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '0.85rem', fontSize: '1.08rem' }}>
              Doctor Availability (Cache-Invalidating Toggle)
            </h3>
            <div className="appointments-grid" style={{ marginTop: 0 }}>
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '0.9rem 1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{doc.name}</div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {doc.specialization} · ₹{doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${doc.isAvailable ? 'btn-primary' : 'btn-secondary'}`}
                    disabled={busyId === doc._id}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <h3 style={{ marginBottom: '0.75rem', fontSize: '1.15rem' }}>
            Appointments ({appointments.length})
          </h3>
          {appointments.length === 0 ? (
            <div className="card" style={{ color: '#64748b' }}>
              No appointments found.
            </div>
          ) : (
            <div className="appointments-grid">
              {appointments.map((appt) => {
                const nextStatus = NEXT_STATUS[appt.status];
                const badgeColor = STATUS_COLOR_MAP[appt.status] || '#6b7280';
                return (
                  <div key={appt._id} className="appointment-card">
                    <div className="appt-header">
                      <span className="appt-no">#{appt.appointmentNo}</span>
                      <span className="badge" style={{ backgroundColor: badgeColor }}>
                        {appt.status}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                      Patient: {appt.patientId?.name || 'Patient'}
                    </div>

                    <div className="appt-meta">
                      <div>
                        <strong>Doctor:</strong> {appt.doctorId?.name || 'Doctor'}
                      </div>
                      <div>
                        <strong>Date:</strong> {formatDateDDMMYYYY(appt.date)} ·{' '}
                        <strong>Slot:</strong> {appt.timeSlot}
                      </div>
                      <div>
                        <strong>Visit:</strong> {appt.visitType}
                        {appt.visitType === 'video' && <span className="video-tag">VIDEO</span>}
                      </div>
                    </div>

                    <div className="appt-footer">
                      <span style={{ fontWeight: 700, color: '#0369a1' }}>₹{appt.fee}</span>
                      {nextStatus && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={busyId === appt._id}
                          onClick={() => handleAdvanceStatus(appt._id)}
                        >
                          {busyId === appt._id ? 'Updating...' : `Move to ${nextStatus}`}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
