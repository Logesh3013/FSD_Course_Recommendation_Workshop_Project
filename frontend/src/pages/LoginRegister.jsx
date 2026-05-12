import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.jsx";
import { login, register, setSession } from "../services/api.js";
import { validatePasswordRules } from "../utils/password.js";
import "./AuthPages.css";

export default function LoginRegister() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(() =>
    searchParams.get("mode") === "register" ? "register" : "login"
  );

  useEffect(() => {
    if (searchParams.get("mode") === "register") setMode("register");
  }, [searchParams]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (mode === "register") {
      const pwdMsg = validatePasswordRules(password);
      if (pwdMsg) {
        setError(pwdMsg);
        return;
      }
    }
    setLoading(true);
    try {
      if (mode === "register") {
        const data = await register({ name, email, password, interests: [] });
        setSession(data.token, data.user);
        navigate("/interests", { replace: true });
      } else {
        const data = await login({ email, password });
        setSession(data.token, data.user);
        navigate(from, { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message || err.message || "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-title">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="auth-sub">
            {mode === "login"
              ? "Sign in to get personalized course picks."
              : "Join to match courses to your interests."}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "tab active" : "tab"}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? "tab active" : "tab"}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "register" && (
              <label className="field">
                <span>Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  disabled={loading}
                />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                disabled={loading}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "register" ? 8 : 1}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                disabled={loading}
              />
            </label>
            {mode === "register" && (
              <p className="password-hint">
                At least 8 characters with a letter, a number, and a special character.
              </p>
            )}
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="auth-footer">
            <Link to="/">← Home</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
