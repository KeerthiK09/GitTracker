from db_manager import (
    auto_create_students_from_commit_authors,
    auto_map_commits_to_students_by_email,
    get_all_students,
    fill_missing_student_usernames_from_names,
)


def sync_contributors_from_commits(user_id):
    created_count = auto_create_students_from_commit_authors(user_id)

    mapped_count = auto_map_commits_to_students_by_email(user_id)

    updated_count = fill_missing_student_usernames_from_names(user_id)

    students = get_all_students(user_id)

    return {
        "success": True,
        "message": (
            f"Contributor sync completed. "
            f"{created_count} new contributors added, "
            f"{mapped_count} commits mapped, and "
            f"{updated_count} usernames updated."
        ),
        "students": [dict(student) for student in students]
    }