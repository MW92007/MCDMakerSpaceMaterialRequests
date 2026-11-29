from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.security import check_password_hash
from data.users import get_user_by_email, get_user_by_id, save_totp_secret, enable_totp
#for totp
from totp_utils import generate_totp_secret, generate_totp_uri, generate_qr_code, verify_totp_code

auth_routes = Blueprint("auth_routes", __name__)

#keeps the second authentication step valid for five minutes
PENDING_2FA_SECONDS = 300

#clears the temporary login information before or after verification
def clear_pending_2fa():
    session.pop("pending_2fa_user_id", None)
    session.pop("pending_2fa_timestamp", None)

#creates POST endpoint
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

    #require an authenticator code before completing login when 2FA is enabled
    if user.totp_enabled:
        if not user.totp_secret:
            return jsonify({
                "error": "Two-factor authentication needs to be reset."
            }), 403

        #do not leave an existing authenticated session active
        logout_user()
        clear_pending_2fa()

        #stores temporary login information without fully logging the user in
        session["pending_2fa_user_id"] = user.user_id
        session["pending_2fa_timestamp"] = datetime.now(
            timezone.utc
        ).timestamp()

        return jsonify({
            "requires_2fa": True,
            "message": "Enter your authenticator code."
        }), 200

    #allows login normally when 2FA has not been enabled
    clear_pending_2fa()
    login_user(user)

    return jsonify({
        "message": "Login successful.",
        "requires_2fa": False,
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "role": user.role
        }
    }), 200

#verifies the authenticator code before completing login
@auth_routes.route("/verify-2fa", methods=["POST"])
def verify_2fa():
    pending_user_id = session.get("pending_2fa_user_id")
    pending_timestamp = session.get("pending_2fa_timestamp")

    if pending_user_id is None or pending_timestamp is None:
        return jsonify({
            "error": "Please log in with your email and password first."
        }), 401

    elapsed = (
        datetime.now(timezone.utc).timestamp() - pending_timestamp
    )

    #expires the temporary login after five minutes
    if elapsed < 0 or elapsed > PENDING_2FA_SECONDS:
        clear_pending_2fa()
        return jsonify({
            "error": "Your verification session expired. Please log in again."
        }), 401

    data = request.get_json(silent=True) or {}
    code = data.get("code", "")

    user = get_user_by_id(pending_user_id)

    #do not allow invalid, inactive, or non-2fa accounts to complete this step
    if (
        user is None
        or not user.is_active
        or user.role not in ("student", "staff", "technician")
        or not user.totp_enabled
        or not user.totp_secret
        or not verify_totp_code(user.totp_secret, code)
    ):
        return jsonify({"error": "Invalid authenticator code."}), 401

    #clears temporary login information and completes authentication
    clear_pending_2fa()
    login_user(user)

    return jsonify({
        "message": "Login successful.",
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "role": user.role
        }
    }), 200

#starts authenticator setup for a logged-in user
@auth_routes.route("/2fa/setup", methods=["POST"])
@login_required
def setup_2fa():
    if current_user.totp_enabled:
        return jsonify({
            "error": "Two-factor authentication is already enabled."
        }), 409

    #generates a secret and QR code for Google Authenticator
    secret = generate_totp_secret()
    uri = generate_totp_uri(current_user.email, secret)

    save_totp_secret(current_user.user_id, secret)

    return jsonify({
        "message": "Scan the QR code with Google Authenticator, then confirm the code.",
        "qr_code": generate_qr_code(uri),
        "setup_required": True
    }), 200

#confirms the authenticator code before enabling 2FA
@auth_routes.route("/2fa/confirm", methods=["POST"])
@login_required
def confirm_2fa():
    if current_user.totp_enabled:
        return jsonify({
            "error": "Two-factor authentication is already enabled."
        }), 409

    data = request.get_json(silent=True) or {}
    code = data.get("code", "")

    if (
        not current_user.totp_secret
        or not verify_totp_code(current_user.totp_secret, code)
    ):
        return jsonify({"error": "Invalid authenticator code."}), 401

    if not enable_totp(current_user.user_id):
        return jsonify({
            "error": "Could not enable two-factor authentication."
        }), 500

    return jsonify({
        "message": "Two-factor authentication enabled successfully."
    }), 200

@auth_routes.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    clear_pending_2fa()

    return jsonify({"message": "Logged out successfully."}), 200