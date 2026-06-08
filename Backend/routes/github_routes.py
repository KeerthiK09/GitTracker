from flask import Blueprint, request, jsonify
from services.github_service import (
    verify_github_token,
    fetch_github_repositories,
)

github_blueprint = Blueprint("github", __name__)


@github_blueprint.route("/connect", methods=["POST"])
def connect_github():
    data = request.get_json()
    token = data.get("token", "").strip()

    if not token:
        return jsonify({
            "success": False,
            "message": "GitHub token is required"
        }), 400

    result = verify_github_token(token)
    return jsonify(result), 200 if result["success"] else 401


@github_blueprint.route("/repositories", methods=["POST"])
def get_github_repositories():
    data = request.get_json()
    token = data.get("token", "").strip()
    user_id = data.get("user_id")

    if not token:
        return jsonify({
            "success": False,
            "message": "GitHub token is required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_github_repositories(token, int(user_id))
    return jsonify(result), 200 if result["success"] else 401