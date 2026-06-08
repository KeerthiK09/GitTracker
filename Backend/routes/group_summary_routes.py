from flask import Blueprint, jsonify, request
from db_manager import get_connection

group_summary_blueprint = Blueprint("group_summary", __name__)


@group_summary_blueprint.route("/summary", methods=["GET"])
def group_summary():
    user_id = request.args.get("user_id")

    if not user_id:
        return jsonify({
            "success": False,
            "message": "user_id is required"
        }), 400

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            r.id,
            r.name,
            r.path_with_namespace,
            r.visibility,
            r.web_url,
            r.last_activity_at,
            COUNT(DISTINCT c.author_email) AS contributor_count,
            COUNT(c.id) AS total_commits
        FROM repositories r
        LEFT JOIN commits c
            ON r.id = c.repository_id
            AND c.user_id = ?
        WHERE r.user_id = ?
        GROUP BY
            r.id,
            r.name,
            r.path_with_namespace,
            r.visibility,
            r.web_url,
            r.last_activity_at
        ORDER BY total_commits DESC
    """, (int(user_id), int(user_id)))

    rows = cursor.fetchall()
    connection.close()

    summary = []

    for row in rows:
        summary.append({
            "id": row["id"],
            "name": row["name"],
            "path_with_namespace": row["path_with_namespace"],
            "visibility": row["visibility"],
            "web_url": row["web_url"],
            "last_activity_at": row["last_activity_at"],
            "contributor_count": row["contributor_count"],
            "total_commits": row["total_commits"],
        })

    return jsonify({
        "success": True,
        "groups": summary
    }), 200