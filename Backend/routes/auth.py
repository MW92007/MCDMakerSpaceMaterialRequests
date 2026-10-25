from flask import Blueprint, request, jsonify
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.security import check_password_hash

from data.users import get_user_by_email

auth_routes = Blueprint("auth_routes", __name__)

#creates POST endpoint
@auth_routes.route("/login", methods=["POST"])

@auth_routes.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = get_user_by_email(email)

    #dont allow invalid, inactive, or incorrectly assigned accounts
    if (
        user is None
        or not user.is_active
        or user.role not in ("student", "staff", "technician")
        or not check_password_hash(user.password_hash, password)
    ):
        return jsonify({"error": "Invalid email or password."}), 401

    login_user(user)

    return jsonify({
        "message": "Login successful.",
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "role": user.role
        }
    }), 200

@auth_routes.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out successfully."}), 200