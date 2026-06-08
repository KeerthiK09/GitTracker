from flask import Blueprint, request, jsonify
from services.gitlab_services import (
    verify_gitlab_token,
    fetch_gitlab_projects,
    fetch_project_commits,
)

gitlab_blueprint = Blueprint("gitlab", __name__)


@gitlab_blueprint.route("/connect", methods=["POST"])
def connect_gitlab():
    data = request.get_json()
    token = data.get("token", "").strip()

    if not token:
        return jsonify({
            "success": False,
            "message": "GitLab token is required"
        }), 400

    result = verify_gitlab_token(token)
    return jsonify(result), 200 if result["success"] else 401


@gitlab_blueprint.route("/projects", methods=["POST"])
def get_gitlab_projects():
    data = request.get_json()
    token = data.get("token", "").strip()
    user_id = data.get("user_id")

    if not token:
        return jsonify({
            "success": False,
            "message": "GitLab token is required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_gitlab_projects(token, int(user_id))
    return jsonify(result), 200 if result["success"] else 401


@gitlab_blueprint.route("/commits", methods=["POST"])
def get_project_commits():
    data = request.get_json()
    token = data.get("token", "").strip()
    project_id = data.get("project_id")
    user_id = data.get("user_id")
    quality_settings = data.get("quality_settings", {})

    if not token or not project_id:
        return jsonify({
            "success": False,
            "message": "Token and project_id are required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_project_commits(
        token,
        project_id,
        quality_settings,
        int(user_id)
    )

    return jsonify(result), 200 if result["success"] else 400