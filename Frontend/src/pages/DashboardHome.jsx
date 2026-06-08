import { useEffect, useState } from "react";
import { fetchDashboardStats } from "../services/authService";

function DashboardHome({ user }) {
  const [stats, setStats] = useState({
    total_repositories: 0,
    total_commits: 0,
    total_students: 0,
    total_groups: 0,
    inactive_repositories: 0,
    low_quality_commits: 0,
  });

  const [connectionStatus, setConnectionStatus] = useState("Not connected");
  const [selectedRepoName, setSelectedRepoName] = useState("None selected");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await fetchDashboardStats();

      setStats({
        total_repositories: res.total_repositories || 0,
        total_commits: res.total_commits || 0,
        total_students: res.total_students || 0,
        total_groups: res.total_groups || 0,
        inactive_repositories: res.inactive_repositories || 0,
        low_quality_commits: res.low_quality_commits || 0,
      });

      const gitConnection = JSON.parse(localStorage.getItem("gitConnection"));

      if (gitConnection) {
        const platform =
          gitConnection.platform === "github" ? "GitHub" : "GitLab";

        const accessType =
          gitConnection.accessType === "public" ? "Public" : "Private";

        setConnectionStatus(`${platform} (${accessType})`);
      } else {
        setConnectionStatus("Not connected");
      }

      const selectedRepo = JSON.parse(localStorage.getItem("selectedRepository"));

      if (selectedRepo) {
        setSelectedRepoName(selectedRepo.name);
      } else {
        setSelectedRepoName("None selected");
      }
    } catch (err) {
      console.error("Failed to load dashboard stats:", err);
    }
  };

  return (
    <div>
      <h1 style={styles.heading}>Welcome to GitTracker Dashboard</h1>

      <p style={styles.subtext}>
        Logged in as: <strong>{user?.email || "Admin"}</strong>
      </p>

      <div style={styles.cardGrid}>
        <div style={styles.card}>
          <h3>Total Repositories</h3>
          <p style={styles.cardValue}>{stats.total_repositories}</p>
        </div>

        <div style={styles.card}>
          <h3>Total Commits</h3>
          <p style={styles.cardValue}>{stats.total_commits}</p>
        </div>

        <div style={styles.card}>
          <h3>Total Students</h3>
          <p style={styles.cardValue}>{stats.total_students}</p>
        </div>

        <div style={styles.card}>
          <h3>Total Groups</h3>
          <p style={styles.cardValue}>{stats.total_groups}</p>
        </div>

        <div style={styles.card}>
          <h3>Inactive Repositories</h3>
          <p style={styles.redValue}>{stats.inactive_repositories}</p>
        </div>

        <div style={styles.card}>
          <h3>Low-Quality Commits</h3>
          <p style={styles.redValue}>{stats.low_quality_commits}</p>
        </div>

        <div style={styles.card}>
          <h3>Active Git Connection</h3>
          <p style={styles.statusValue}>{connectionStatus}</p>
        </div>

        <div style={styles.card}>
          <h3>Selected Repository</h3>
          <p style={styles.statusValue}>{selectedRepoName}</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  heading: {
    marginBottom: "10px",
    color: "#111827",
    fontSize: "34px",
    fontWeight: "800",
  },
  subtext: {
    marginBottom: "30px",
    color: "#374151",
    fontSize: "16px",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(220px, 1fr))",
    gap: "24px",
  },
  card: {
    background: "#fff",
    padding: "28px 30px",
    borderRadius: "14px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    minHeight: "150px",
  },
  cardValue: {
    fontSize: "2.3rem",
    fontWeight: "800",
    color: "#1d4ed8",
    marginTop: "16px",
  },
  redValue: {
    fontSize: "2.3rem",
    fontWeight: "800",
    color: "#dc2626",
    marginTop: "16px",
  },
  statusValue: {
    fontSize: "1.15rem",
    fontWeight: "700",
    color: "#1d4ed8",
    marginTop: "18px",
    wordBreak: "break-word",
  },
};

export default DashboardHome;