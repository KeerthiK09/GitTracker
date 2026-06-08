import { useEffect, useState } from "react";
import { fetchGroupSummary } from "../services/authService";

function GroupsPage() {
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const res = await fetchGroupSummary();
      setGroups(res.groups || []);
    } catch (err) {
      console.error("Failed to load group summary:", err);
    }
  };

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1 style={styles.heading}>Groups</h1>

      <p style={styles.subtext}>
        View repository groups, contributors, commits, and activity summary.
      </p>

      <div style={styles.searchCard}>
        <input
          type="text"
          placeholder="Search repository or group..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      <div style={styles.grid}>
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => (
            <div key={group.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={styles.repoName}>
                  {group.name}
                </h3>

                <span
                  style={{
                    ...styles.visibilityBadge,
                    background:
                      group.visibility === "public"
                        ? "#dcfce7"
                        : "#fee2e2",
                    color:
                      group.visibility === "public"
                        ? "#15803d"
                        : "#dc2626",
                  }}
                >
                  {group.visibility}
                </span>
              </div>

              <p style={styles.path}>
                {group.path_with_namespace}
              </p>

              <div style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <span style={styles.statValue}>
                    {group.contributor_count}
                  </span>

                  <span style={styles.statLabel}>
                    Contributors
                  </span>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statValue}>
                    {group.total_commits}
                  </span>

                  <span style={styles.statLabel}>
                    Commits
                  </span>
                </div>
              </div>

              <div style={styles.infoSection}>
                <p>
                  <strong>Last Activity:</strong>
                  <br />
                  {group.last_activity_at || "-"}
                </p>
              </div>

              {group.web_url && (
                <a
                  href={group.web_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.repoLink}
                >
                  Open Repository
                </a>
              )}
            </div>
          ))
        ) : (
          <div style={styles.emptyCard}>
            <p>No repository groups found.</p>
          </div>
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

  searchCard: {
    background: "#fff",
    padding: "18px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },

  searchInput: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "#f8fafc",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#fff",
    borderRadius: "14px",
    padding: "22px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    border: "1px solid #e5e7eb",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    gap: "12px",
  },

  repoName: {
    margin: 0,
    color: "#111827",
  },

  visibilityBadge: {
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "capitalize",
  },

  path: {
    color: "#6b7280",
    marginBottom: "20px",
    wordBreak: "break-word",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
    marginBottom: "20px",
  },

  statCard: {
    background: "#eff6ff",
    padding: "16px",
    borderRadius: "10px",
    textAlign: "center",
  },

  statValue: {
    display: "block",
    fontSize: "24px",
    fontWeight: "700",
    color: "#1d4ed8",
  },

  statLabel: {
    color: "#374151",
    fontSize: "14px",
  },

  infoSection: {
    marginBottom: "18px",
    color: "#374151",
    lineHeight: "1.6",
  },

  repoLink: {
    display: "inline-block",
    padding: "10px 14px",
    background: "#2563eb",
    color: "#fff",
    borderRadius: "8px",
    textDecoration: "none",
    fontWeight: "600",
  },

  emptyCard: {
    background: "#fff",
    padding: "40px",
    borderRadius: "12px",
    textAlign: "center",
    color: "#6b7280",
  },
};

export default GroupsPage;