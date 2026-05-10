import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  getTrendingMovies,
  searchMovies,
  getGenres,
  discoverMovies,
} from "../api";

const IMG_BASE = "https://image.tmdb.org/t/p/w300";

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [mode, setMode] = useState("trending"); // trending | search | genre

  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    getGenres()
      .then((res) => setGenres(res.data.genres || []))
      .catch(() => {});
  }, []);

  const fetchMovies = useCallback(
    async (currentPage) => {
      setLoading(true);
      try {
        let res;
        if (mode === "search" && debouncedQuery) {
          res = await searchMovies(debouncedQuery, currentPage);
        } else if (mode === "genre" && selectedGenre) {
          res = await discoverMovies(selectedGenre, currentPage);
        } else {
          res = await getTrendingMovies(currentPage);
        }
        setMovies(res.data.results || []);
        setTotalPages(Math.min(res.data.total_pages || 1, 500));
      } catch {
        setMovies([]);
      } finally {
        setLoading(false);
      }
    },
    [mode, debouncedQuery, selectedGenre],
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, selectedGenre, mode]);

  useEffect(() => {
    fetchMovies(page);
  }, [page, fetchMovies]);

  useEffect(() => {
    if (debouncedQuery.trim()) {
      setMode("search");
    } else if (!selectedGenre) {
      setMode("trending");
    }
  }, [debouncedQuery, selectedGenre]);

  const handleGenreChange = (genreId) => {
    setSelectedGenre(genreId);
    setQuery("");
    setMode(genreId ? "genre" : "trending");
  };

  const handleClear = () => {
    setQuery("");
    setSelectedGenre("");
    setMode("trending");
  };

  const getTitle = () => {
    if (mode === "search") return `Results for "${debouncedQuery}"`;
    if (mode === "genre") {
      const genre = genres.find((g) => String(g.id) === selectedGenre);
      return genre ? `${genre.name} Movies` : "Movies";
    }
    return "Trending Movies";
  };

  return (
    <div className="home">
      <div className="search-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {(query || selectedGenre) && (
            <button type="button" onClick={handleClear}>
              Clear
            </button>
          )}
        </div>
        <select
          className="genre-select"
          value={selectedGenre}
          onChange={(e) => handleGenreChange(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <h2>{getTitle()}</h2>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : movies.length === 0 ? (
        <p className="no-results">No movies found.</p>
      ) : (
        <>
          <div className="movie-grid">
            {movies.map((movie) => (
              <Link
                to={`/movie/${movie.id}`}
                key={movie.id}
                className="movie-card"
              >
                {movie.poster_path ? (
                  <img
                    src={`${IMG_BASE}${movie.poster_path}`}
                    alt={movie.title}
                  />
                ) : (
                  <div className="no-poster">No Image</div>
                )}
                <div className="movie-info">
                  <h3>{movie.title}</h3>
                  <span className="rating">
                    ⭐ {movie.vote_average?.toFixed(1)}
                  </span>
                  <span className="year">
                    {movie.release_date?.slice(0, 4)}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ← Prev
              </button>
              <span className="page-info">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
