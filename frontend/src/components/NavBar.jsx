import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <strong>SwiftParcel</strong>
      {token ? (
        <>
          <Link to="/book">Book Parcel</Link>
          <Link to="/my-parcels">My Parcels</Link>
          {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
          <span className="spacer">{customer.name} ({role})</span>
          <button type="button" onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <Link to="/">Login</Link>
      )}
    </nav>
  );
}
