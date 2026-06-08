import { useEffect, useState } from "react";
import {
  fetchStudentsForHistory,
  fetchStudentCommitHistory,
} from "../services/authService";

function StudentHistoryPage() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [commits, setCommits] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const res = await fetchStudentsForHistory();
        setStudents(res.students || []);
      } catch (err) {
        console.error("Failed to load students:", err);
        setMessage("Failed to load students");
      }
    };

    loadStudents();
  }, []);

  const handleLoadHistory = async () => {
    if (!selectedStudentId) {
      setMessage("Please select a student first");
      return;
    }

    try {
      const res = await fetchStudentCommitHistory(selectedStudentId);
      setCommits(res.commits || []);
      setMessage("");
    } catch (err) {
      console.error("Failed to load student history:", err);
      setMessage("Failed to load student commit history");
    }
  };

  return (
    <div>
      <h1 style={styles.heading}>Student Commit History</h1>
      <p style={styles.subtext}>
        View the chronological commit history for a selected student.
      </p>

      <div style={styles.controlCard}>
        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          style={styles.select}
        >
          <option value="">Select a student</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.full_name} ({student.email})
            </option>
          ))}
        </select>

        <button onClick={handleLoadHistory} style={styles.button}>
          Load Student History
        </button>

        {message && <p style={styles.message}>{message}</p>}
      </div>

      <div style={styles.historySection}>
        {commits.length > 0 ? (
          commits.map((commit) => (
            <div key={commit.id} style={styles.commitCard}>
              <h3 style={styles.commitTitle}>{commit.title}</h3>
              <p><strong>Repository:</strong> {commit.repository_name}</p>
              <p><strong>Path:</strong> {commit.path_with_namespace}</p>
              <p><strong>Message:</strong> {commit.message}</p>
              <p><strong>Author:</strong> {commit.author_name}</p>
              <p><strong>Email:</strong> {commit.author_email}</p>
              <p><strong>Timestamp:</strong> {commit.created_at}</p>
              <p><strong>Short SHA:</strong> {commit.short_id}</p>
              <p><strong>Branches:</strong> {commit.branch_names || "-"}</p>
              <p><strong>Quality:</strong> {commit.quality_flag || "-"}</p>
              <p><strong>Reason:</strong> {commit.quality_reason || "-"}</p>

              {commit.web_url && (
                <a
                  href={commit.web_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.commitLink}
                >
                  Open Commit
                </a>
              )}
            </div>
          ))
        ) : (
          <p style={styles.emptyText}>No student commit history loaded yet.</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  heading: {
    marginBottom: "10px",
    color: "#111827",
  },
  subtext: {
    marginBottom: "24px",
    color: "#4b5563",
  },
  controlCard: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    display: "flex",
    gap: "14px",
    flexWrap: "wrap",
    alignItems: "center",
  },
  select: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    minWidth: "320px",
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
  message: {
    color: "#dc2626",
    margin: 0,
  },
  historySection: {
    display: "grid",
    gap: "16px",
  },
  commitCard: {
    background: "#fff",
    border: "1px solid #dbeafe",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  commitTitle: {
    marginBottom: "10px",
    color: "#111827",
  },
  commitLink: {
    display: "inline-block",
    marginTop: "10px",
    color: "#2563eb",
    fontWeight: "600",
    textDecoration: "none",
  },
  emptyText: {
    color: "#6b7280",
  },
};

export default StudentHistoryPage;