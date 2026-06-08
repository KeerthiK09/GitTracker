from db_manager import add_student, get_all_students


def create_student(data, user_id):
    try:
        add_student(
            data["full_name"],
            data["email"],
            data.get("gitlab_username", ""),
            user_id
        )

        return {
            "success": True,
            "message": "Student added successfully"
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }


def fetch_students(user_id):
    students = get_all_students(user_id)

    return {
        "success": True,
        "students": [dict(s) for s in students]
    }