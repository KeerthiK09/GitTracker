import sqlite3
import os
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "instance", "gittracker.db")


def get_connection():
    connection = sqlite3.connect(DB_PATH, timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA busy_timeout = 30000")
    return connection


def ensure_multi_user_columns():
    connection = get_connection()
    cursor = connection.cursor()

    columns = [
        ("repositories", "user_id INTEGER"),
        ("students", "user_id INTEGER"),
        ("groups", "user_id INTEGER"),
        ("group_members", "user_id INTEGER"),
        ("commits", "user_id INTEGER"),
        ("commits", "student_id INTEGER"),
        ("commits", "branch_names TEXT"),
        ("commits", "quality_flag TEXT"),
        ("commits", "quality_reason TEXT"),
    ]

    for table, column in columns:
        try:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column}")
        except sqlite3.OperationalError:
            pass

    connection.commit()
    connection.close()


ensure_multi_user_columns()


# =========================
# USERS
# =========================

def find_user_by_email(email):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM users WHERE lower(email) = lower(?)", (email,))
    user = cursor.fetchone()

    connection.close()
    return user


def create_user(email, password_hash, role="admin"):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO users (email, password_hash, role)
        VALUES (?, ?, ?)
    """, (email, password_hash, role))

    connection.commit()
    connection.close()


# =========================
# REPOSITORIES
# =========================

def save_repository(project, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    project_id = project["id"]

    cursor.execute("""
        SELECT id
        FROM repositories
        WHERE gitlab_project_id = ?
    """, (project_id,))

    repo = cursor.fetchone()

    if repo:
        repository_id = repo["id"]

        cursor.execute("""
            UPDATE repositories
            SET name = ?,
                path_with_namespace = ?,
                visibility = ?,
                last_activity_at = ?,
                web_url = ?,
                user_id = ?
            WHERE id = ?
        """, (
            project.get("name", ""),
            project.get("path_with_namespace", ""),
            project.get("visibility", ""),
            project.get("last_activity_at", ""),
            project.get("web_url", ""),
            user_id,
            repository_id,
        ))

        connection.commit()
        connection.close()
        return repository_id

    cursor.execute("""
        INSERT OR IGNORE INTO repositories
        (gitlab_project_id, name, path_with_namespace, visibility, last_activity_at, web_url, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        project_id,
        project.get("name", ""),
        project.get("path_with_namespace", ""),
        project.get("visibility", ""),
        project.get("last_activity_at", ""),
        project.get("web_url", ""),
        user_id,
    ))

    if cursor.lastrowid:
        repository_id = cursor.lastrowid
    else:
        cursor.execute("""
            SELECT id
            FROM repositories
            WHERE gitlab_project_id = ?
        """, (project_id,))
        repo = cursor.fetchone()
        repository_id = repo["id"] if repo else None

    connection.commit()
    connection.close()
    return repository_id


def get_all_repositories(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT *
        FROM repositories
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_all_tracked_repositories(user_id=None):
    return get_all_repositories(user_id)


def delete_repository_by_gitlab_project_id(gitlab_project_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id
        FROM repositories
        WHERE gitlab_project_id = ?
            AND user_id = ?
    """, (gitlab_project_id, user_id))

    repo = cursor.fetchone()

    if not repo:
        connection.close()
        return 0

    repository_id = repo["id"]

    cursor.execute("""
        DELETE FROM commits
        WHERE repository_id = ?
            AND user_id = ?
    """, (repository_id, user_id))

    cursor.execute("""
        DELETE FROM repositories
        WHERE id = ?
            AND user_id = ?
    """, (repository_id, user_id))

    affected = cursor.rowcount
    connection.commit()
    connection.close()

    return affected


# =========================
# COMMITS
# =========================

def save_commit(commit, repository_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    commit_id = commit["id"]

    cursor.execute("""
        SELECT id
        FROM commits
        WHERE gitlab_commit_id = ?
            AND repository_id = ?
    """, (commit_id, repository_id))

    existing = cursor.fetchone()

    if existing:
        cursor.execute("""
            UPDATE commits
            SET short_id = ?,
                title = ?,
                message = ?,
                author_name = ?,
                author_email = ?,
                created_at = ?,
                web_url = ?,
                branch_names = ?,
                quality_flag = ?,
                quality_reason = ?,
                user_id = ?
            WHERE id = ?
        """, (
            commit.get("short_id"),
            commit.get("title"),
            commit.get("message"),
            commit.get("author_name"),
            commit.get("author_email"),
            commit.get("created_at"),
            commit.get("web_url"),
            commit.get("branch_names"),
            commit.get("quality_flag"),
            commit.get("quality_reason"),
            user_id,
            existing["id"],
        ))
    else:
        cursor.execute("""
            INSERT OR IGNORE INTO commits
            (gitlab_commit_id, short_id, title, message, author_name, author_email,
             created_at, web_url, repository_id, student_id, branch_names,
             quality_flag, quality_reason, user_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            commit_id,
            commit.get("short_id"),
            commit.get("title"),
            commit.get("message"),
            commit.get("author_name"),
            commit.get("author_email"),
            commit.get("created_at"),
            commit.get("web_url"),
            repository_id,
            commit.get("student_id"),
            commit.get("branch_names"),
            commit.get("quality_flag"),
            commit.get("quality_reason"),
            user_id,
        ))

    connection.commit()
    connection.close()


def get_commits_by_repository_id(repository_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT *
        FROM commits
        WHERE repository_id = ?
            AND user_id = ?
        ORDER BY created_at DESC
    """, (repository_id, user_id))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_all_commits(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT *
        FROM commits
        WHERE user_id = ?
        ORDER BY created_at DESC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_commits_by_student_id(student_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            c.id,
            c.gitlab_commit_id,
            c.short_id,
            c.title,
            c.message,
            c.author_name,
            c.author_email,
            c.created_at,
            c.web_url,
            c.branch_names,
            c.quality_flag,
            c.quality_reason,
            r.name AS repository_name,
            r.path_with_namespace
        FROM commits c
        LEFT JOIN repositories r
            ON c.repository_id = r.id
        WHERE c.student_id = ?
            AND c.user_id = ?
        ORDER BY c.created_at DESC
    """, (student_id, user_id))

    rows = cursor.fetchall()
    connection.close()
    return rows


# =========================
# STUDENTS / CONTRIBUTORS
# =========================

def add_student(full_name, email, gitlab_username="", user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    normalised_email = email.lower().strip()

    cursor.execute("""
        SELECT id
        FROM students
        WHERE lower(email) = lower(?)
    """, (normalised_email,))

    existing = cursor.fetchone()

    if existing:
        cursor.execute("""
            UPDATE students
            SET full_name = ?,
                gitlab_username = ?,
                user_id = ?
            WHERE id = ?
        """, (
            full_name,
            gitlab_username,
            user_id,
            existing["id"],
        ))
    else:
        cursor.execute("""
            INSERT OR IGNORE INTO students
            (full_name, email, gitlab_username, user_id)
            VALUES (?, ?, ?, ?)
        """, (
            full_name,
            normalised_email,
            gitlab_username,
            user_id,
        ))

    connection.commit()
    connection.close()


def get_all_students(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT *
        FROM students
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_all_students_for_mapping(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, full_name, email, gitlab_username
        FROM students
        WHERE user_id = ?
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_student_by_email(email, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT *
        FROM students
        WHERE lower(email) = lower(?)
            AND user_id = ?
    """, (email, user_id))

    row = cursor.fetchone()
    connection.close()
    return row


def create_student_if_not_exists(full_name, email, gitlab_username="", user_id=None):
    if not email:
        return None

    connection = get_connection()
    cursor = connection.cursor()

    normalised_email = email.lower().strip()

    cursor.execute("""
        SELECT id
        FROM students
        WHERE lower(email) = lower(?)
    """, (normalised_email,))

    existing = cursor.fetchone()

    if existing:
        student_id = existing["id"]

        cursor.execute("""
            UPDATE students
            SET user_id = ?,
                full_name = COALESCE(NULLIF(?, ''), full_name),
                gitlab_username = COALESCE(NULLIF(?, ''), gitlab_username)
            WHERE id = ?
        """, (
            user_id,
            full_name or normalised_email,
            gitlab_username or "",
            student_id,
        ))

        connection.commit()
        connection.close()
        return student_id

    cursor.execute("""
        INSERT OR IGNORE INTO students
        (full_name, email, gitlab_username, user_id)
        VALUES (?, ?, ?, ?)
    """, (
        full_name or normalised_email,
        normalised_email,
        gitlab_username or "",
        user_id,
    ))

    student_id = cursor.lastrowid

    if not student_id:
        cursor.execute("""
            SELECT id
            FROM students
            WHERE lower(email) = lower(?)
        """, (normalised_email,))
        existing = cursor.fetchone()
        student_id = existing["id"] if existing else None

    connection.commit()
    connection.close()
    return student_id


def update_commit_student(commit_id, student_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE commits
        SET student_id = ?
        WHERE id = ?
            AND user_id = ?
    """, (student_id, commit_id, user_id))

    connection.commit()
    connection.close()


def get_student_commit_summary(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            s.id,
            s.full_name,
            s.email,
            s.gitlab_username,
            COUNT(c.id) AS total_commits,
            MAX(c.created_at) AS last_commit_date
        FROM students s
        LEFT JOIN commits c
            ON s.id = c.student_id
            AND c.user_id = ?
        WHERE s.user_id = ?
        GROUP BY s.id, s.full_name, s.email, s.gitlab_username
        ORDER BY total_commits DESC, s.full_name ASC
    """, (user_id, user_id))

    rows = cursor.fetchall()
    connection.close()
    return rows


# =========================
# GROUPS
# =========================

def create_group(group_name, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT OR IGNORE INTO groups
        (group_name, user_id)
        VALUES (?, ?)
    """, (group_name, user_id))

    connection.commit()

    cursor.execute("""
        SELECT id
        FROM groups
        WHERE group_name = ?
            AND user_id = ?
    """, (group_name, user_id))

    group = cursor.fetchone()
    connection.close()

    return group["id"] if group else None


def add_student_to_group(group_id, student_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT OR IGNORE INTO group_members
        (group_id, student_id, user_id)
        VALUES (?, ?, ?)
    """, (group_id, student_id, user_id))

    connection.commit()
    connection.close()


def get_all_groups(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, group_name
        FROM groups
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_students_by_group_id(group_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT s.id, s.full_name, s.email, s.gitlab_username
        FROM group_members gm
        JOIN students s
            ON gm.student_id = s.id
        WHERE gm.group_id = ?
            AND gm.user_id = ?
            AND s.user_id = ?
        ORDER BY s.full_name
    """, (group_id, user_id, user_id))

    rows = cursor.fetchall()
    connection.close()
    return rows


def get_group_contribution_summary(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            g.id,
            g.group_name,
            COUNT(DISTINCT gm.student_id) AS total_members,
            COUNT(c.id) AS total_commits,
            MAX(c.created_at) AS last_commit_date
        FROM groups g
        LEFT JOIN group_members gm
            ON g.id = gm.group_id
            AND gm.user_id = ?
        LEFT JOIN students s
            ON gm.student_id = s.id
            AND s.user_id = ?
        LEFT JOIN commits c
            ON s.id = c.student_id
            AND c.user_id = ?
        WHERE g.user_id = ?
        GROUP BY g.id, g.group_name
        ORDER BY total_commits DESC, g.group_name ASC
    """, (user_id, user_id, user_id, user_id))

    rows = cursor.fetchall()
    connection.close()
    return rows


# =========================
# COUNTS / DASHBOARD
# =========================

def get_repository_count(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM repositories
        WHERE user_id = ?
    """, (user_id,))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


def get_commit_count(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM commits
        WHERE user_id = ?
    """, (user_id,))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


def get_student_count(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM students
        WHERE user_id = ?
    """, (user_id,))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


def get_group_count(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM groups
        WHERE user_id = ?
    """, (user_id,))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


def get_low_quality_commit_count(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM commits
        WHERE user_id = ?
            AND lower(COALESCE(quality_flag, '')) IN ('poor', 'warning')
    """, (user_id,))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


def get_inactive_repository_count(days=7, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    threshold_date = (datetime.utcnow() - timedelta(days=days)).strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute("""
        SELECT COUNT(*) AS count
        FROM repositories
        WHERE user_id = ?
        AND (
            last_activity_at IS NULL
            OR last_activity_at = ''
            OR datetime(last_activity_at) < datetime(?)
        )
    """, (user_id, threshold_date))

    result = cursor.fetchone()
    connection.close()
    return result["count"] if result else 0


# =========================
# ALIAS / MAPPING
# =========================

def get_unmatched_committers(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            author_name,
            author_email,
            COUNT(*) AS commit_count
        FROM commits
        WHERE user_id = ?
            AND student_id IS NULL
        GROUP BY author_name, author_email
        ORDER BY commit_count DESC, author_name ASC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


def assign_commits_to_student_by_author(author_name, author_email, student_id, user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE commits
        SET student_id = ?
        WHERE user_id = ?
            AND student_id IS NULL
            AND author_name = ?
            AND author_email = ?
    """, (student_id, user_id, author_name, author_email))

    affected = cursor.rowcount
    connection.commit()
    connection.close()

    return affected


def map_commit_to_student_by_email(commit_id, author_email, user_id=None):
    if not author_email:
        return

    student = get_student_by_email(author_email, user_id)

    if not student:
        return

    update_commit_student(commit_id, student["id"], user_id)


def auto_create_students_from_commit_authors(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT DISTINCT author_name, author_email
        FROM commits
        WHERE user_id = ?
            AND author_email IS NOT NULL
            AND author_email != ''
    """, (user_id,))

    authors = cursor.fetchall()
    connection.close()

    created_count = 0

    for author in authors:
        student_id = create_student_if_not_exists(
            author["author_name"],
            author["author_email"],
            author["author_name"],
            user_id
        )

        if student_id:
            created_count += 1

    return created_count


def auto_map_commits_to_students_by_email(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, author_email
        FROM commits
        WHERE user_id = ?
            AND author_email IS NOT NULL
            AND author_email != ''
    """, (user_id,))

    commits = cursor.fetchall()
    mapped_count = 0

    for commit in commits:
        cursor.execute("""
            SELECT id
            FROM students
            WHERE lower(email) = lower(?)
                AND user_id = ?
        """, (commit["author_email"], user_id))

        student = cursor.fetchone()

        if student:
            cursor.execute("""
                UPDATE commits
                SET student_id = ?
                WHERE id = ?
                    AND user_id = ?
            """, (student["id"], commit["id"], user_id))

            mapped_count += 1

    connection.commit()
    connection.close()

    return mapped_count


def fill_missing_student_usernames_from_names(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE students
        SET gitlab_username = full_name
        WHERE user_id = ?
            AND (gitlab_username IS NULL OR gitlab_username = '')
    """, (user_id,))

    updated = cursor.rowcount
    connection.commit()
    connection.close()

    return updated


# =========================
# ANALYTICS
# =========================

def get_commit_timeline(user_id=None):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            substr(created_at, 1, 10) AS commit_date,
            COUNT(*) AS total_commits
        FROM commits
        WHERE user_id = ?
        GROUP BY substr(created_at, 1, 10)
        ORDER BY commit_date ASC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()
    return rows


# =========================
# RESET CURRENT USER DATA
# =========================

def reset_user_project_data(user_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("DELETE FROM commits WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM repositories WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM group_members WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM groups WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM students WHERE user_id = ?", (user_id,))

    connection.commit()
    connection.close()

    return {
        "success": True,
        "message": "User project data reset successfully"
    }