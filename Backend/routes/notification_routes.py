from flask import Blueprint, request, jsonify
from services.notification_service import send_notification_email

notification_blueprint = Blueprint("notification", __name__)


@notification_blueprint.route("/send", methods=["POST"])
def send_notification():
    data = request.get_json()

    result = send_notification_email(data)

    return jsonify(result), 200 if result["success"] else 400