import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, register } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Login({ registerOnly }) {
  const [isRegister, setIsRegister] = useState(!!registerOnly);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = isRegister
        ? await register(form)
        : await login({ email: form.email, password: form.password });
      loginUser(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isRegister ? "Create Account" : "Sign In"}</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            minLength={6}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Loading..." : isRegister ? "Create Profile" : "Login"}
          </button>
        </form>
        <p className="auth-toggle">
          {isRegister ? (
            <>
              Already have a profile? <Link to="/profiles">Choose Profile</Link>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <span
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                }}
              >
                Register
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
