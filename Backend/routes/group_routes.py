from flask import Blueprint, request, jsonify
from services.group_service import (
    create_new_group,
    fetch_groups,
    fetch_group_contributions,
)

group_blueprint = Blueprint("group", __name__)


@group_blueprint.route("/add", methods=["POST"])
def add_group_route():
    data = request.get_json()

    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = create_new_group(data, int(user_id))

    return jsonify(result), 200 if result["success"] else 400


@group_blueprint.route("/all", methods=["GET"])
def get_groups_route():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_groups(int(user_id))

    return jsonify(result), 200


@group_blueprint.route("/contributions", methods=["GET"])
def get_group_contributions_route():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_group_contributions(int(user_id))

    return jsonify(result), 200