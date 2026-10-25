from functools import wraps
from flask import jsonify
from flask_login import login_required, current_user


def technician_required(route_function):
    @wraps(route_function)
    @login_required
    def wrapper(*args, **kwargs):
        if current_user.role != "technician":
            return jsonify({
                "error": "Technician access required."
            }), 403

        return route_function(*args, **kwargs)

    return wrapper

def student_required(route_function):
    @wraps(route_function)
    @login_required
    def wrapper(*args, **kwargs):
        if current_user.role != "student":
            return jsonify({
                "error": "Student access required."
            }), 403

        return route_function(*args, **kwargs)

    return wrapper