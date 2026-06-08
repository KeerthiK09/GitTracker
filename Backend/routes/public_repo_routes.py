from flask import Blueprint, request, jsonify
from services.public_repo_service import import_public_repository

public_repo_blueprint = Blueprint("public_repo", __name__)


@public_repo_blueprint.route("/import", methods=["POST"])
def import_public_repo():
    data = request.get_json()

    repo_url = data.get("repo_url", "").strip()
    user_id = data.get("user_id")

    if not repo_url:
        return jsonify({
            "success": False,
            "message": "Repository URL is required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = import_public_repository(repo_url, int(user_id))
    return jsonify(result), 200 if result["success"] else 400