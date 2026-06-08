import gitlab
from db_manager import save_repository, save_commit, get_commits_by_repository_id
from utils.quality_analyzer import check_commit_quality


GITLAB_URL = "https://campus.cs.le.ac.uk/gitlab/"


def verify_gitlab_token(token):
    try:
        gl = gitlab.Gitlab(GITLAB_URL, private_token=token)
        gl.auth()
        user = gl.user

        return {
            "success": True,
            "message": "GitLab connected successfully",
            "user": {
                "name": user.name,
                "username": user.username,
                "email": getattr(user, "email", "Not available")
            }
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"GitLab connection failed: {str(e)}"
        }


def fetch_gitlab_projects(token, user_id):
    try:
        gl = gitlab.Gitlab(GITLAB_URL, private_token=token)
        gl.auth()

        projects = gl.projects.list(membership=True, all=True)
        project_list = []

        for project in projects:
            item = {
                "id": project.id,
                "name": project.name,
                "path_with_namespace": project.path_with_namespace,
                "visibility": project.visibility,
                "last_activity_at": project.last_activity_at,
                "web_url": project.web_url
            }

            project_list.append(item)
            save_repository(item, user_id)

        return {
            "success": True,
            "message": "Repositories fetched successfully",
            "projects": project_list
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to fetch repositories: {str(e)}"
        }


def fetch_project_commits(token, project_id, quality_settings=None, user_id=None):
    try:
        if quality_settings is None:
            quality_settings = {}

        min_length = quality_settings.get("min_length", 5)
        banned_words = quality_settings.get(
            "banned_words",
            ["wip", "fix", "test", "update", "changes", "misc"]
        )

        gl = gitlab.Gitlab(GITLAB_URL, private_token=token)
        gl.auth()

        project = gl.projects.get(project_id)

        repo_data = {
            "id": project.id,
            "name": project.name,
            "path_with_namespace": project.path_with_namespace,
            "visibility": project.visibility,
            "last_activity_at": project.last_activity_at,
            "web_url": project.web_url
        }

        repository_id = save_repository(repo_data, user_id)

        commits = project.commits.list(all=True)

        saved_commits_before = get_commits_by_repository_id(repository_id, user_id)
        existing_shas = {
            row["gitlab_commit_id"]
            for row in saved_commits_before
            if row["gitlab_commit_id"]
        }

        new_count = 0
        duplicate_count = 0
        message_count = {}

        for commit in commits:
            if commit.id in existing_shas:
                duplicate_count += 1
                continue

            message = commit.message or ""
            msg_key = message.strip().lower()

            message_count[msg_key] = message_count.get(msg_key, 0) + 1

            quality_flag, quality_reason = check_commit_quality(
                message,
                min_length=min_length,
                banned_words=banned_words
            )

            if message_count[msg_key] > 2:
                quality_flag = "poor"

                if quality_reason and quality_reason != "Message looks acceptable":
                    if "Repeated message" not in quality_reason:
                        quality_reason = quality_reason + ", Repeated message"
                else:
                    quality_reason = "Repeated message"

            item = {
                "id": commit.id,
                "short_id": commit.short_id,
                "title": commit.title,
                "message": message,
                "author_name": commit.author_name,
                "author_email": commit.author_email,
                "created_at": commit.created_at,
                "web_url": getattr(commit, "web_url", ""),
                "quality_flag": quality_flag,
                "quality_reason": quality_reason,
            }

            save_commit(item, repository_id, user_id)

            existing_shas.add(commit.id)
            new_count += 1

        saved_commits = get_commits_by_repository_id(repository_id, user_id)

        return {
            "success": True,
            "message": f"{new_count} new commits retrieved, {duplicate_count} duplicates skipped",
            "commits": [dict(row) for row in saved_commits]
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to fetch commits: {str(e)}"
        }