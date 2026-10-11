from flask import Blueprint, request, jsonify
from data.users import get_users, add_user
from models.users import User

auth_routes = Blueprint("auth_routes", __name__)

#creates POST endpoint
@auth_routes.route("/login", methods=["POST"])
def create_user():
    #read json ddata from website
    data = request.get_json()

    user = User(
        user_id=len(get_users()) +1,
        username=data.get("username"),
        password=data.get("password"),
        role=data.get("role")
    )

    add_user(user)
    #responds to site
    return jsonify({
        "message": "Login request received",
        "received": data
    }), 201

@auth_routes.route("/login", methods=["GET"])
def list_users():
    users = get_users()

    return jsonify([
        user.to_dict()
        for user in users
    ])