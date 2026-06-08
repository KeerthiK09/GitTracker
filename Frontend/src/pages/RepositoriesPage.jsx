import { useEffect, useState } from "react";
import {
  fetchGitlabProjects,
  fetchGithubRepositories,
  fetchTrackedRepositories,
  removeTrackedRepository,
} from "../services/authService";

function RepositoriesPage({ gitlabToken, gitlabUser, onSelectRepository }) {
  const [projects, setProjects] = useState([]);
  const [trackedRepos, setTrackedRepos] = useState([]);
  const [gitConnection, setGitConnection] = useState(null);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const [inactiveDays, setInactiveDays] = useState(
    Number(localStorage.getItem("inactiveDaysThreshold")) || 7
  );

  const loadTrackedRepositories = async () => {
    try {
      const savedConnection = JSON.parse(localStorage.getItem("gitConnection"));
      setGitConnection(savedConnection || null);

      const res = await fetchTrackedRepositories();
      setTrackedRepos(res.repositories || []);
    } catch (err) {
      console.error("Failed to load tracked repositories:", err);
      setMessage(err.response?.data?.message || err.message || "Failed to load tracked repositories");
      setIsSuccess(false);
    }
  };

  useEffect(() => {
    loadTrackedRepositories();
  }, []);

  const getSavedToken = () => {
    const savedConnection = JSON.parse(localStorage.getItem("gitConnection"));

    if (savedConnection?.token) {
      return savedConnection.token;
    }

    if (savedConnection?.platform === "github") {
      return localStorage.getItem("githubToken") || "";
    }

    return gitlabToken || localStorage.getItem("gitlabToken") || "";
  };

  const handleFetchProjects = async () => {
    const savedConnection = JSON.parse(localStorage.getItem("gitConnection"));
    setGitConnection(savedConnection || null);

    if (!savedConnection) {
      setMessage("Please connect GitLab or GitHub first from the Git Connection page.");
      setIsSuccess(false);
      return;
    }

    if (savedConnection.accessType === "public") {
      setMessage("Public repository is already imported and shown under Tracked Repositories.");
      setIsSuccess(true);
      await loadTrackedRepositories();
      return;
    }

    const token = getSavedToken();

    if (!token) {
      setMessage("No private access token found. Please reconnect your Git account.");
      setIsSuccess(false);
      return;
    }

    try {
      let res;

      if (savedConnection.platform === "github") {
        res = await fetchGithubRepositories(token);
      } else {
        res = await fetchGitlabProjects(token);
      }

      setProjects(res.projects || []);
      setMessage(res.message || "Repositories fetched successfully.");
      setIsSuccess(true);

      await loadTrackedRepositories();
    } catch (err) {
      console.error("Failed to fetch repositories:", err);
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch repositories"
      );
      setIsSuccess(false);
    }
  };

  const handleRemoveRepository = async (gitlabProjectId) => {
    try {
      const res = await removeTrackedRepository(gitlabProjectId);

      setMessage(res.message || "Repository removed successfully.");
      setIsSuccess(true);

      await loadTrackedRepositories();

      setProjects((prev) =>
        prev.filter((repo) => repo.id !== gitlabProjectId)
      );
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Failed to remove repository"
      );
      setIsSuccess(false);
    }
  };

  const handleThresholdChange = (e) => {
    const value = Number(e.target.value) || 0;
    setInactiveDays(value);
    localStorage.setItem("inactiveDaysThreshold", value);
  };

  const handleSelectRepo = (repo) => {
    const selectedRepo = {
      id: repo.gitlab_project_id || repo.id,
      name: repo.name,
      path_with_namespace: repo.path_with_namespace,
      visibility: repo.visibility,
      last_activity_at: repo.last_activity_at,
      web_url: repo.web_url,
      platform: gitConnection?.platform || repo.platform || "gitlab",
    };

    localStorage.setItem("selectedRepository", JSON.stringify(selectedRepo));
    onSelectRepository(selectedRepo);
  };

  const getRepoStatus = (lastActivityAt) => {
    if (!lastActivityAt) {
      return { label: "Warning", style: styles.warningBadge };
    }

    const lastDate = new Date(lastActivityAt);
    const now = new Date();
    const diffMs = now - lastDate;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffDays > inactiveDays) {
      return { label: "Warning", style: styles.warningBadge };
    }

    return { label: "OK", style: styles.okBadge };
  };

  const getConnectionTitle = () => {
    if (gitConnection?.platform === "github") return "Connected GitHub Account";
    if (gitConnection?.platform === "gitlab") return "Connected GitLab Account";
    if (gitlabUser) return "Connected GitLab Account";
    return "Active Git Connection";
  };

  const getConnectionDetails = () => {
    if (gitConnection) {
      const platform = gitConnection.platform === "github" ? "GitHub" : "GitLab";

      const accessType =
        gitConnection.accessType === "public"
          ? "Public Repository URL"
          : "Private Token Access";

      return (
        <>
          <p>
            <strong>Platform:</strong> {platform}
          </p>

          <p>
            <strong>Access Type:</strong> {accessType}
          </p>

          {gitConnection.connectedUser && (
            <>
              <p>
                <strong>Name:</strong> {gitConnection.connectedUser.name}
              </p>
              <p>
                <strong>Username:</strong> @{gitConnection.connectedUser.username}
              </p>
              <p>
                <strong>Email:</strong> {gitConnection.connectedUser.email}
              </p>
            </>
          )}

          {gitConnection.importedRepository && (
            <>
              <p>
                <strong>Repository:</strong> {gitConnection.importedRepository.name}
              </p>
              <p>
                <strong>Path:</strong>{" "}
                {gitConnection.importedRepository.path_with_namespace}
              </p>
            </>
          )}
        </>
      );
    }

    if (gitlabUser) {
      return (
        <>
          <p>
            <strong>Platform:</strong> GitLab
          </p>
          <p>
            <strong>Name:</strong> {gitlabUser.name}
          </p>
          <p>
            <strong>Username:</strong> @{gitlabUser.username}
          </p>
          <p>
            <strong>Email:</strong> {gitlabUser.email}
          </p>
        </>
      );
    }

    return null;
  };

  const connectionActive = Boolean(gitConnection || gitlabUser);

  return (
    <div>
      <h1 style={styles.heading}>Repositories</h1>

      <p style={styles.subtext}>
        View, monitor, and remove tracked repositories from the connected Git account.
      </p>

      {connectionActive ? (
        <div style={styles.accountCard}>
          <div style={styles.accountHeader}>
            <h3 style={styles.accountTitle}>{getConnectionTitle()}</h3>
            <span style={styles.connectedBadge}>Connected</span>
          </div>

          <div style={styles.accountDetails}>{getConnectionDetails()}</div>
        </div>
      ) : (
        <div style={styles.warningCard}>
          <p style={styles.warningText}>
            No Git repository connected yet. Please connect GitLab or GitHub first.
          </p>
        </div>
      )}

      <div style={styles.controlsRow}>
        <button
          onClick={handleFetchProjects}
          style={styles.button}
          disabled={!connectionActive}
        >
          {gitConnection?.platform === "github"
            ? "Load GitHub Repositories"
            : gitConnection?.platform === "gitlab"
            ? "Load GitLab Repositories"
            : gitlabUser
            ? `Load Repositories for @${gitlabUser.username}`
            : "Connect Git First"}
        </button>

        <div style={styles.thresholdBox}>
          <label style={styles.label}>Inactive after (days)</label>

          <input
            type="number"
            min="1"
            value={inactiveDays}
            onChange={handleThresholdChange}
            style={styles.thresholdInput}
          />
        </div>
      </div>

      {message && (
        <p style={{ ...styles.message, color: isSuccess ? "green" : "red" }}>
          {message}
        </p>
      )}

      <div style={styles.trackedSection}>
        <h3 style={styles.repoHeading}>Tracked Repositories</h3>

        {trackedRepos.length > 0 ? (
          <div style={styles.repoList}>
            {trackedRepos.map((repo) => {
              const status = getRepoStatus(repo.last_activity_at);

              return (
                <div key={repo.id} style={styles.repoCard}>
                  <div style={styles.repoHeader}>
                    <h3 style={styles.repoName}>{repo.name}</h3>

                    <span style={{ ...styles.badgeBase, ...status.style }}>
                      {status.label}
                    </span>
                  </div>

                  <p>
                    <strong>Path:</strong> {repo.path_with_namespace}
                  </p>

                  <p>
                    <strong>Visibility:</strong> {repo.visibility}
                  </p>

                  <p>
                    <strong>Last Activity:</strong> {repo.last_activity_at}
                  </p>

                  <div style={styles.buttonRow}>
                    <button
                      onClick={() => handleSelectRepo(repo)}
                      style={styles.commitButton}
                    >
                      View Commits
                    </button>

                    <button
                      onClick={() =>
                        handleRemoveRepository(repo.gitlab_project_id || repo.id)
                      }
                      style={styles.removeButton}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={styles.noText}>No tracked repositories yet.</p>
        )}
      </div>

      {projects.length > 0 && (
        <div style={styles.repoSection}>
          <h3 style={styles.repoHeading}>Available Repositories</h3>

          <div style={styles.repoList}>
            {projects.map((project) => {
              const status = getRepoStatus(project.last_activity_at);

              return (
                <div key={project.id} style={styles.repoCard}>
                  <div style={styles.repoHeader}>
                    <h3 style={styles.repoName}>{project.name}</h3>

                    <span style={{ ...styles.badgeBase, ...status.style }}>
                      {status.label}
                    </span>
                  </div>

                  <p>
                    <strong>Path:</strong> {project.path_with_namespace}
                  </p>

                  <p>
                    <strong>Visibility:</strong> {project.visibility}
                  </p>

                  <p>
                    <strong>Last Activity:</strong> {project.last_activity_at}
                  </p>

                  <div style={styles.buttonRow}>
                    <a
                      href={project.web_url}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.repoLink}
                    >
                      Open Repository
                    </a>

                    <button
                      onClick={() => handleSelectRepo(project)}
                      style={styles.commitButton}
                    >
                      View Commits
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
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
  accountCard: {
    background: "#ffffff",
    border: "1px solid #dbeafe",
    borderRadius: "14px",
    padding: "22px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    marginBottom: "24px",
    maxWidth: "760px",
  },
  accountHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  accountTitle: {
    margin: 0,
    color: "#111827",
  },
  connectedBadge: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "600",
  },
  accountDetails: {
    color: "#374151",
    lineHeight: "1.8",
  },
  warningCard: {
    background: "#fff7ed",
    border: "1px solid #fdba74",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "24px",
    maxWidth: "760px",
  },
  warningText: {
    margin: 0,
    color: "#9a3412",
    fontWeight: "500",
  },
  controlsRow: {
    marginBottom: "20px",
    display: "flex",
    gap: "20px",
    alignItems: "end",
    flexWrap: "wrap",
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
    minWidth: "170px",
    background: "#f8fafc",
  },
  button: {
    padding: "14px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },
  message: {
    marginBottom: "20px",
    fontSize: "14px",
  },
  trackedSection: {
    marginTop: "10px",
    marginBottom: "30px",
  },
  repoSection: {
    marginTop: "24px",
  },
  repoHeading: {
    marginBottom: "16px",
    color: "#111827",
  },
  repoList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  repoCard: {
    background: "#fff",
    border: "1px solid #dbeafe",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  repoHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "10px",
  },
  repoName: {
    margin: 0,
    color: "#1d4ed8",
  },
  buttonRow: {
    marginTop: "14px",
    display: "flex",
    gap: "12px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  repoLink: {
    color: "#2563eb",
    fontWeight: "600",
    textDecoration: "none",
  },
  commitButton: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "none",
    background: "#0f172a",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  removeButton: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "none",
    background: "#dc2626",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  badgeBase: {
    display: "inline-block",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  okBadge: {
    background: "#dcfce7",
    color: "#15803d",
  },
  warningBadge: {
    background: "#fef3c7",
    color: "#b45309",
  },
  noText: {
    color: "#6b7280",
  },
};

export default RepositoriesPage;