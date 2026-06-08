import { useEffect, useState } from "react";
import {
  addStudent,
  fetchStudents,
  syncContributorsFromCommits,
} from "../services/authService";

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    gitlab_username: "",
  });

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const loadStudents = async () => {
    try {
      const res = await fetchStudents();
      setStudents(res.students || []);
    } catch (err) {
      console.error("Failed to load students:", err);
      setMessage("Failed to load students");
      setIsSuccess(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.full_name.trim() || !formData.email.trim()) {
      setMessage("Student name and email are required");
      setIsSuccess(false);
      return;
    }

    try {
      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim().toLowerCase(),
        gitlab_username: formData.gitlab_username.trim(),
      };

      const res = await addStudent(payload);

      setMessage(res.message || "Student added successfully");
      setIsSuccess(true);

      setFormData({
        full_name: "",
        email: "",
        gitlab_username: "",
      });

      loadStudents();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to add student");
      setIsSuccess(false);
    }
  };

  const handleSyncContributors = async () => {
    try {
      const res = await syncContributorsFromCommits();
      setMessage(res.message);
      setIsSuccess(true);
      setStudents(res.students || []);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to sync contributors");
      setIsSuccess(false);
    }
  };

  return (
    <div>
      <h1 style={styles.heading}>Students</h1>
      <p style={styles.subtext}>
        Add students manually or auto-create contributors from Git commit authors.
      </p>

      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Add Student / Contributor</h3>

        <form onSubmit={handleAddStudent} style={styles.form}>
          <input
            name="full_name"
            type="text"
            placeholder="Student or contributor full name"
            value={formData.full_name}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="email"
            type="email"
            placeholder="Student or contributor email"
            value={formData.email}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="gitlab_username"
            type="text"
            placeholder="Git username / GitLab / GitHub username"
            value={formData.gitlab_username}
            onChange={handleChange}
            style={styles.input}
          />

          <button type="submit" style={styles.button}>
            Add Student
          </button>

          <button
            type="button"
            onClick={handleSyncContributors}
            style={styles.darkButton}
          >
            Sync Contributors from Commits
          </button>
        </form>

        <p style={styles.helperText}>
          For public repositories, use “Sync Contributors from Commits” after importing commits.
        </p>

        {message && (
          <p style={{ color: isSuccess ? "green" : "red", marginTop: "14px" }}>
            {message}
          </p>
        )}
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.sectionTitle}>Student / Contributor List</h3>
          <span style={styles.countBadge}>{students.length} people</span>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Git Username</th>
              </tr>
            </thead>

            <tbody>
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id}>
                    <td style={styles.td}>{student.full_name}</td>
                    <td style={styles.td}>{student.email}</td>
                    <td style={styles.td}>{student.gitlab_username || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={styles.emptyCell}>
                    No students or contributors added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  heading: { marginBottom: "10px", color: "#111827" },
  subtext: { marginBottom: "24px", color: "#4b5563" },
  card: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  sectionTitle: { margin: 0, marginBottom: "18px", color: "#111827" },
  form: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    alignItems: "center",
  },
  input: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    minWidth: "250px",
    background: "#f8fafc",
  },
  button: {
    padding: "12px 18px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  darkButton: {
    padding: "12px 18px",
    background: "#0f172a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  helperText: { marginTop: "12px", color: "#6b7280", fontSize: "14px" },
  tableCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "14px",
  },
  countBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "2px solid #cbd5e1",
    background: "#eff6ff",
  },
  td: { padding: "14px", borderBottom: "1px solid #e5e7eb" },
  emptyCell: { padding: "18px", textAlign: "center", color: "#6b7280" },
};

export default StudentsPage;