from flask import Blueprint, request, jsonify
from data.requests import add_request, get_requests

request_routes = Blueprint("request_routes", __name__)

#create material request to db
@request_routes.route("/requests", methods=["POST"])
def create_request():
    data = request.get_json()

    try:
        saved_request = add_request(data)
        return jsonify(saved_request), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        #log exception
        import traceback
        traceback.print_exc()
        return jsonify({"error": "could not save the request"}), 500

#allows program to pull requests
@request_routes.route("/requests", methods=["GET"])
def list_requests():
    try:
        requests = get_requests()
        return jsonify(requests), 200

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "could not retrieve requests"}), 500