from flask import Blueprint, request, jsonify
from services.history_service import (
    fetch_student_commit_history,
    fetch_students_for_history,
)

history_blueprint = Blueprint("history", __name__)


@history_blueprint.route("/students", methods=["GET"])
def get_students_for_history():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_students_for_history(int(user_id))
    return jsonify(result), 200


@history_blueprint.route("/student-commits", methods=["GET"])
def get_student_commits():
    student_id = request.args.get("student_id")
    user_id = request.args.get("user_id")

    if not student_id:
        return jsonify({
            "success": False,
            "message": "student_id is required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_student_commit_history(int(student_id), int(user_id))
    return jsonify(result), 200