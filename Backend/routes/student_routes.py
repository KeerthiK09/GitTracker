from flask import Blueprint, request, jsonify
from services.student_service import create_student, fetch_students

student_blueprint = Blueprint("student", __name__)


@student_blueprint.route("/add", methods=["POST"])
def add_student_route():
    data = request.get_json()

    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    if not data.get("full_name") or not data.get("email"):
        return jsonify({
            "success": False,
            "message": "Name and email are required"
        }), 400

    result = create_student(data, int(user_id))

    return jsonify(result), 200 if result["success"] else 400


@student_blueprint.route("/all", methods=["GET"])
def get_students_route():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_students(int(user_id))

    return jsonify(result), 200