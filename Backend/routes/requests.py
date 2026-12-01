from flask import Blueprint, request, jsonify
from data.requests import add_request, get_requests, get_requests_by_student, get_student_id_by_user_id, approve_request, deny_request, get_decision_reasons, get_most_requested_materials, get_request_statistics, get_inventory_analytics
from flask_login import current_user
from routes.permissions import technician_required, student_required


request_routes = Blueprint("request_routes", __name__)

#create material request to db
@request_routes.route("/requests", methods=["POST"])
@student_required
def create_request():
    data = request.get_json(silent=True)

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

    
#allows technicians to approve requests
@request_routes.route("/requests/<int:request_item_id>/approve", methods=["POST"])
@technician_required
def approve_request_route(request_item_id):
    try:
        result = approve_request(request_item_id, current_user.user_id)
        return jsonify(result), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not approve request."}), 500
    
#allows technicians to deny requests
@request_routes.route("/requests/<int:request_item_id>/deny", methods=["POST"])
@technician_required
def deny_request_route(request_item_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data.get("reason_id"):
        return jsonify({"error": "A denial reason is required."}), 400

    try:
        result = deny_request(
            request_item_id,
            current_user.user_id,
            data["reason_id"],
            data.get("decision_note")
        )
        return jsonify(result), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not deny request."}), 500

#allows technicians to retrieve denial reasons
@request_routes.route("/decision-reasons", methods=["GET"])
@technician_required
def list_decision_reasons():
    try:
        reasons = get_decision_reasons()
        return jsonify(reasons), 200

    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not retrieve decision reasons."}), 500
    
#retrieve most requested materials for analytics
@request_routes.route("/analytics/most-requested", methods=["GET"])
@technician_required
def most_requested_materials():
    try:
        materials = get_most_requested_materials()
        return jsonify(materials), 200
    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not retrieve analytics."}), 500

#retrieve request statistics for analytics
@request_routes.route("/analytics/request-statistics", methods=["GET"])
@technician_required
def request_statistics():
    try:
        statistics = get_request_statistics()
        return jsonify(statistics), 200
    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not retrieve request statistics."}), 500

#retrieve current inventory quantities for analytics
@request_routes.route("/analytics/inventory", methods=["GET"])
@technician_required
def inventory_analytics():
    try:
        inventory = get_inventory_analytics()
        return jsonify(inventory), 200
    except Exception:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Could not retrieve inventory analytics."}), 500