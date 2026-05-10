import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        🎬 MovieSearch
      </Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/watchlist">Watchlist</Link>
            <Link to="/profile" className="nav-avatar-link">
              <div className="nav-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
            </Link>
            <button
              onClick={() => {
                logout();
              }}
              className="btn-logout"
            >
              Logout
            </button>
          </>
        ) : (
          <Link to="/profiles" className="btn-profiles-nav">
            Profiles
          </Link>
        )}
        <button
          onClick={toggleTheme}
          className="btn-theme"
          title="Toggle theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </nav>
  );
}
