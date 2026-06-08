from flask import Blueprint, jsonify, request
from services.analytics_service import (
    fetch_contribution_chart_data,
    fetch_commit_timeline_data,
)

analytics_blueprint = Blueprint("analytics", __name__)


@analytics_blueprint.route("/student-commits", methods=["GET"])
def student_commit_chart():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_contribution_chart_data(int(user_id))
    return jsonify(result), 200


@analytics_blueprint.route("/commit-timeline", methods=["GET"])
def commit_timeline_chart():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_commit_timeline_data(int(user_id))
    return jsonify(result), 200