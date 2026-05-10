import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProfile } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    getProfile()
      .then((res) => setProfile(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  if (loading) return <p className="loading">Loading...</p>;
  if (!profile) return <p className="loading">Could not load profile.</p>;

  const { stats, reviews } = profile;
  const joinDate = new Date(profile.user.created_at).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.user.username.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h1>{profile.user.username}</h1>
          <p className="profile-email">{profile.user.email}</p>
          <p className="profile-joined">Member since {joinDate}</p>
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat-card">
          <span className="stat-number">{stats.watchlist_count}</span>
          <span className="stat-label">Watchlist</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.watched_count}</span>
          <span className="stat-label">Watched</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.reviews_count}</span>
          <span className="stat-label">Reviews</span>
        </div>
      </div>

      <div className="profile-reviews">
        <h2>My Reviews</h2>
        {reviews.length === 0 ? (
          <p>
            No reviews yet. <Link to="/">Browse movies</Link> to write one!
          </p>
        ) : (
          reviews.map((r) => (
            <Link
              to={`/movie/${r.tmdb_movie_id}`}
              key={r.id}
              className="review-card profile-review-card"
            >
              <div className="review-header">
                <strong>{r.title}</strong>
                <span>⭐ {r.rating}/10</span>
              </div>
              {r.content && <p>{r.content}</p>}
              <span className="review-date">
                {new Date(r.created_at).toLocaleDateString()}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
