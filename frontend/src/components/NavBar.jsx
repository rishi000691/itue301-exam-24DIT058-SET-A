import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`sidebar ${!token ? 'sidebar-guest' : ''}`} aria-label="Primary">
      <div className="sidebar-brand-row">
        <strong className="sidebar-brand">SwiftParcel</strong>
      </div>
      {token ? (
        <>
          <div className="sidebar-nav">
            <NavLink className="sidebar-link" to="/book">Book Parcel</NavLink>
            <NavLink className="sidebar-link" to="/my-parcels">My Parcels</NavLink>
            {role === 'agent' && <NavLink className="sidebar-link" to="/agent">Agent Panel</NavLink>}
          </div>
          <div className="sidebar-footer">
            <div className="sidebar-user">
              <span className="sidebar-user-name">{customer.name}</span>
              <span className="sidebar-user-role">{role}</span>
            </div>
            <button type="button" className="sidebar-logout" onClick={handleLogout}>Logout</button>
          </div>
        </>
      ) : (
        <NavLink className="sidebar-link" to="/">Login</NavLink>
      )}
    </nav>
  );
}
