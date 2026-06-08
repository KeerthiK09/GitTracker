from flask import Blueprint, jsonify, request
from services.contributor_service import sync_contributors_from_commits

contributor_blueprint = Blueprint("contributor", __name__)


@contributor_blueprint.route("/sync", methods=["POST"])
def sync_contributors():
    data = request.get_json() or {}

    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = sync_contributors_from_commits(int(user_id))

    return jsonify(result), 200