from db_manager import get_student_commit_summary, get_commit_timeline


def fetch_contribution_chart_data(user_id):
    summary = get_student_commit_summary(user_id)

    return {
        "success": True,
        "students": [dict(row) for row in summary]
    }


def fetch_commit_timeline_data(user_id):
    timeline = get_commit_timeline(user_id)

    return {
        "success": True,
        "timeline": [dict(row) for row in timeline]
    }