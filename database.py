import sqlite3
import hashlib
import os


# Database location
DB_PATH = os.path.join(os.path.dirname(__file__), "database", "gittracker.db")


# ---------------------------------------------------
# DATABASE CONNECTION
# ---------------------------------------------------
def get_connection():
    """Create database connection"""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    return conn


def init_database():
    """Create required database tables"""

    conn = get_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Repositories table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS repositories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            full_name TEXT UNIQUE NOT NULL,
            url TEXT NOT NULL,
            group_name TEXT,
            module_name TEXT,
            last_fetched TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Students table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_id INTEGER NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT,
            github_username TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (repo_id) REFERENCES repositories(id)
        )
    """)

    # Commits table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS commits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sha TEXT NOT NULL,
            repo_id INTEGER NOT NULL,
            student_id INTEGER,
            message TEXT NOT NULL,
            author_name TEXT NOT NULL,
            author_email TEXT NOT NULL,
            branch TEXT NOT NULL,
            timestamp TIMESTAMP NOT NULL,
            additions INTEGER DEFAULT 0,
            deletions INTEGER DEFAULT 0,
            files_changed INTEGER DEFAULT 0,
            url TEXT NOT NULL,
            quality_flag TEXT DEFAULT 'ok',
            quality_reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(repo_id, sha)
        )
    """)

    # Useful indexes
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_commits_repo ON commits(repo_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_commits_student ON commits(student_id)")

    conn.commit()
    conn.close()

    print("Database initialized")


# ---------------------------------------------------
# USER FUNCTIONS
# ---------------------------------------------------
def hash_password(password):
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()


def create_user(username, password):
    """Create a new user"""

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (username, password_hash) VALUES (?, ?)",
            (username, hash_password(password))
        )

        conn.commit()
        user_id = cursor.lastrowid

        conn.close()

        return user_id

    except sqlite3.IntegrityError:
        conn.close()
        return None


def verify_user(username, password):
    """Verify user login"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT id, username FROM users WHERE username=? AND password_hash=?",
        (username, hash_password(password))
    )

    user = cursor.fetchone()

    conn.close()

    return dict(user) if user else None


# ---------------------------------------------------
# REPOSITORY FUNCTIONS
# ---------------------------------------------------
def add_repository(full_name, url, group_name=None, module_name=None):
    """Add new repository"""

    conn = get_connection()
    cursor = conn.cursor()

    name = full_name.split("/")[-1]

    try:
        cursor.execute(
            """
            INSERT INTO repositories (name, full_name, url, group_name, module_name)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name, full_name, url, group_name, module_name)
        )

        conn.commit()
        repo_id = cursor.lastrowid

        conn.close()

        return repo_id

    except sqlite3.IntegrityError:
        conn.close()
        return None


def get_repository(repo_id):
    """Get repository by ID"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM repositories WHERE id=?", (repo_id,))
    repo = cursor.fetchone()

    conn.close()

    return dict(repo) if repo else None


def get_all_repositories():
    """Return all repositories"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM repositories ORDER BY created_at DESC")

    repos = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return repos


def update_repository_fetch_time(repo_id):
    """Update last sync timestamp"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE repositories SET last_fetched=CURRENT_TIMESTAMP WHERE id=?",
        (repo_id,)
    )

    conn.commit()
    conn.close()


# ---------------------------------------------------
# STUDENT FUNCTIONS
# ---------------------------------------------------
def add_student(repo_id, full_name, email=None, github_username=None):
    """Add student to repository"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO students (repo_id, full_name, email, github_username)
        VALUES (?, ?, ?, ?)
        """,
        (repo_id, full_name, email, github_username)
    )

    conn.commit()

    student_id = cursor.lastrowid

    conn.close()

    return student_id


def get_students_by_repo(repo_id):
    """Get students for repository"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM students WHERE repo_id=? ORDER BY full_name",
        (repo_id,)
    )

    students = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return students


# ---------------------------------------------------
# COMMIT FUNCTIONS
# ---------------------------------------------------
def save_commit(repo_id, sha, message, author_name, author_email, branch,
                timestamp, additions=0, deletions=0, files_changed=0,
                url="", student_id=None, quality_flag="ok", quality_reason=None):
    """Save commit (duplicate SHAs ignored)"""

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO commits
            (repo_id, sha, message, author_name, author_email, branch,
             timestamp, additions, deletions, files_changed, url,
             student_id, quality_flag, quality_reason)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (repo_id, sha, message, author_name, author_email, branch,
             timestamp, additions, deletions, files_changed, url,
             student_id, quality_flag, quality_reason)
        )

        conn.commit()

        commit_id = cursor.lastrowid

        conn.close()

        return commit_id

    except sqlite3.IntegrityError:
        conn.close()
        return None


def get_commits_by_repo(repo_id):
    """Return commits for repository"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT c.*, s.full_name AS student_name
        FROM commits c
        LEFT JOIN students s ON c.student_id = s.id
        WHERE c.repo_id=?
        ORDER BY c.timestamp DESC
        """,
        (repo_id,)
    )

    commits = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return commits


def get_commits_by_student(student_id):
    """Return commits for a student"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM commits WHERE student_id=? ORDER BY timestamp DESC",
        (student_id,)
    )

    commits = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return commits


def get_latest_commit_timestamp(repo_id):
    """Return most recent commit timestamp"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT MAX(timestamp) AS latest FROM commits WHERE repo_id=?",
        (repo_id,)
    )

    result = cursor.fetchone()

    conn.close()

    return result["latest"] if result else None


# ---------------------------------------------------
# BASIC STATS
# ---------------------------------------------------
def get_repo_stats(repo_id):
    """Basic repository statistics"""

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT COUNT(*) AS total FROM commits WHERE repo_id=?",
        (repo_id,)
    )
    total_commits = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM students WHERE repo_id=?",
        (repo_id,)
    )
    total_students = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT MAX(timestamp) AS last FROM commits WHERE repo_id=?",
        (repo_id,)
    )
    last_commit = cursor.fetchone()["last"]

    conn.close()

    return {
        "total_commits": total_commits,
        "total_students": total_students,
        "last_commit_date": last_commit
    }


# ---------------------------------------------------
# MAIN (TEST)
# ---------------------------------------------------
if __name__ == "__main__":

    init_database()

    user_id = create_user("admin", "admin123")

    if user_id:
        print("Admin user created")

    print("Database location:", DB_PATH)