import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProfiles, loginProfile } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Profiles() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getAllProfiles()
      .then((res) => setProfiles(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleProfileClick = (profile) => {
    setSelectedProfile(profile);
    setPassword("");
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await loginProfile({ user_id: selectedProfile.id, password });
      loginUser(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    navigate("/");
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="profiles-page">
      {!selectedProfile ? (
        <>
          <h1 className="profiles-title">Who's watching?</h1>
          <div className="profiles-grid">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                className="profile-pick"
                onClick={() => handleProfileClick(profile)}
              >
                <div
                  className="profile-pick-avatar"
                  style={{ background: profile.color }}
                >
                  {profile.username.charAt(0).toUpperCase()}
                </div>
                <span className="profile-pick-name">{profile.username}</span>
              </button>
            ))}
            <button
              className="profile-pick add-profile"
              onClick={() => navigate("/register")}
            >
              <div className="profile-pick-avatar add-avatar">
                <span>+</span>
              </div>
              <span className="profile-pick-name">Add Profile</span>
            </button>
          </div>
          <button className="btn-guest" onClick={handleGuest}>
            Browse as Guest
          </button>
        </>
      ) : (
        <div className="profile-password-screen">
          <button className="back-btn" onClick={() => setSelectedProfile(null)}>
            ← Back
          </button>
          <div
            className="profile-pick-avatar large"
            style={{ background: selectedProfile.color }}
          >
            {selectedProfile.username.charAt(0).toUpperCase()}
          </div>
          <h2>{selectedProfile.username}</h2>
          <form onSubmit={handleLogin} className="profile-password-form">
            {error && <div className="error-msg">{error}</div>}
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
