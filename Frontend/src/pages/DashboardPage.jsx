import { useEffect, useState } from "react";
import { fetchDashboardStats } from "../services/authService";

function DashboardPage({ user }) {
  const [stats, setStats] = useState({
    total_repositories: 0,
    total_commits: 0,
    total_students: 0,
    total_groups: 0,
    inactive_repositories: 0,
    low_quality_commits: 0,
  });

  const [gitConnection, setGitConnection] = useState(null);
  const [selectedRepository, setSelectedRepository] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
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

      const savedConnection = JSON.parse(localStorage.getItem("gitConnection"));
      const savedRepository = JSON.parse(localStorage.getItem("selectedRepository"));

      setGitConnection(savedConnection || null);
      setSelectedRepository(savedRepository || null);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    }
  };

  const getConnectionLabel = () => {
    if (!gitConnection) return "Not connected";

    const platform =
      gitConnection.platform === "github" ? "GitHub" : "GitLab";

    const access =
      gitConnection.accessType === "public"
        ? "Public URL"
        : "Private Token";

    return `${platform} · ${access}`;
  };

  const getConnectionDetail = () => {
    if (!gitConnection) return "Connect a repository to begin analysis.";

    if (gitConnection.connectedUser) {
      return `@${gitConnection.connectedUser.username}`;
    }

    if (gitConnection.importedRepository) {
      return gitConnection.importedRepository.path_with_namespace;
    }

    return "Connected";
  };

  const cards = [
    {
      title: "Total Repositories",
      value: stats.total_repositories,
      note: "Repositories stored in the system",
      color: "#2563eb",
    },
    {
      title: "Total Commits",
      value: stats.total_commits,
      note: "Commits fetched or imported",
      color: "#2563eb",
    },
    {
      title: "Total Students",
      value: stats.total_students,
      note: "Students / contributors tracked",
      color: "#2563eb",
    },
    {
      title: "Total Groups",
      value: stats.total_groups,
      note: "Formal groups or project teams",
      color: "#2563eb",
    },
    {
      title: "Inactive Repositories",
      value: stats.inactive_repositories,
      note: "Repos beyond activity threshold",
      color: "#dc2626",
    },
    {
      title: "Low-Quality Commits",
      value: stats.low_quality_commits,
      note: "Commits flagged by quality rules",
      color: "#dc2626",
    },
  ];

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>GitTracker Dashboard</h1>
          <p style={styles.subtext}>
            Logged in as <strong>{user?.email || "Admin"}</strong>
          </p>
        </div>

        <div style={styles.statusBadge}>
          <span style={styles.statusDot}></span>
          System Active
        </div>
      </div>

      <div style={styles.topGrid}>
        <div style={styles.connectionCard}>
          <h3 style={styles.cardTitle}>Active Git Connection</h3>
          <p style={styles.connectionValue}>{getConnectionLabel()}</p>
          <p style={styles.connectionDetail}>{getConnectionDetail()}</p>
        </div>

        <div style={styles.connectionCard}>
          <h3 style={styles.cardTitle}>Selected Repository</h3>
          <p style={styles.connectionValue}>
            {selectedRepository?.name || "None selected"}
          </p>
          <p style={styles.connectionDetail}>
            {selectedRepository?.path_with_namespace ||
              "Select a repository from Git Connection or Repositories."}
          </p>
        </div>
      </div>

      <div style={styles.cardGrid}>
        {cards.map((card) => (
          <div key={card.title} style={styles.card}>
            <h3 style={styles.cardTitle}>{card.title}</h3>
            <p style={{ ...styles.cardValue, color: card.color }}>
              {card.value}
            </p>
            <p style={styles.cardNote}>{card.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "20px",
    marginBottom: "28px",
    flexWrap: "wrap",
  },
  heading: {
    margin: 0,
    marginBottom: "8px",
    color: "#0f172a",
    fontSize: "36px",
    fontWeight: "800",
  },
  subtext: {
    margin: 0,
    color: "#475569",
    fontSize: "16px",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#dcfce7",
    color: "#15803d",
    padding: "10px 14px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "14px",
  },
  statusDot: {
    width: "9px",
    height: "9px",
    borderRadius: "50%",
    background: "#22c55e",
    display: "inline-block",
  },
  topGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  connectionCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "18px",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
    border: "1px solid #e2e8f0",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    padding: "24px",
    borderRadius: "18px",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
    border: "1px solid #e2e8f0",
    minHeight: "150px",
  },
  cardTitle: {
    margin: 0,
    marginBottom: "18px",
    color: "#0f172a",
    fontSize: "17px",
    fontWeight: "800",
  },
  cardValue: {
    margin: 0,
    fontSize: "38px",
    fontWeight: "900",
    letterSpacing: "-1px",
  },
  cardNote: {
    marginTop: "12px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "14px",
  },
  connectionValue: {
    margin: 0,
    color: "#2563eb",
    fontSize: "24px",
    fontWeight: "900",
  },
  connectionDetail: {
    marginTop: "10px",
    marginBottom: 0,
    color: "#64748b",
    fontSize: "14px",
    wordBreak: "break-word",
  },
};

export default DashboardPage;