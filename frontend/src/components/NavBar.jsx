import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-dot" />
        MediSlot
      </Link>
      <div className="navbar-links">
        {!token ? (
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Login
          </Link>
        ) : (
          <>
            <Link
              to="/book"
              className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
            >
              Book Appointment
            </Link>
            <Link
              to="/my-appointments"
              className={`nav-link ${location.pathname === '/my-appointments' ? 'active' : ''}`}
            >
              My Appointments
            </Link>
            {role === 'doctor' && (
              <Link
                to="/doctor"
                className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
              >
                Doctor Panel
              </Link>
            )}
            <span className="user-pill">
              {user?.name} · {role}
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
