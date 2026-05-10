# 🎬 MovieSearch

A full-stack web application for discovering movies, managing watchlists, and writing reviews — like a mini IMDb built from scratch.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.x-000000?logo=flask&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![TMDB](https://img.shields.io/badge/TMDB-API-01D277?logo=themoviedatabase&logoColor=white)

## Features

- **🔍 Search** — Search movies by name with debounced input
- **🔥 Trending & Popular** — Browse trending and popular movies
- **🎭 Genre Filter** — Filter movies by genre (Action, Comedy, Horror, etc.)
- **🎬 Movie Details** — View poster, overview, cast, ratings, and watch trailers
- **📋 Watchlist** — Save movies and mark them as watched
- **⭐ Reviews** — Rate movies (1–10) and write reviews
- **👤 Profiles** — Netflix-style profile picker with colored avatars
- **🌙 Dark/Light Theme** — Toggle between dark and light mode
- **🔐 Authentication** — Secure login with JWT tokens and bcrypt password hashing

## Tech Stack

| Layer            | Tools                                                                   |
| ---------------- | ----------------------------------------------------------------------- |
| **Frontend**     | React 18, React Router v7, Axios, Vite, CSS                             |
| **Backend**      | Python, Flask, SQLAlchemy, Flask-JWT-Extended, Flask-Bcrypt, Flask-CORS |
| **Database**     | SQLite                                                                  |
| **External API** | [TMDB](https://www.themoviedb.org/) (The Movie Database)                |

## Project Structure

```
project/
├── backend/
│   ├── app.py              # Flask app entry point
│   ├── config.py            # Configuration & environment variables
│   ├── models.py            # Database models (User, Watchlist, Review)
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Secret keys (not in repo)
│   └── routes/
│       ├── auth.py          # Login, Register, Profiles
│       ├── movies.py        # TMDB proxy (search, trending, details)
│       ├── watchlist.py     # Watchlist CRUD
│       └── reviews.py       # Reviews CRUD
│
├── frontend/
│   ├── index.html           # Single HTML entry point
│   ├── vite.config.js       # Vite dev server config
│   └── src/
│       ├── api.js           # Axios instance + all API calls
│       ├── App.jsx          # Root component with routes
│       ├── context/
│       │   ├── AuthContext.jsx   # Authentication state
│       │   └── ThemeContext.jsx  # Theme toggle state
│       ├── components/
│       │   └── Navbar.jsx   # Navigation bar
│       └── pages/
│           ├── Home.jsx         # Search, trending, genre browse
│           ├── Login.jsx        # Login & Register form
│           ├── Profiles.jsx     # Profile picker screen
│           ├── MovieDetail.jsx  # Movie details + reviews
│           ├── Watchlist.jsx    # User's watchlist
│           └── Profile.jsx     # User profile & stats
```

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 18+
- A free [TMDB API key](https://www.themoviedb.org/settings/api)

### 1. Clone the repo

```bash
git clone https://github.com/umair-tauni/MovieSearch.git
cd MovieSearch
```

### 2. Setup Backend

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` folder:

```env
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
TMDB_API_KEY=your-tmdb-api-key
```

Start the server:

```bash
python app.py
```

Backend runs on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

## How It Works

```
Browser → React (port 3000) → Flask API (port 5000) → SQLite / TMDB API
```

- **Frontend** sends HTTP requests to the backend using Axios
- **Backend** proxies movie requests to TMDB (hides the API key) and manages user data in SQLite
- **JWT tokens** handle authentication — the Axios interceptor auto-attaches tokens to every request
- **Passwords** are hashed with Bcrypt before storing in the database

## API Endpoints

| Method | Endpoint                      | Description           | Auth |
| ------ | ----------------------------- | --------------------- | ---- |
| POST   | `/api/auth/register`          | Create account        | No   |
| POST   | `/api/auth/login`             | Login                 | No   |
| GET    | `/api/auth/profiles`          | All user profiles     | No   |
| GET    | `/api/auth/profile`           | Current user stats    | Yes  |
| GET    | `/api/movies/search?q=`       | Search movies         | No   |
| GET    | `/api/movies/trending`        | Trending movies       | No   |
| GET    | `/api/movies/{id}`            | Movie details         | No   |
| GET    | `/api/movies/genres`          | List genres           | No   |
| GET    | `/api/movies/discover?genre=` | Filter by genre       | No   |
| GET    | `/api/watchlist`              | Get watchlist         | Yes  |
| POST   | `/api/watchlist`              | Add to watchlist      | Yes  |
| PUT    | `/api/watchlist/{id}`         | Toggle watched        | Yes  |
| DELETE | `/api/watchlist/{id}`         | Remove from watchlist | Yes  |
| GET    | `/api/reviews/movie/{id}`     | Get movie reviews     | No   |
| POST   | `/api/reviews`                | Write a review        | Yes  |
| PUT    | `/api/reviews/{id}`           | Edit review           | Yes  |
| DELETE | `/api/reviews/{id}`           | Delete review         | Yes  |

## Security

- Passwords hashed with **Bcrypt** (never stored as plain text)
- **JWT** token-based authentication (stateless, no server sessions)
- **API key hidden** on the backend (never exposed to browser)
- **Ownership checks** — users can only modify their own data
- Secrets stored in `.env` (excluded from version control)
