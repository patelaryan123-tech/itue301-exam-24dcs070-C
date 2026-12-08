import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function loadAppointments(silent = false) {
      if (!silent) {
        setLoading(true);
        setError('');
      }
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load appointments');
        }

        const json = await res.json();
        if (active) {
          setAppointments(json.data || []);
        }
      } catch {
        if (active && !silent) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active && !silent) {
          setLoading(false);
        }
      }
    }

    loadAppointments(false);
    const intervalId = setInterval(() => {
      loadAppointments(true);
    }, 10000);

    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError(json.message || 'Unable to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? json.data : item))
      );
    } catch {
      setError('Network error while cancelling appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Appointments</h2>
          <p className="page-subtitle">
            Showing {filteredAppointments.length} of {appointments.length} total bookings · Auto-refreshes every 10s
          </p>
        </div>
        <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          + Book New Appointment
        </Link>
      </div>

      <div className="filters-bar">
        <div>
          <label htmlFor="statusFilter">Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div>
          <label htmlFor="typeFilter">Visit Type:</label>
          <select
            id="typeFilter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <div className="card">Loading your appointments...</div>}
      {!loading && error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card" style={{ textAlign: 'center', color: '#64748b' }}>
          No appointments match your selected filters.
        </div>
      )}

      <div className="appointments-grid">
        {filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Unknown Doctor'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
