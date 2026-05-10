import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (data) => API.post("/auth/login", data);
export const register = (data) => API.post("/auth/register", data);
export const getProfile = () => API.get("/auth/profile");
export const getAllProfiles = () => API.get("/auth/profiles");
export const loginProfile = (data) => API.post("/auth/login-profile", data);

// Movies
export const searchMovies = (query, page = 1) =>
  API.get(`/movies/search?q=${encodeURIComponent(query)}&page=${page}`);
export const getMovie = (id) => API.get(`/movies/${id}`);
export const getPopularMovies = (page = 1) =>
  API.get(`/movies/popular?page=${page}`);
export const getTrendingMovies = (page = 1) =>
  API.get(`/movies/trending?page=${page}`);
export const getGenres = () => API.get("/movies/genres");
export const discoverMovies = (genre, page = 1) =>
  API.get(`/movies/discover?genre=${genre}&page=${page}`);

// Watchlist
export const getWatchlist = () => API.get("/watchlist");
export const addToWatchlist = (data) => API.post("/watchlist", data);
export const updateWatchlistItem = (id, data) =>
  API.put(`/watchlist/${id}`, data);
export const removeFromWatchlist = (id) => API.delete(`/watchlist/${id}`);

// Reviews
export const getMovieReviews = (movieId) =>
  API.get(`/reviews/movie/${movieId}`);
export const createReview = (data) => API.post("/reviews", data);
export const updateReview = (id, data) => API.put(`/reviews/${id}`, data);
export const deleteReview = (id) => API.delete(`/reviews/${id}`);

export default API;
