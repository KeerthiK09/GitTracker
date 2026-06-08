import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_FOLDER = os.path.join(BASE_DIR, "instance")
DB_NAME = "gittracker.db"
DB_PATH = os.path.join(DB_FOLDER, DB_NAME)


def add_column_if_missing(cursor, table_name, column_definition):
    try:
        cursor.execute(f"ALTER TABLE {table_name} ADD COLUMN {column_definition}")
    except sqlite3.OperationalError:
        pass


def initialize_database():
    os.makedirs(DB_FOLDER, exist_ok=True)

    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'admin',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS repositories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            gitlab_project_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            path_with_namespace TEXT,
            visibility TEXT,
            last_activity_at TEXT,
            web_url TEXT,
            user_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(gitlab_project_id, user_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL,
            gitlab_username TEXT,
            user_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(email, user_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS groups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_name TEXT NOT NULL,
            user_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(group_name, user_id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS group_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            group_id INTEGER NOT NULL,
            student_id INTEGER NOT NULL,
            user_id INTEGER,
            UNIQUE(group_id, student_id, user_id),
            FOREIGN KEY (group_id) REFERENCES groups(id),
            FOREIGN KEY (student_id) REFERENCES students(id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS commits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            gitlab_commit_id TEXT NOT NULL,
            short_id TEXT,
            title TEXT,
            message TEXT,
            author_name TEXT,
            author_email TEXT,
            created_at TEXT,
            web_url TEXT,
            repository_id INTEGER NOT NULL,
            student_id INTEGER,
            branch_names TEXT,
            quality_flag TEXT,
            quality_reason TEXT,
            user_id INTEGER,
            UNIQUE(gitlab_commit_id, repository_id, user_id),
            FOREIGN KEY (repository_id) REFERENCES repositories(id),
            FOREIGN KEY (student_id) REFERENCES students(id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    # Migration support for existing database
    add_column_if_missing(cursor, "repositories", "user_id INTEGER")
    add_column_if_missing(cursor, "repositories", "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    add_column_if_missing(cursor, "students", "user_id INTEGER")
    add_column_if_missing(cursor, "groups", "user_id INTEGER")
    add_column_if_missing(cursor, "group_members", "user_id INTEGER")
    add_column_if_missing(cursor, "commits", "user_id INTEGER")
    add_column_if_missing(cursor, "commits", "student_id INTEGER")
    add_column_if_missing(cursor, "commits", "branch_names TEXT")
    add_column_if_missing(cursor, "commits", "quality_flag TEXT")
    add_column_if_missing(cursor, "commits", "quality_reason TEXT")

    connection.commit()
    connection.close()

    print(f"Database initialized successfully at: {DB_PATH}")


if __name__ == "__main__":
    initialize_database()