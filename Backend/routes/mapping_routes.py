from flask import Blueprint, jsonify, request
from services.mapping_service import (
    map_commits_to_students,
    fetch_student_contribution_summary,
    fetch_unmatched_committers,
    manually_assign_committer,
)

mapping_blueprint = Blueprint("mapping", __name__)


@mapping_blueprint.route("/map-commits", methods=["POST"])
def map_commits_route():
    data = request.get_json() or {}
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = map_commits_to_students(int(user_id))
    return jsonify(result), 200


@mapping_blueprint.route("/student-summary", methods=["GET"])
def student_summary_route():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_student_contribution_summary(int(user_id))
    return jsonify(result), 200


@mapping_blueprint.route("/unmatched", methods=["GET"])
def unmatched_committers_route():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_unmatched_committers(int(user_id))
    return jsonify(result), 200


@mapping_blueprint.route("/manual-assign", methods=["POST"])
def manual_assign_route():
    data = request.get_json() or {}
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = manually_assign_committer(data, int(user_id))
    return jsonify(result), 200 if result["success"] else 400