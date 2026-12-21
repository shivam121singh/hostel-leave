import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (pathname === '/') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user?.role === 'warden' ? '/warden' : user ? '/student' : '/login'} className="brand-mark">
          <span className="brand-title">Galgotias Hostel Portal</span>
          <span className="brand-sub">Leave &amp; Night Outpass · Greater Noida</span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/verify-gate" className="btn btn-secondary">Gate Guard Verify</Link>
          {user?.role === 'warden' && (
            <>
              <Link to="/warden" className="btn btn-secondary">Approvals</Link>
              <Link to="/warden/register-student" className="btn btn-secondary">Pre-Register Student</Link>
            </>
          )}
          {user && (
            <button onClick={handleLogout} className="btn btn-primary">Logout</button>
          )}
        </nav>
      </div>
    </header>
  );
}