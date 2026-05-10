from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Watchlist, Review

auth_bp = Blueprint('auth', __name__)

AVATAR_COLORS = ['#e50914', '#b81d24', '#221f1f', '#f5c518', '#0077b6', '#6a0dad', '#2d6a4f', '#d63384']


@auth_bp.route('/profiles', methods=['GET'])
def get_all_profiles():
    users = User.query.order_by(User.created_at.desc()).all()
    profiles = []
    for i, u in enumerate(users):
        profiles.append({
            'id': u.id,
            'username': u.username,
            'color': AVATAR_COLORS[i % len(AVATAR_COLORS)]
        })
    return jsonify(profiles)


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not username or not email or not password:
        return jsonify({'error': 'All fields are required'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already taken'}), 409

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({'token': token, 'user': user.to_dict()}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({'token': token, 'user': user.to_dict()})


@auth_bp.route('/login-profile', methods=['POST'])
def login_profile():
    data = request.get_json()
    user_id = data.get('user_id')
    password = data.get('password', '')

    user = User.query.get(user_id)
    if not user or not user.check_password(password):
        return jsonify({'error': 'Incorrect password'}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({'token': token, 'user': user.to_dict()})


@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    watchlist_count = Watchlist.query.filter_by(user_id=user_id).count()
    watched_count = Watchlist.query.filter_by(user_id=user_id, watched=True).count()
    reviews = Review.query.filter_by(user_id=user_id).order_by(Review.created_at.desc()).all()

    return jsonify({
        'user': user.to_dict(),
        'stats': {
            'watchlist_count': watchlist_count,
            'watched_count': watched_count,
            'reviews_count': len(reviews),
        },
        'reviews': [r.to_dict() for r in reviews]
    })
