from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Watchlist

watchlist_bp = Blueprint('watchlist', __name__)


@watchlist_bp.route('', methods=['GET'])
@jwt_required()
def get_watchlist():
    user_id = int(get_jwt_identity())
    items = Watchlist.query.filter_by(user_id=user_id).order_by(Watchlist.added_at.desc()).all()
    return jsonify([item.to_dict() for item in items])


@watchlist_bp.route('', methods=['POST'])
@jwt_required()
def add_to_watchlist():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    tmdb_movie_id = data.get('tmdb_movie_id')
    title = data.get('title', '').strip()

    if not tmdb_movie_id or not title:
        return jsonify({'error': 'tmdb_movie_id and title are required'}), 400

    existing = Watchlist.query.filter_by(user_id=user_id, tmdb_movie_id=tmdb_movie_id).first()
    if existing:
        return jsonify({'error': 'Movie already in watchlist'}), 409

    item = Watchlist(
        user_id=user_id,
        tmdb_movie_id=tmdb_movie_id,
        title=title,
        poster_path=data.get('poster_path')
    )
    db.session.add(item)
    db.session.commit()

    return jsonify(item.to_dict()), 201


@watchlist_bp.route('/<int:item_id>', methods=['PUT'])
@jwt_required()
def update_watchlist_item(item_id):
    user_id = int(get_jwt_identity())
    item = Watchlist.query.filter_by(id=item_id, user_id=user_id).first()

    if not item:
        return jsonify({'error': 'Item not found'}), 404

    data = request.get_json()
    if 'watched' in data:
        item.watched = data['watched']

    db.session.commit()
    return jsonify(item.to_dict())


@watchlist_bp.route('/<int:item_id>', methods=['DELETE'])
@jwt_required()
def remove_from_watchlist(item_id):
    user_id = int(get_jwt_identity())
    item = Watchlist.query.filter_by(id=item_id, user_id=user_id).first()

    if not item:
        return jsonify({'error': 'Item not found'}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Removed from watchlist'})
