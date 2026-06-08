from flask import Blueprint, request, jsonify
from services.auth_service import register_admin, login_admin
from db_manager import reset_user_project_data

auth_blueprint = Blueprint("auth", __name__)


@auth_blueprint.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Email and password are required"
        }), 400

    result = register_admin(email, password)

    if result["success"]:
        return jsonify(result), 201

    return jsonify(result), 400


@auth_blueprint.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Email and password are required"
        }), 400

    result = login_admin(email, password)

    if result["success"]:
        return jsonify(result), 200

    return jsonify(result), 401


@auth_blueprint.route("/logout-reset", methods=["POST"])
def logout_and_reset():
    data = request.get_json() or {}
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    try:
        result = reset_user_project_data(int(user_id))
        return jsonify(result), 200 if result["success"] else 500

    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Logout reset failed: {str(e)}"
        }), 500