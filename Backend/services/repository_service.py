from db_manager import (
    get_repository_count,
    get_commit_count,
    get_student_count,
    get_group_count,
    get_low_quality_commit_count,
    get_inactive_repository_count,
    delete_repository_by_gitlab_project_id,
    get_all_tracked_repositories,
)


def get_dashboard_stats(user_id):
    return {
        "success": True,
        "stats": {
            "total_repositories": get_repository_count(user_id),
            "total_commits": get_commit_count(user_id),
            "total_students": get_student_count(user_id),
            "total_groups": get_group_count(user_id),
            "low_quality_commits": get_low_quality_commit_count(user_id),
            "inactive_repositories": get_inactive_repository_count(user_id=user_id),
        }
    }


def fetch_tracked_repositories(user_id):
    repos = get_all_tracked_repositories(user_id)

    return {
        "success": True,
        "repositories": [dict(repo) for repo in repos]
    }


def remove_tracked_repository(gitlab_project_id, user_id):
    affected = delete_repository_by_gitlab_project_id(
        gitlab_project_id,
        user_id
    )

    if affected:
        return {
            "success": True,
            "message": "Repository removed successfully"
        }

    return {
        "success": False,
        "message": "Repository not found"
    }