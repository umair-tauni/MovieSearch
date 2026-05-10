import requests
from flask import Blueprint, jsonify, request, current_app

movies_bp = Blueprint('movies', __name__)


def tmdb_get(endpoint, params=None):
    base_url = current_app.config['TMDB_BASE_URL']
    api_key = current_app.config['TMDB_API_KEY']
    if not api_key:
        return None, 'TMDB_API_KEY not configured'
    default_params = {'api_key': api_key}
    if params:
        default_params.update(params)
    resp = requests.get(f'{base_url}{endpoint}', params=default_params, timeout=10)
    if resp.status_code != 200:
        return None, f'TMDB API error: {resp.status_code}'
    return resp.json(), None


@movies_bp.route('/search', methods=['GET'])
def search_movies():
    query = request.args.get('q', '').strip()
    page = request.args.get('page', 1, type=int)

    if not query:
        return jsonify({'error': 'Query parameter "q" is required'}), 400

    data, error = tmdb_get('/search/movie', {'query': query, 'page': page})
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)


@movies_bp.route('/<int:movie_id>', methods=['GET'])
def get_movie(movie_id):
    data, error = tmdb_get(f'/movie/{movie_id}', {'append_to_response': 'credits,videos'})
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)


@movies_bp.route('/popular', methods=['GET'])
def popular_movies():
    page = request.args.get('page', 1, type=int)
    data, error = tmdb_get('/movie/popular', {'page': page})
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)


@movies_bp.route('/trending', methods=['GET'])
def trending_movies():
    page = request.args.get('page', 1, type=int)
    data, error = tmdb_get('/trending/movie/week', {'page': page})
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)


@movies_bp.route('/genres', methods=['GET'])
def get_genres():
    data, error = tmdb_get('/genre/movie/list')
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)


@movies_bp.route('/discover', methods=['GET'])
def discover_movies():
    page = request.args.get('page', 1, type=int)
    genre_id = request.args.get('genre', '', type=str)
    params = {'page': page, 'sort_by': 'popularity.desc'}
    if genre_id:
        params['with_genres'] = genre_id
    data, error = tmdb_get('/discover/movie', params)
    if error:
        return jsonify({'error': error}), 502

    return jsonify(data)
