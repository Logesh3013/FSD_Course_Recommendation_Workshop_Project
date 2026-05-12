import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { clearSession, getStoredUser } from "../services/api.js";
import "./Layout.css";

export default function Layout({ children }) {
  const user = getStoredUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  /** Avoid duplicating the hero CTA on home; hide header auth on login (tabs handle entry). */
  const hideAuthCta = pathname === "/login" || pathname === "/";

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <span className="logo-mark">◆</span>
          Course<span className="logo-accent">Rec</span>
        </Link>
        <nav className="nav">
          {user && (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
                Dashboard
              </NavLink>
              <NavLink to="/courses" className={({ isActive }) => (isActive ? "active" : "")}>
                Courses
              </NavLink>
              <NavLink to="/recommended" className={({ isActive }) => (isActive ? "active" : "")}>
                For you
              </NavLink>
              <NavLink to="/interests" className={({ isActive }) => (isActive ? "active" : "")}>
                Interests
              </NavLink>
            </>
          )}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <span className="user-pill">{user.name}</span>
              <button type="button" className="btn btn-ghost" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            !hideAuthCta && (
              <Link to="/login?mode=register" className="btn btn-primary">
                Get started
              </Link>
            )
          )}
        </div>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        <p>Course Recommendation Platform</p>
      </footer>
    </div>
  );
}
