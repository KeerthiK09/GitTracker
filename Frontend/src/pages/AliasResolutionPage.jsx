import { useEffect, useState } from "react";
import {
  fetchUnmatchedCommitters,
  manuallyAssignCommitter,
  fetchStudents,
  syncContributorsFromCommits,
} from "../services/authService";

function AliasResolutionPage() {
  const [unmatched, setUnmatched] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedMap, setSelectedMap] = useState({});
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const loadData = async () => {
    try {
      const unmatchedRes = await fetchUnmatchedCommitters();
      const studentsRes = await fetchStudents();

      setUnmatched(unmatchedRes.unmatched_committers || unmatchedRes.unmatched || []);
      setStudents(studentsRes.students || []);
    } catch (err) {
      setMessage("Failed to load alias resolution data");
      setIsSuccess(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getKey = (committer) =>
    `${committer.author_name || ""}|${committer.author_email || ""}`;

  const handleAssign = async (committer) => {
    const key = getKey(committer);
    const studentId = selectedMap[key];

    if (!studentId) {
      setMessage("Please select a student/contributor to map this author.");
      setIsSuccess(false);
      return;
    }

    try {
      const payload = {
        author_name: committer.author_name || "",
        author_email: committer.author_email || "",
        student_id: Number(studentId),
      };

      const res = await manuallyAssignCommitter(payload);
      setMessage(res.message || "Alias resolved successfully");
      setIsSuccess(true);
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to resolve alias");
      setIsSuccess(false);
    }
  };

  const handleSync = async () => {
    try {
      const res = await syncContributorsFromCommits();
      setMessage(res.message || "Contributors synced successfully");
      setIsSuccess(true);
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to sync contributors");
      setIsSuccess(false);
    }
  };

  return (
    <div>
      <h1 style={styles.heading}>Alias Resolution</h1>
      <p style={styles.subtext}>
        Match unmatched Git commit authors to the correct student or contributor.
      </p>

      <div style={styles.topCard}>
        <button onClick={handleSync} style={styles.syncButton}>
          Sync Contributors from Commits
        </button>

        <p style={styles.helperText}>
          Use this after importing/fetching commits. It creates contributor records from commit authors.
        </p>

        {message && (
          <p style={{ ...styles.message, color: isSuccess ? "green" : "red" }}>
            {message}
          </p>
        )}
      </div>

      <div style={styles.layoutGrid}>
        <div style={styles.card}>
          <div style={styles.headerRow}>
            <h3 style={styles.sectionTitle}>Unmatched Git Authors</h3>
            <span style={styles.badge}>{unmatched.length} unresolved</span>
          </div>

          {unmatched.length > 0 ? (
            <div style={styles.authorList}>
              {unmatched.map((committer, index) => {
                const key = getKey(committer);

                return (
                  <div key={key || index} style={styles.authorCard}>
                    <h4 style={styles.authorName}>
                      {committer.author_name || "Unknown Author"}
                    </h4>

                    <p><strong>Email:</strong> {committer.author_email || "-"}</p>
                    <p><strong>Commit Count:</strong> {committer.commit_count || 0}</p>

                    <label style={styles.label}>Map to Student / Contributor</label>
                    <select
                      value={selectedMap[key] || ""}
                      onChange={(e) =>
                        setSelectedMap((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      <option value="">Select matching student</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.full_name} — {student.email} — {student.gitlab_username || "no username"}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleAssign(committer)}
                      style={styles.button}
                    >
                      Map Author
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={styles.emptyBox}>
              <h3>No unmatched authors</h3>
              <p>All current commit authors are mapped or synced.</p>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <div style={styles.headerRow}>
            <h3 style={styles.sectionTitle}>Student / Contributor List</h3>
            <span style={styles.studentBadge}>{students.length} people</span>
          </div>

          {students.length > 0 ? (
            <div style={styles.studentList}>
              {students.map((student) => (
                <div key={student.id} style={styles.studentCard}>
                  <h4 style={styles.studentName}>{student.full_name}</h4>
                  <p><strong>Email:</strong> {student.email}</p>
                  <p><strong>Git Username:</strong> {student.gitlab_username || "-"}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.emptyBox}>
              <h3>No students/contributors yet</h3>
              <p>Add students manually or sync contributors from commits first.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  heading: { marginBottom: "10px", color: "#111827" },
  subtext: { marginBottom: "24px", color: "#4b5563" },
  topCard: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  syncButton: {
    padding: "12px 18px",
    background: "#0f172a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  helperText: { marginTop: "12px", color: "#6b7280", fontSize: "14px" },
  message: { marginTop: "14px", fontSize: "14px" },
  layoutGrid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1fr",
    gap: "24px",
    alignItems: "start",
  },
  card: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px",
  },
  sectionTitle: { margin: 0, color: "#111827" },
  badge: {
    background: "#fee2e2",
    color: "#dc2626",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  studentBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  authorList: { display: "grid", gap: "16px" },
  authorCard: {
    border: "1px solid #e5e7eb",
    background: "#f8fafc",
    borderRadius: "12px",
    padding: "18px",
  },
  authorName: { marginTop: 0, color: "#111827" },
  label: {
    display: "block",
    marginTop: "14px",
    marginBottom: "8px",
    fontWeight: "600",
    color: "#374151",
  },
  select: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "#fff",
    marginBottom: "12px",
  },
  button: {
    padding: "10px 14px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  studentList: { display: "grid", gap: "12px", maxHeight: "650px", overflowY: "auto" },
  studentCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "14px",
    background: "#f8fafc",
  },
  studentName: { marginTop: 0, marginBottom: "8px", color: "#1d4ed8" },
  emptyBox: {
    background: "#f8fafc",
    padding: "24px",
    borderRadius: "12px",
    color: "#6b7280",
  },
};

export default AliasResolutionPage;