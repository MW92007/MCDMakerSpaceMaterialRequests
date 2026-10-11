from flask import Blueprint, request, jsonify
from datetime import datetime

#allows flask to access Request class and add/get request functions
from models.requests import Request
from data.requests import add_request, get_requests

request_routes = Blueprint("request_routes", __name__)

#allows program to gather process and store requests from website
@request_routes.route("/requests", methods=["POST"])
def create_request():
    data = request.get_json()

    new_request = Request(
        #request_id is temporary for testing before database is established
        request_id=len(get_requests()) + 1,
        student_id=data["student_id"],
        term=data["term"],
        purpose=data["purpose"],
        course_code=data["course_code"],
        material_name=data["material_name"],
        unit_of_measure=data["unit_of_measure"],
        qty_requested=int(data["qty_requested"]),
        date_needed=data["date_needed"],
        #automatically records date and time for request
        submitted_at=datetime.now().isoformat(timespec="seconds")
    )

    add_request(new_request)
    #turns puthon info to json format for database
    return jsonify(new_request.send_to_dict()), 201

#allows program to pull requests
@request_routes.route("/requests", methods=["GET"])
def list_requests():
    requests = get_requests()

    return jsonify([
        request.send_to_dict()
        for request in requests
    ])
