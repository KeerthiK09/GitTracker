from difflib import SequenceMatcher
from db_manager import (
    get_all_students_for_mapping,
    get_all_commits,
    update_commit_student,
    get_student_commit_summary,
    get_unmatched_committers,
    assign_commits_to_student_by_author,
)


def similar(a, b):
    return SequenceMatcher(None, a, b).ratio()


def map_commits_to_students(user_id):
    students = get_all_students_for_mapping(user_id)
    commits = get_all_commits(user_id)

    email_to_student = {}
    username_to_student = {}
    name_to_student = {}

    for student in students:
        if student["email"]:
            email_to_student[student["email"].strip().lower()] = student["id"]

        if student["gitlab_username"]:
            username_to_student[student["gitlab_username"].strip().lower()] = student["id"]

        if student["full_name"]:
            name_to_student[student["full_name"].strip().lower()] = student["id"]

    mapped_count = 0

    for commit in commits:
        matched_student_id = None

        author_email = (commit["author_email"] or "").strip().lower()
        author_name = (commit["author_name"] or "").strip().lower()

        if author_email in email_to_student:
            matched_student_id = email_to_student[author_email]

        elif author_name in username_to_student:
            matched_student_id = username_to_student[author_name]

        else:
            best_match_id = None
            best_score = 0

            for student_name, student_id in name_to_student.items():
                score = similar(author_name, student_name)
                if score > best_score:
                    best_score = score
                    best_match_id = student_id

            if best_score >= 0.75:
                matched_student_id = best_match_id

        if matched_student_id:
            update_commit_student(commit["id"], matched_student_id, user_id)
            mapped_count += 1

    return {
        "success": True,
        "message": f"{mapped_count} commits mapped to students successfully"
    }


def fetch_student_contribution_summary(user_id):
    summary = get_student_commit_summary(user_id)

    return {
        "success": True,
        "summary": [dict(row) for row in summary]
    }


def fetch_unmatched_committers(user_id):
    committers = get_unmatched_committers(user_id)

    return {
        "success": True,
        "unmatched_committers": [dict(c) for c in committers]
    }


def manually_assign_committer(data, user_id):
    author_name = data.get("author_name", "")
    author_email = data.get("author_email", "")
    student_id = data.get("student_id")

    if not student_id:
        return {
            "success": False,
            "message": "student_id is required"
        }

    affected = assign_commits_to_student_by_author(
        author_name,
        author_email,
        student_id,
        user_id
    )

    return {
        "success": True,
        "message": f"{affected} commits assigned successfully"
    }