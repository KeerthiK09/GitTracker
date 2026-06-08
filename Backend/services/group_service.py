from db_manager import (
    create_group,
    add_student_to_group,
    get_all_groups,
    get_students_by_group_id,
    get_group_contribution_summary,
)


def create_new_group(data, user_id):
    try:
        group_name = data.get("group_name", "").strip()
        student_ids = data.get("student_ids", [])

        if not group_name:
            return {
                "success": False,
                "message": "Group name is required"
            }

        group_id = create_group(group_name, user_id)

        for student_id in student_ids:
            add_student_to_group(group_id, student_id, user_id)

        return {
            "success": True,
            "message": "Group created successfully"
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }


def fetch_groups(user_id):
    groups = get_all_groups(user_id)
    result = []

    for group in groups:
        students = get_students_by_group_id(group["id"], user_id)

        result.append({
            "id": group["id"],
            "group_name": group["group_name"],
            "students": [dict(student) for student in students],
            "student_count": len(students),
        })

    return {
        "success": True,
        "groups": result
    }


def fetch_group_contributions(user_id):
    groups = get_group_contribution_summary(user_id)
    result = []

    for group in groups:
        students = get_students_by_group_id(group["id"], user_id)

        result.append({
            "id": group["id"],
            "group_name": group["group_name"],
            "total_members": group["total_members"],
            "total_commits": group["total_commits"],
            "last_commit_date": group["last_commit_date"],
            "students": [dict(student) for student in students],
        })

    return {
        "success": True,
        "groups": result
    }