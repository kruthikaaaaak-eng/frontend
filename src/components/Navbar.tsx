import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const initials = user?.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() ?? "A";

  const signOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <Link to="/dashboard" className="brand" aria-label="Appointly dashboard">
        <span className="brand-mark">a<span>.</span></span>
        <span>Appointly</span>
      </Link>
      <nav className="primary-nav" aria-label="Primary navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/book">Book</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>
      <div className="nav-actions">
        <Link className="new-booking" to="/book"><Plus size={16} /> New booking</Link>
        <div className="avatar-wrap">
          <button
            type="button"
            className="avatar-button"
            aria-label="Open account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {initials}<i />
          </button>
          {menuOpen && (
            <div className="avatar-menu">
              <span className="menu-user">{user?.name}</span>
              <button type="button" onClick={signOut}>Logout <ChevronDown size={13} /></button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
