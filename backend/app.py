from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, 
    get_jwt_identity
)
from datetime import timedelta
import os
from dotenv import load_dotenv

load_dotenv()

# ================== CREATE APP FIRST ==================
app = Flask(__name__)

# ================== APP CONFIG ==================
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'fallback-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'mysql+pymysql://root:@localhost/inyoudata')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'fallback-jwt-secret-key')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
app.config['JWT_TOKEN_LOCATION'] = ['headers']
app.config['JWT_HEADER_NAME'] = 'Authorization'
app.config['JWT_HEADER_TYPE'] = 'Bearer'

# ================== INITIALIZE EXTENSIONS WITH APP ==================
from database.db import db
db.init_app(app)

bcrypt = Bcrypt(app)
jwt = JWTManager(app)

# ================== CORS ==================
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "expose_headers": ["Authorization"],
        "supports_credentials": True,
    }
})

# ================== IMPORT MODELS AFTER DB INIT ==================
with app.app_context():
    from models.user import User

# ================== ROUTES ==================
@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        print(f"Login attempt for email: {data.get('email')}")

        user = User.query.filter_by(email=data['email']).first()

        if not user or not user.check_password(data['password']):
            return jsonify({"error": "Invalid email or password"}), 401

        # Create token
        access_token = create_access_token(identity=str(user.user_id))
        print(f"Token created for user_id: {user.user_id}")

        return jsonify({
            "message": "Login successful",
            "user": {
                'user_id': user.user_id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'country': user.country,
                'city': user.city
            },
            "access_token": access_token
        }), 200
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/auth/profile', methods=['GET'])
@jwt_required()
def get_profile():
    try:
        current_user_id = get_jwt_identity()
        print(f"Profile requested - JWT Identity: {current_user_id}")

        user_id_int = int(current_user_id)
        user = User.query.get(user_id_int)

        if not user:
            return jsonify({"error": "User not found"}), 404

        return jsonify({
            "user": {
                'user_id': user.user_id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'country': user.country,
                'city': user.city,
                'created_at': user.created_at.isoformat() if user.created_at else None
            }
        }), 200
        
    except Exception as e:
        print(f"Profile error: {str(e)}")
        return jsonify({"error": str(e)}), 500

# ================== DEBUG ENDPOINTS ==================
@app.route('/api/auth/debug-token', methods=['POST'])
@jwt_required()
def debug_token():
    current_user_id = get_jwt_identity()
    return jsonify({
        "message": "Token is valid!",
        "user_id": current_user_id,
        "token_works": True
    }), 200

@app.route('/api/auth/jwt-config', methods=['GET'])
def jwt_config():
    return jsonify({
        "jwt_secret_key_set": bool(app.config['JWT_SECRET_KEY']),
        "jwt_secret_key_length": len(app.config['JWT_SECRET_KEY']) if app.config['JWT_SECRET_KEY'] else 0,
        "jwt_header_name": app.config['JWT_HEADER_NAME'],
        "jwt_header_type": app.config['JWT_HEADER_TYPE']
    }), 200

@app.route('/api/auth/test-no-jwt', methods=['GET'])
def test_no_jwt():
    return jsonify({"message": "This endpoint doesn't require JWT"}), 200

# ================== BASIC ROUTES ==================
@app.route('/')
def home():
    return jsonify({"message": "InYou API is running"})

@app.route('/api/health')
def health():
    return jsonify({"status": "healthy"})

# ================== CREATE TABLES ==================
with app.app_context():
    db.create_all()
    print("=" * 50)
    print("Database initialized")
    print(f"JWT Secret Key: {'Set' if app.config['JWT_SECRET_KEY'] else 'Not set'}")
    print(f"JWT Secret Key: {app.config['JWT_SECRET_KEY'][:20]}..." if app.config['JWT_SECRET_KEY'] else 'None')
    print("=" * 50)

# ================== MAIN ==================
if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')