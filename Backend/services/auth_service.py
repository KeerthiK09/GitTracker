import re
from db_manager import find_user_by_email, create_user
from utils.password_utils import hash_password, verify_password


def is_valid_password(password):
    if len(password) < 8:
        return False

    if not re.search(r"[A-Z]", password):
        return False

    if not re.search(r"[a-z]", password):
        return False

    if not re.search(r"[0-9]", password):
        return False

    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return False

    return True


def register_admin(email, password):
    existing_user = find_user_by_email(email)

    if existing_user:
        return {
            "success": False,
            "message": "User already exists"
        }

    if not is_valid_password(password):
        return {
            "success": False,
            "message": "Password must be 8+ chars with uppercase, lowercase, number & special character"
        }

    password_hash = hash_password(password)
    create_user(email, password_hash, "admin")

    return {
        "success": True,
        "message": "Admin registered successfully"
    }


def login_admin(email, password):
    user = find_user_by_email(email)

    if not user:
        return {
            "success": False,
            "message": "User not found"
        }

    if not verify_password(password, user["password_hash"]):
        return {
            "success": False,
            "message": "Invalid password"
        }

    return {
        "success": True,
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"]
        }
    }