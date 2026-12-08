import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        MediSlot
      </Link>
      <div className="navbar-links">
        {!token ? (
          <Link to="/">Login</Link>
        ) : (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
            {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
              {user?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
