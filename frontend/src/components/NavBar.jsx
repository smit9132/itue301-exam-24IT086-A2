import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="topbar">
      <Link className="brand" to={user ? '/book' : '/'}>
        <span className="brand-mark" aria-hidden="true">
          +
        </span>
        MediSlot
      </Link>
      {user && (
        <nav className="nav-links" aria-label="Main navigation">
          {role === 'doctor' ? (
            <Link to="/doctor">Doctor panel</Link>
          ) : (
            <>
              <Link to="/book">Book appointment</Link>
              <Link to="/my-appointments">My appointments</Link>
            </>
          )}
          <span className="nav-user">{user.name}</span>
          <button className="button button-quiet" onClick={handleLogout}>
            Log out
          </button>
        </nav>
      )}
    </header>
  );
}
