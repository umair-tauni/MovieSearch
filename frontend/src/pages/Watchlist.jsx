import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getWatchlist, removeFromWatchlist, updateWatchlistItem } from "../api";

const IMG_BASE = "https://image.tmdb.org/t/p/w200";

export default function Watchlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWatchlist()
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id) => {
    try {
      await removeFromWatchlist(id);
      setItems(items.filter((item) => item.id !== id));
    } catch {}
  };

  const handleToggleWatched = async (item) => {
    try {
      const res = await updateWatchlistItem(item.id, {
        watched: !item.watched,
      });
      setItems(items.map((i) => (i.id === item.id ? res.data : i)));
    } catch {}
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="watchlist-page">
      <h2>My Watchlist</h2>
      {items.length === 0 ? (
        <p>
          Your watchlist is empty. <Link to="/">Browse movies</Link>
        </p>
      ) : (
        <div className="watchlist-grid">
          {items.map((item) => (
            <div
              key={item.id}
              className={`watchlist-card ${item.watched ? "watched" : ""}`}
            >
              <Link to={`/movie/${item.tmdb_movie_id}`}>
                {item.poster_path ? (
                  <img
                    src={`${IMG_BASE}${item.poster_path}`}
                    alt={item.title}
                  />
                ) : (
                  <div className="no-poster small">No Image</div>
                )}
              </Link>
              <div className="watchlist-info">
                <h3>{item.title}</h3>
                <div className="watchlist-actions">
                  <button onClick={() => handleToggleWatched(item)}>
                    {item.watched ? "✅ Watched" : "👁 Mark Watched"}
                  </button>
                  <button
                    className="btn-remove"
                    onClick={() => handleRemove(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
