from db_manager import get_all_students, get_commits_by_student_id


def fetch_student_commit_history(student_id, user_id):
    commits = get_commits_by_student_id(student_id, user_id)

    return {
        "success": True,
        "commits": [dict(commit) for commit in commits]
    }


def fetch_students_for_history(user_id):
    students = get_all_students(user_id)

    return {
        "success": True,
        "students": [dict(student) for student in students]
    }