from github import Github
from db_manager import save_repository


def verify_github_token(token):
    try:
        gh = Github(token)
        user = gh.get_user()

        return {
            "success": True,
            "message": "GitHub connected successfully",
            "user": {
                "name": user.name or user.login,
                "username": user.login,
                "email": user.email or "Not available"
            }
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"GitHub connection failed: {str(e)}"
        }


def fetch_github_repositories(token, user_id):
    try:
        gh = Github(token)
        user = gh.get_user()

        repos = user.get_repos()
        repo_list = []

        for repo in repos:
            item = {
                "id": repo.id,
                "name": repo.name,
                "path_with_namespace": repo.full_name,
                "visibility": "private" if repo.private else "public",
                "last_activity_at": repo.updated_at.isoformat() if repo.updated_at else "",
                "web_url": repo.html_url,
                "platform": "GitHub"
            }

            repo_list.append(item)
            save_repository(item, user_id)

        return {
            "success": True,
            "message": "GitHub repositories fetched successfully",
            "projects": repo_list
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to fetch GitHub repositories: {str(e)}"
        }