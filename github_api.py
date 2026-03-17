"""
GitTracker GitHub API Connector
Handles communication with GitHub and commit retrieval
"""

from github import Github
from difflib import SequenceMatcher
from datetime import datetime
import os


# ---------------------------------------------------
# CONNECT TO GITHUB
# ---------------------------------------------------
def get_github_client():

    config_path = os.path.join(os.path.dirname(__file__), "config.txt")

    try:
        with open(config_path, "r") as file:
            token = file.read().strip()

        return Github(token)

    except Exception as e:
        print("Error reading GitHub token:", e)
        return None


# ---------------------------------------------------
# CHECK RATE LIMIT
# ---------------------------------------------------
def check_rate_limit():

    client = get_github_client()

    if not client:
        return 0, 0, None

    rate = client.get_rate_limit().core

    return rate.remaining, rate.limit, rate.reset


def fetch_all_commits(full_name, max_commits_per_branch=100, since=None):

    g = get_github_client()

    if not g:
        return []

    try:
        repo = g.get_repo(full_name)

        all_commits = []
        seen_shas = set()

        branches = repo.get_branches()

        for branch in branches:

            if since:
                since_date = datetime.fromisoformat(since.replace("Z", "+00:00"))
                commits = repo.get_commits(sha=branch.name, since=since_date)
            else:
                commits = repo.get_commits(sha=branch.name)

            branch_count = 0

            for commit in commits:

                if commit.sha in seen_shas:
                    continue

                seen_shas.add(commit.sha)

                stats = commit.stats
                files_changed = len(commit.files) if commit.files else 0

                all_commits.append({
                    "sha": commit.sha,
                    "message": commit.commit.message,
                    "author_name": commit.commit.author.name,
                    "author_email": commit.commit.author.email,
                    "branch": branch.name,
                    "timestamp": commit.commit.author.date.isoformat(),
                    "additions": stats.additions,
                    "deletions": stats.deletions,
                    "files_changed": files_changed,
                    "url": commit.html_url
                })

                branch_count += 1

                if branch_count >= max_commits_per_branch:
                    break

        return all_commits

    except Exception as e:
        print("Error fetching commits:", e)
        return []


# ---------------------------------------------------
# COMMIT QUALITY CHECK
# ---------------------------------------------------
def check_commit_quality(message, additions, deletions, files_changed):

    banned_messages = ["update", "fix", "test", "wip", ".", "changes"]

    msg = message.lower().strip()
    total_lines = additions + deletions

    if msg in banned_messages:
        return ("poor", "Generic commit message")

    if len(msg) < 5:
        return ("poor", "Message too short")

    if total_lines < 1:
        return ("poor", "No lines changed")

    if total_lines < 3:
        return ("warning", "Very small change")

    if files_changed == 0:
        return ("warning", "No files changed")

    return ("ok", None)


# ---------------------------------------------------
# MATCH COMMIT TO STUDENT
# ---------------------------------------------------
def match_commit_to_student(author_name, author_email, students):

    author_name = author_name.lower().strip()
    author_email = author_email.lower().strip()

    for student in students:

        if student["email"] and student["email"].lower() == author_email:
            return student["id"]

        if student["github_username"] and student["github_username"].lower() == author_name:
            return student["id"]

        similarity = SequenceMatcher(
            None,
            author_name,
            student["full_name"].lower()
        ).ratio()

        if similarity > 0.8:
            return student["id"]

    return None