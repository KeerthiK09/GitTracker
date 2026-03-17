import database as db


def print_table(title, columns, rows):
    print("\n" + title)
    print("-" * 60)

    # Print column headers
    header = " | ".join(columns)
    print(header)
    print("-" * len(header))

    # Print rows
    if rows:
        for row in rows:
            values = [str(row[col]) for col in columns]
            print(" | ".join(values))
    else:
        print("No records found")


print("GitTracker Database Viewer")
print("=" * 60)

# Connect to database
connection = db.get_connection()
cursor = connection.cursor()

# USERS
cursor.execute("SELECT id, username, created_at FROM users")
users = cursor.fetchall()
print_table("Users Table", ["id", "username", "created_at"], users)

# REPOSITORIES
cursor.execute("SELECT id, full_name, group_name FROM repositories")
repos = cursor.fetchall()
print_table("Repositories Table", ["id", "full_name", "group_name"], repos)

# STUDENTS
cursor.execute("SELECT id, full_name, email FROM students")
students = cursor.fetchall()
print_table("Students Table", ["id", "full_name", "email"], students)

# COMMITS
cursor.execute("SELECT id, sha, message FROM commits")
commits = cursor.fetchall()

# Shorten long text for readability
short_commits = []
for c in commits:
    short_commits.append({
        "id": c["id"],
        "sha": c["sha"][:7],
        "message": c["message"][:40]
    })

print_table("Commits Table", ["id", "sha", "message"], short_commits)

# SUMMARY
print("\nSummary")
print("-" * 60)

cursor.execute("SELECT COUNT(*) as count FROM users")
print("Total users:", cursor.fetchone()["count"])

cursor.execute("SELECT COUNT(*) as count FROM repositories")
print("Total repositories:", cursor.fetchone()["count"])

cursor.execute("SELECT COUNT(*) as count FROM students")
print("Total students:", cursor.fetchone()["count"])

cursor.execute("SELECT COUNT(*) as count FROM commits")
print("Total commits:", cursor.fetchone()["count"])

connection.close()
print("\nDatabase check completed")