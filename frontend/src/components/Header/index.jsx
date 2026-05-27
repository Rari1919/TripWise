import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../Logo";
import "./Header.css";

function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="brand" to="/">
          <Logo />
          <div className="brand-text">
            <span className="brand-name">TripWise</span>
            <span className="brand-subtitle">Plan simple. Travel smarter.</span>
          </div>
        </Link>
        <nav className="nav">
          <NavLink className="nav-link" to="/">
            Home
          </NavLink>
          <NavLink className="nav-link" to="/trips">
            Trips
          </NavLink>
          <NavLink className="nav-link" to="/chat">
            Chat
          </NavLink>
          {user ? (
            <button className="nav-link nav-button" type="button" onClick={logout}>
              Logout {user.username}
            </button>
          ) : (
            <NavLink className="nav-link" to="/login">
              Login
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
