import { useEffect, useState } from "react";
import {
  mapCommitsToStudents,
  fetchStudentContributionSummary,
  syncContributorsFromCommits,
} from "../services/authService";
import { saveAs } from "file-saver";

function ContributionsPage() {
  const [summary, setSummary] = useState([]);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [minCommits, setMinCommits] = useState(
    Number(localStorage.getItem("minCommitsThreshold")) || 5
  );

  const loadSummary = async () => {
    try {
      const res = await fetchStudentContributionSummary();
      setSummary(res.summary || []);
    } catch (err) {
      console.error("Failed to load contribution summary:", err);
      setMessage("Failed to load contribution summary");
      setIsSuccess(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleSyncAndMap = async () => {
    try {
      const syncRes = await syncContributorsFromCommits();
      const mapRes = await mapCommitsToStudents();

      setMessage(
        `${syncRes.message || "Contributors synced."} ${
          mapRes.message || "Commits mapped."
        }`
      );
      setIsSuccess(true);

      loadSummary();
    } catch (err) {
      console.error("Failed to sync/map contributors:", err);
      setMessage(err.response?.data?.message || "Failed to sync and map contributors");
      setIsSuccess(false);
    }
  };

  const handleMapCommits = async () => {
    try {
      const res = await mapCommitsToStudents();
      setMessage(res.message || "Commits mapped to students successfully");
      setIsSuccess(true);
      loadSummary();
    } catch (err) {
      console.error("Failed to map commits:", err);
      setMessage(err.response?.data?.message || "Failed to map commits");
      setIsSuccess(false);
    }
  };

  const handleThresholdChange = (e) => {
    const value = Number(e.target.value) || 0;
    setMinCommits(value);
    localStorage.setItem("minCommitsThreshold", value);
  };

  const getStatus = (totalCommits) => {
    if (totalCommits >= minCommits) {
      return { label: "OK", style: styles.okBadge };
    }

    if (totalCommits > 0) {
      return { label: "Warning", style: styles.warningBadge };
    }

    return { label: "Danger", style: styles.dangerBadge };
  };

  const exportToCSV = () => {
    if (!summary.length) {
      setMessage("No contribution data available to export");
      setIsSuccess(false);
      return;
    }

    const rows = summary.map((person) => ({
      "Name": person.full_name,
      "Email": person.email,
      "Git Username": person.gitlab_username || "",
      "Total Commits": person.total_commits || 0,
      "Last Commit Date": person.last_commit_date || "",
      "Status": getStatus(person.total_commits || 0).label,
    }));

    const headers = Object.keys(rows[0]).join(",");
    const csvRows = rows.map((row) =>
      Object.values(row)
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "gittracker_contribution_summary.csv");

    setMessage("CSV exported successfully");
    setIsSuccess(true);
  };

  return (
    <div>
      <h1 style={styles.heading}>Contributions</h1>
      <p style={styles.subtext}>
        View contribution statistics for students or public repository contributors.
      </p>

      <div style={styles.actionCard}>
        <div style={styles.controlRow}>
          <button onClick={handleSyncAndMap} style={styles.button}>
            Sync Contributors & Map Commits
          </button>

          <button onClick={handleMapCommits} style={styles.secondaryButton}>
            Map Commits Only
          </button>

          <button onClick={exportToCSV} style={styles.exportButton}>
            Export CSV
          </button>

          <div style={styles.thresholdBox}>
            <label style={styles.label}>Minimum Commits Threshold</label>
            <input
              type="number"
              min="0"
              value={minCommits}
              onChange={handleThresholdChange}
              style={styles.thresholdInput}
            />
          </div>
        </div>

        <p style={styles.helperText}>
          For public repositories, click “Sync Contributors & Map Commits” after importing commits. This creates contributor records from commit authors and maps commits by email.
        </p>

        {message && (
          <p style={{ ...styles.message, color: isSuccess ? "green" : "red" }}>
            {message}
          </p>
        )}
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.sectionTitle}>Contribution Summary</h3>
          <span style={styles.countBadge}>{summary.length} people</span>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Git Username</th>
                <th style={styles.th}>Total Commits</th>
                <th style={styles.th}>Last Commit Date</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {summary.length > 0 ? (
                summary.map((person) => {
                  const status = getStatus(person.total_commits || 0);

                  return (
                    <tr key={person.id}>
                      <td style={styles.td}>{person.full_name}</td>
                      <td style={styles.td}>{person.email}</td>
                      <td style={styles.td}>{person.gitlab_username || "-"}</td>
                      <td style={styles.td}>{person.total_commits || 0}</td>
                      <td style={styles.td}>{person.last_commit_date || "-"}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badgeBase, ...status.style }}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" style={styles.emptyCell}>
                    No contribution data available yet. Import/fetch commits, then sync contributors and map commits.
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
  actionCard: {
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  controlRow: {
    display: "flex",
    gap: "14px",
    alignItems: "end",
    flexWrap: "wrap",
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
  secondaryButton: {
    padding: "12px 18px",
    background: "#475569",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  exportButton: {
    padding: "12px 18px",
    background: "#0f172a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  thresholdBox: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "14px",
    color: "#374151",
    fontWeight: "600",
  },
  thresholdInput: {
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    minWidth: "180px",
    background: "#f8fafc",
  },
  helperText: {
    marginTop: "14px",
    color: "#6b7280",
    fontSize: "14px",
  },
  message: {
    marginTop: "14px",
    fontSize: "14px",
  },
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
    marginBottom: "18px",
  },
  sectionTitle: { margin: 0, color: "#111827" },
  countBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  tableWrapper: { overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#fff",
  },
  th: {
    textAlign: "left",
    padding: "14px",
    borderBottom: "2px solid #cbd5e1",
    background: "#eff6ff",
    color: "#111827",
  },
  td: {
    padding: "14px",
    borderBottom: "1px solid #e5e7eb",
    color: "#374151",
  },
  emptyCell: {
    padding: "18px",
    textAlign: "center",
    color: "#6b7280",
  },
  badgeBase: {
    display: "inline-block",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
  },
  okBadge: {
    background: "#dcfce7",
    color: "#15803d",
  },
  warningBadge: {
    background: "#fef3c7",
    color: "#b45309",
  },
  dangerBadge: {
    background: "#fee2e2",
    color: "#dc2626",
  },
};

export default ContributionsPage;