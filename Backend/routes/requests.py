from flask import Blueprint, request, jsonify
from data.requests import add_request, get_requests, get_requests_by_student, get_student_id_by_user_id
from routes.permissions import technician_required
from flask_login import current_user
from routes.permissions import technician_required, student_required


request_routes = Blueprint("request_routes", __name__)

#create material request to db
@request_routes.route("/requests", methods=["POST"])
@student_required
def create_request():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data."}), 400

    try:
        # Get the student ID from the logged-in user's account
        student_id = get_student_id_by_user_id(current_user.user_id)

        if student_id is None:
            return jsonify({"error": "Student record not found."}), 403

        # Never trust the student ID supplied by the frontend
        data["student_id"] = student_id

        saved_request = add_request(data)
        return jsonify(saved_request), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not save the request."}), 500


#allows program to pull requests
@request_routes.route("/requests", methods=["GET"])
#ensures only technicians can see all requests
@technician_required
def list_requests():
    try:
        requests = get_requests()
        return jsonify(requests), 200

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "could not retrieve requests"}), 500

#lets students see only their own requests
@request_routes.route("/my-requests", methods=["GET"])
@student_required
def list_my_requests():
    try:
        student_id = get_student_id_by_user_id(current_user.user_id)

        if student_id is None:
            return jsonify({"error": "Student record not found."}), 403

        requests = get_requests_by_student(student_id)
        return jsonify(requests), 200

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not retrieve your requests."}), 500