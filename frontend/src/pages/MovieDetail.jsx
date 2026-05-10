import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  getMovie,
  getMovieReviews,
  addToWatchlist,
  createReview,
} from "../api";
import { useAuth } from "../context/AuthContext";

const IMG_BASE = "https://image.tmdb.org/t/p/w500";

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [reviewForm, setReviewForm] = useState({ rating: 5, content: "" });
  const [submitting, setSubmitting] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    Promise.all([getMovie(id), getMovieReviews(id)])
      .then(([movieRes, reviewsRes]) => {
        setMovie(movieRes.data);
        setReviews(reviewsRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToWatchlist = async () => {
    if (!user) {
      setMessage("Please login first");
      return;
    }
    try {
      await addToWatchlist({
        tmdb_movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
      });
      setMessage("Added to watchlist!");
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to add");
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setMessage("Please login first");
      return;
    }
    setSubmitting(true);
    try {
      const res = await createReview({
        tmdb_movie_id: movie.id,
        title: movie.title,
        rating: parseInt(reviewForm.rating),
        content: reviewForm.content,
      });
      setReviews([res.data, ...reviews]);
      setReviewForm({ rating: 5, content: "" });
      setMessage("Review submitted!");
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="loading">Loading...</p>;
  if (!movie) return <p className="loading">Movie not found.</p>;

  return (
    <div className="movie-detail">
      <div className="movie-header">
        {movie.poster_path && (
          <img src={`${IMG_BASE}${movie.poster_path}`} alt={movie.title} />
        )}
        <div className="movie-meta">
          <h1>{movie.title}</h1>
          <p className="tagline">{movie.tagline}</p>
          <p className="overview">{movie.overview}</p>
          <div className="details">
            <span>⭐ {movie.vote_average?.toFixed(1)}</span>
            <span>📅 {movie.release_date}</span>
            <span>⏱ {movie.runtime} min</span>
          </div>
          <div className="genres">
            {movie.genres?.map((g) => (
              <span key={g.id} className="genre-tag">
                {g.name}
              </span>
            ))}
          </div>
          <button className="btn-watchlist" onClick={handleAddToWatchlist}>
            + Add to Watchlist
          </button>
          {movie.videos?.results?.length > 0 &&
            (() => {
              const trailer =
                movie.videos.results.find(
                  (v) => v.type === "Trailer" && v.site === "YouTube",
                ) || movie.videos.results.find((v) => v.site === "YouTube");
              return trailer ? (
                <button
                  className="btn-trailer"
                  onClick={() => setShowTrailer(true)}
                >
                  ▶ Watch Trailer
                </button>
              ) : null;
            })()}
          {message && <p className="message">{message}</p>}
        </div>
      </div>

      {showTrailer &&
        (() => {
          const trailer =
            movie.videos.results.find(
              (v) => v.type === "Trailer" && v.site === "YouTube",
            ) || movie.videos.results.find((v) => v.site === "YouTube");
          return trailer ? (
            <div
              className="modal-overlay"
              onClick={() => setShowTrailer(false)}
            >
              <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="modal-close"
                  onClick={() => setShowTrailer(false)}
                >
                  ✕
                </button>
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                  title="Trailer"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : null;
        })()}

      <div className="reviews-section">
        <h2>Reviews</h2>
        {user && (
          <form className="review-form" onSubmit={handleReview}>
            <select
              value={reviewForm.rating}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, rating: e.target.value })
              }
            >
              {[...Array(10)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}/10
                </option>
              ))}
            </select>
            <textarea
              placeholder="Write your review..."
              value={reviewForm.content}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, content: e.target.value })
              }
            />
            <button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
        {reviews.length === 0 ? (
          <p>No reviews yet. Be the first!</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="review-card">
              <div className="review-header">
                <strong>{r.username}</strong>
                <span>⭐ {r.rating}/10</span>
              </div>
              <p>{r.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
