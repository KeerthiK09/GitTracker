import os
import requests
from urllib.parse import urlparse
from dotenv import load_dotenv

from db_manager import save_repository, save_commit, get_commits_by_repository_id
from utils.quality_analyzer import check_commit_quality


load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")


def get_github_headers():
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "GitTracker-Prototype"
    }

    if GITHUB_TOKEN:
        headers["Authorization"] = f"token {GITHUB_TOKEN}"

    return headers


def parse_repo_url(repo_url):
    parsed = urlparse(repo_url.strip())
    host = parsed.netloc.lower()
    path = parsed.path.strip("/")

    if path.endswith(".git"):
        path = path[:-4]

    path_parts = path.split("/")

    if len(path_parts) < 2:
        return None

    if "github.com" in host:
        return {
            "platform": "github",
            "owner": path_parts[0],
            "repo": path_parts[1],
            "full_path": f"{path_parts[0]}/{path_parts[1]}"
        }

    if "gitlab.com" in host:
        return {
            "platform": "gitlab",
            "full_path": "/".join(path_parts)
        }

    return None


def fetch_paginated_github_commits(owner, repo, max_pages=10):
    all_commits = []

    for page in range(1, max_pages + 1):
        url = (
            f"https://api.github.com/repos/{owner}/{repo}/commits"
            f"?per_page=100&page={page}"
        )

        response = requests.get(
            url,
            headers=get_github_headers(),
            timeout=30
        )

        if response.status_code != 200:
            return None, response.status_code

        page_commits = response.json()

        if not page_commits:
            break

        all_commits.extend(page_commits)

        if len(page_commits) < 100:
            break

    return all_commits, 200


def fetch_paginated_gitlab_commits(encoded_path, max_pages=10):
    all_commits = []

    for page in range(1, max_pages + 1):
        url = (
            f"https://gitlab.com/api/v4/projects/{encoded_path}/repository/commits"
            f"?per_page=100&page={page}"
        )

        response = requests.get(url, timeout=30)

        if response.status_code != 200:
            return None, response.status_code

        page_commits = response.json()

        if not page_commits:
            break

        all_commits.extend(page_commits)

        if len(page_commits) < 100:
            break

    return all_commits, 200


def import_public_repository(repo_url, user_id):
    try:
        parsed = parse_repo_url(repo_url)

        if not parsed:
            return {
                "success": False,
                "message": "Invalid URL. Use a public GitHub or GitLab HTTPS repository URL."
            }

        if parsed["platform"] == "github":
            return import_public_github_repo(parsed, user_id)

        if parsed["platform"] == "gitlab":
            return import_public_gitlab_repo(parsed, user_id)

        return {
            "success": False,
            "message": "Unsupported repository platform."
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Public repository import failed: {str(e)}"
        }


def import_public_github_repo(parsed, user_id):
    owner = parsed["owner"]
    repo = parsed["repo"]

    repo_api = f"https://api.github.com/repos/{owner}/{repo}"

    repo_res = requests.get(
        repo_api,
        headers=get_github_headers(),
        timeout=30
    )

    if repo_res.status_code == 403:
        return {
            "success": False,
            "message": "GitHub API rate limit reached or access forbidden. Add a valid GITHUB_TOKEN in your Backend .env file and restart Flask."
        }

    if repo_res.status_code == 404:
        return {
            "success": False,
            "message": "GitHub repository not found. Check that the repository URL is correct and public."
        }

    if repo_res.status_code != 200:
        return {
            "success": False,
            "message": f"GitHub repository could not be imported. Status code: {repo_res.status_code}"
        }

    repo_data_raw = repo_res.json()

    repo_data = {
        "id": repo_data_raw.get("id"),
        "name": repo_data_raw.get("name", ""),
        "path_with_namespace": repo_data_raw.get("full_name", ""),
        "visibility": "private" if repo_data_raw.get("private") else "public",
        "last_activity_at": repo_data_raw.get("updated_at", ""),
        "web_url": repo_data_raw.get("html_url", "")
    }

    repository_id = save_repository(repo_data, user_id)

    commits, status_code = fetch_paginated_github_commits(owner, repo)

    if commits is None:
        return {
            "success": False,
            "message": f"Failed to fetch GitHub commits. Status code: {status_code}"
        }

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
        sha = commit.get("sha", "")

        if not sha:
            continue

        if sha in existing_shas:
            duplicate_count += 1
            continue

        commit_data = commit.get("commit", {})
        author_data = commit_data.get("author", {}) or {}

        message = commit_data.get("message", "") or ""
        msg_key = message.strip().lower()

        message_count[msg_key] = message_count.get(msg_key, 0) + 1

        quality_flag, quality_reason = check_commit_quality(message)

        if message_count[msg_key] > 2:
            quality_flag = "poor"

            if quality_reason and quality_reason != "Message looks acceptable":
                if "Repeated commit message" not in quality_reason:
                    quality_reason = quality_reason + ", Repeated commit message"
            else:
                quality_reason = "Repeated commit message"

        item = {
            "id": sha,
            "short_id": sha[:8],
            "title": message.split("\n")[0] if message else "No commit message",
            "message": message,
            "author_name": author_data.get("name", "Unknown"),
            "author_email": author_data.get("email", ""),
            "created_at": author_data.get("date", ""),
            "web_url": commit.get("html_url", ""),
            "quality_flag": quality_flag,
            "quality_reason": quality_reason,
        }

        save_commit(item, repository_id, user_id)
        existing_shas.add(sha)
        new_count += 1

    saved_commits = get_commits_by_repository_id(repository_id, user_id)

    return {
        "success": True,
        "message": f"{new_count} new public GitHub commits imported, {duplicate_count} duplicates skipped",
        "repository": repo_data,
        "commits": [dict(row) for row in saved_commits]
    }


def import_public_gitlab_repo(parsed, user_id):
    full_path = parsed["full_path"]
    encoded_path = full_path.replace("/", "%2F")

    repo_api = f"https://gitlab.com/api/v4/projects/{encoded_path}"

    repo_res = requests.get(repo_api, timeout=30)

    if repo_res.status_code != 200:
        return {
            "success": False,
            "message": f"GitLab repository not found or not public. Status code: {repo_res.status_code}"
        }

    repo_data_raw = repo_res.json()

    repo_data = {
        "id": repo_data_raw.get("id"),
        "name": repo_data_raw.get("name", ""),
        "path_with_namespace": repo_data_raw.get("path_with_namespace", ""),
        "visibility": repo_data_raw.get("visibility", "public"),
        "last_activity_at": repo_data_raw.get("last_activity_at", ""),
        "web_url": repo_data_raw.get("web_url", "")
    }

    repository_id = save_repository(repo_data, user_id)

    commits, status_code = fetch_paginated_gitlab_commits(encoded_path)

    if commits is None:
        return {
            "success": False,
            "message": f"Failed to fetch GitLab commits. Status code: {status_code}"
        }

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
        sha = commit.get("id", "")

        if not sha:
            continue

        if sha in existing_shas:
            duplicate_count += 1
            continue

        message = commit.get("message", "") or ""
        msg_key = message.strip().lower()

        message_count[msg_key] = message_count.get(msg_key, 0) + 1

        quality_flag, quality_reason = check_commit_quality(message)

        if message_count[msg_key] > 2:
            quality_flag = "poor"

            if quality_reason and quality_reason != "Message looks acceptable":
                if "Repeated commit message" not in quality_reason:
                    quality_reason = quality_reason + ", Repeated commit message"
            else:
                quality_reason = "Repeated commit message"

        item = {
            "id": sha,
            "short_id": commit.get("short_id", sha[:8]),
            "title": commit.get("title", "No commit title"),
            "message": message,
            "author_name": commit.get("author_name", "Unknown"),
            "author_email": commit.get("author_email", ""),
            "created_at": commit.get("created_at", ""),
            "web_url": commit.get("web_url", ""),
            "quality_flag": quality_flag,
            "quality_reason": quality_reason,
        }

        save_commit(item, repository_id, user_id)
        existing_shas.add(sha)
        new_count += 1

    saved_commits = get_commits_by_repository_id(repository_id, user_id)

    return {
        "success": True,
        "message": f"{new_count} new public GitLab commits imported, {duplicate_count} duplicates skipped",
        "repository": repo_data,
        "commits": [dict(row) for row in saved_commits]
    }