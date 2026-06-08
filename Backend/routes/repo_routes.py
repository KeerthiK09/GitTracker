from flask import Blueprint, jsonify, request
from datetime import datetime, timedelta

from db_manager import get_connection
from services.repository_service import (
    fetch_tracked_repositories,
    remove_tracked_repository,
)

repo_blueprint = Blueprint("repo", __name__)


def get_user_id_from_request():
    user_id = request.args.get("user_id")

    if not user_id:
        data = request.get_json(silent=True) or {}
        user_id = data.get("user_id")

    try:
        return int(user_id)
    except (TypeError, ValueError):
        return None


@repo_blueprint.route("/dashboard-stats", methods=["GET"])
def dashboard_stats():
    user_id = get_user_id_from_request()

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM repositories
        WHERE user_id = ?
    """, (user_id,))
    total_repositories = cursor.fetchone()["count"]

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM commits
        WHERE user_id = ?
    """, (user_id,))
    total_commits = cursor.fetchone()["count"]

    cursor.execute("""
        SELECT COUNT(DISTINCT author_email) AS count
        FROM commits
        WHERE user_id = ?
            AND author_email IS NOT NULL
            AND author_email != ''
    """, (user_id,))
    total_students = cursor.fetchone()["count"]

    try:
        cursor.execute("""
            SELECT COUNT(*) AS count
            FROM repositories
            WHERE user_id = ?
        """, (user_id,))
        total_groups = cursor.fetchone()["count"]
    except Exception:
        total_groups = 0

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM commits
        WHERE user_id = ?
            AND lower(COALESCE(quality_flag, '')) IN ('poor', 'warning')
    """, (user_id,))
    low_quality_commits = cursor.fetchone()["count"]

    seven_days_ago = (datetime.utcnow() - timedelta(days=7)).isoformat()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM repositories
        WHERE user_id = ?
            AND (
                last_activity_at IS NULL
                OR last_activity_at = ''
                OR last_activity_at < ?
            )
    """, (user_id, seven_days_ago))
    inactive_repositories = cursor.fetchone()["count"]

    connection.close()

    return jsonify({
        "success": True,
        "total_repositories": total_repositories,
        "total_commits": total_commits,
        "total_students": total_students,
        "total_groups": total_groups,
        "inactive_repositories": inactive_repositories,
        "low_quality_commits": low_quality_commits
    }), 200


@repo_blueprint.route("/tracked", methods=["GET"])
def tracked_repositories():
    user_id = get_user_id_from_request()

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = fetch_tracked_repositories(user_id)
    return jsonify(result), 200


@repo_blueprint.route("/remove", methods=["POST"])
def remove_repository():
    data = request.get_json()
    gitlab_project_id = data.get("gitlab_project_id")
    user_id = data.get("user_id")

    if not gitlab_project_id:
        return jsonify({
            "success": False,
            "message": "gitlab_project_id is required"
        }), 400

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    result = remove_tracked_repository(gitlab_project_id, int(user_id))
    return jsonify(result), 200 if result["success"] else 404