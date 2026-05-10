from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Review

reviews_bp = Blueprint('reviews', __name__)


@reviews_bp.route('/movie/<int:movie_id>', methods=['GET'])
def get_movie_reviews(movie_id):
    reviews = Review.query.filter_by(tmdb_movie_id=movie_id).order_by(Review.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reviews])


@reviews_bp.route('', methods=['POST'])
@jwt_required()
def create_review():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    tmdb_movie_id = data.get('tmdb_movie_id')
    title = data.get('title', '').strip()
    rating = data.get('rating')
    content = data.get('content', '').strip()

    if not tmdb_movie_id or not title or rating is None:
        return jsonify({'error': 'tmdb_movie_id, title, and rating are required'}), 400

    if not isinstance(rating, int) or rating < 1 or rating > 10:
        return jsonify({'error': 'Rating must be an integer between 1 and 10'}), 400

    existing = Review.query.filter_by(user_id=user_id, tmdb_movie_id=tmdb_movie_id).first()
    if existing:
        return jsonify({'error': 'You already reviewed this movie. Use PUT to update.'}), 409

    review = Review(
        user_id=user_id,
        tmdb_movie_id=tmdb_movie_id,
        title=title,
        rating=rating,
        content=content
    )
    db.session.add(review)
    db.session.commit()

    return jsonify(review.to_dict()), 201


@reviews_bp.route('/<int:review_id>', methods=['PUT'])
@jwt_required()
def update_review(review_id):
    user_id = int(get_jwt_identity())
    review = Review.query.filter_by(id=review_id, user_id=user_id).first()

    if not review:
        return jsonify({'error': 'Review not found'}), 404

    data = request.get_json()
    if 'rating' in data:
        rating = data['rating']
        if not isinstance(rating, int) or rating < 1 or rating > 10:
            return jsonify({'error': 'Rating must be an integer between 1 and 10'}), 400
        review.rating = rating
    if 'content' in data:
        review.content = data['content'].strip()

    db.session.commit()
    return jsonify(review.to_dict())


@reviews_bp.route('/<int:review_id>', methods=['DELETE'])
@jwt_required()
def delete_review(review_id):
    user_id = int(get_jwt_identity())
    review = Review.query.filter_by(id=review_id, user_id=user_id).first()

    if not review:
        return jsonify({'error': 'Review not found'}), 404

    db.session.delete(review)
    db.session.commit()
    return jsonify({'message': 'Review deleted'})
