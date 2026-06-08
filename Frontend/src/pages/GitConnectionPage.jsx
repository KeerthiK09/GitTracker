import { useEffect, useState } from "react";
import {
  connectGitlab,
  fetchGitlabProjects,
  connectGithub,
  fetchGithubRepositories,
  importPublicRepository,
} from "../services/authService";

function GitConnectionPage({ onGitlabConnected, onSelectRepository }) {
  const [platform, setPlatform] = useState(
    localStorage.getItem("gitConnectionPlatform") || "gitlab"
  );

  const [accessType, setAccessType] = useState(
    localStorage.getItem("gitConnectionAccessType") || "private"
  );

  const [token, setToken] = useState("");
  const [repoUrl, setRepoUrl] = useState("");

  const [connectedUser, setConnectedUser] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [importedRepository, setImportedRepository] = useState(null);
  const [importedCommits, setImportedCommits] = useState([]);

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const savedConnection = JSON.parse(localStorage.getItem("gitConnection"));

    if (savedConnection) {
      setPlatform(savedConnection.platform || "gitlab");
      setAccessType(savedConnection.accessType || "private");
      setConnectedUser(savedConnection.connectedUser || null);
      setRepositories(savedConnection.repositories || []);
      setImportedRepository(savedConnection.importedRepository || null);
      setImportedCommits(savedConnection.importedCommits || []);
      setIsConnected(true);
      setMessage("Git connection is already active.");
      setIsSuccess(true);

      if (savedConnection.platform === "gitlab" && savedConnection.token && onGitlabConnected) {
        onGitlabConnected(savedConnection.token, savedConnection.connectedUser);
      }
    }
  }, [onGitlabConnected]);

  const saveConnection = (connectionData) => {
    localStorage.setItem("gitConnection", JSON.stringify(connectionData));
    localStorage.setItem("gitConnectionPlatform", connectionData.platform);
    localStorage.setItem("gitConnectionAccessType", connectionData.accessType);
  };

  const clearConnection = () => {
    localStorage.removeItem("gitConnection");
    localStorage.removeItem("gitConnectionPlatform");
    localStorage.removeItem("gitConnectionAccessType");
    localStorage.removeItem("gitlabToken");
    localStorage.removeItem("gitlabUser");
    localStorage.removeItem("githubToken");
    localStorage.removeItem("githubUser");

    setConnectedUser(null);
    setRepositories([]);
    setImportedRepository(null);
    setImportedCommits([]);
    setToken("");
    setRepoUrl("");
    setMessage("Connection cleared. You can connect a new repository.");
    setIsSuccess(true);
    setIsConnected(false);
  };

  const handlePrivateConnect = async () => {
    if (!token.trim()) {
      setMessage("Please enter a personal access token.");
      setIsSuccess(false);
      return;
    }

    try {
      let connectRes;
      let reposRes;

      if (platform === "gitlab") {
        connectRes = await connectGitlab(token);
        reposRes = await fetchGitlabProjects(token);

        localStorage.setItem("gitlabToken", token);
        localStorage.setItem("gitlabUser", JSON.stringify(connectRes.user));

        if (onGitlabConnected) {
          onGitlabConnected(token, connectRes.user);
        }
      } else {
        connectRes = await connectGithub(token);
        reposRes = await fetchGithubRepositories(token);

        localStorage.setItem("githubToken", token);
        localStorage.setItem("githubUser", JSON.stringify(connectRes.user));
      }

      const connectionData = {
        platform,
        accessType: "private",
        token,
        connectedUser: connectRes.user,
        repositories: reposRes.projects || [],
        importedRepository: null,
        importedCommits: [],
      };

      saveConnection(connectionData);

      setConnectedUser(connectRes.user);
      setRepositories(reposRes.projects || []);
      setImportedRepository(null);
      setImportedCommits([]);
      setIsConnected(true);
      setMessage(`${platform === "gitlab" ? "GitLab" : "GitHub"} connected successfully.`);
      setIsSuccess(true);
    } catch (err) {
      console.error("Private connection failed:", err);
      setMessage(err.response?.data?.message || "Connection failed");
      setIsSuccess(false);
    }
  };

  const handlePublicImport = async () => {
    if (!repoUrl.trim()) {
      setMessage("Please enter a public repository HTTPS URL.");
      setIsSuccess(false);
      return;
    }

    try {
      const res = await importPublicRepository(repoUrl);

      const connectionData = {
        platform,
        accessType: "public",
        token: "",
        repoUrl,
        connectedUser: null,
        repositories: [],
        importedRepository: res.repository,
        importedCommits: res.commits || [],
      };

      saveConnection(connectionData);

      setImportedRepository(res.repository);
      setImportedCommits(res.commits || []);
      setConnectedUser(null);
      setRepositories([]);
      setIsConnected(true);
      setMessage(res.message);
      setIsSuccess(true);
    } catch (err) {
      console.error("Public import failed:", err);
      setMessage(err.response?.data?.message || "Failed to import public repository");
      setIsSuccess(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (accessType === "private") {
      await handlePrivateConnect();
    } else {
      await handlePublicImport();
    }
  };

  return (
    <div>
      <h1 style={styles.heading}>Git Connection</h1>
      <p style={styles.subtext}>
        Connect GitLab or GitHub using private token access or public repository URL import.
      </p>

      {isConnected ? (
        <div style={styles.connectedCard}>
          <div style={styles.connectedHeader}>
            <h3 style={styles.connectedTitle}>Connection Active</h3>
            <span style={styles.connectedBadge}>Connected</span>
          </div>

          <p>
            <strong>Platform:</strong> {platform === "gitlab" ? "GitLab" : "GitHub"}
          </p>
          <p>
            <strong>Access Type:</strong>{" "}
            {accessType === "private" ? "Private Token Access" : "Public Repository URL"}
          </p>

          {connectedUser && (
            <>
              <p><strong>Name:</strong> {connectedUser.name}</p>
              <p><strong>Username:</strong> @{connectedUser.username}</p>
              <p><strong>Email:</strong> {connectedUser.email}</p>
            </>
          )}

          {importedRepository && (
            <>
              <p><strong>Repository:</strong> {importedRepository.name}</p>
              <p><strong>Path:</strong> {importedRepository.path_with_namespace}</p>
            </>
          )}

          <button onClick={clearConnection} style={styles.dangerButton}>
            Connect New Repository
          </button>
        </div>
      ) : (
        <div style={styles.card}>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  style={styles.select}
                >
                  <option value="gitlab">GitLab</option>
                  <option value="github">GitHub</option>
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Access Type</label>
                <select
                  value={accessType}
                  onChange={(e) => setAccessType(e.target.value)}
                  style={styles.select}
                >
                  <option value="private">Private Token Access</option>
                  <option value="public">Public Repository URL</option>
                </select>
              </div>
            </div>

            {accessType === "private" ? (
              <div style={styles.fieldFull}>
                <label style={styles.label}>
                  {platform === "gitlab" ? "GitLab" : "GitHub"} Personal Access Token
                </label>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={
                    platform === "gitlab"
                      ? "Enter GitLab personal access token"
                      : "Enter GitHub personal access token"
                  }
                  style={styles.input}
                />
                <p style={styles.helperText}>
                  Use this option for private repositories or account-based repository access.
                </p>
              </div>
            ) : (
              <div style={styles.fieldFull}>
                <label style={styles.label}>Public Repository HTTPS URL</label>
                <input
                  type="text"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder={
                    platform === "gitlab"
                      ? "https://gitlab.com/group/project"
                      : "https://github.com/owner/repository"
                  }
                  style={styles.input}
                />
                <p style={styles.helperText}>
                  Use this option for public repositories. No token is required.
                </p>
              </div>
            )}

            <button type="submit" style={styles.button}>
              {accessType === "private"
                ? `Connect ${platform === "gitlab" ? "GitLab" : "GitHub"}`
                : "Import Public Repository"}
            </button>
          </form>
        </div>
      )}

      {message && (
        <p style={{ color: isSuccess ? "green" : "red", marginTop: "14px" }}>
          {message}
        </p>
      )}

      {repositories.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>
            {platform === "gitlab" ? "GitLab" : "GitHub"} Repositories
          </h3>

          <div style={styles.repoList}>
            {repositories.map((repo) => (
              <div key={repo.id} style={styles.repoCard}>
                <h3 style={styles.repoName}>{repo.name}</h3>
                <p><strong>Path:</strong> {repo.path_with_namespace}</p>
                <p><strong>Visibility:</strong> {repo.visibility}</p>
                <p><strong>Last Activity:</strong> {repo.last_activity_at}</p>

                <div style={styles.buttonRow}>
                  {repo.web_url && (
                    <a href={repo.web_url} target="_blank" rel="noreferrer" style={styles.link}>
                      Open Repository
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectRepository(repo)}
                    style={styles.darkButton}
                  >
                    Select Repository
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {importedRepository && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Imported Public Repository</h3>

          <div style={styles.repoCard}>
            <h3 style={styles.repoName}>{importedRepository.name}</h3>
            <p><strong>Path:</strong> {importedRepository.path_with_namespace}</p>
            <p><strong>Visibility:</strong> {importedRepository.visibility}</p>
            <p><strong>Last Activity:</strong> {importedRepository.last_activity_at}</p>

            <div style={styles.buttonRow}>
              {importedRepository.web_url && (
                <a href={importedRepository.web_url} target="_blank" rel="noreferrer" style={styles.link}>
                  Open Repository
                </a>
              )}

              <button
                type="button"
                onClick={() =>
                  onSelectRepository({
                    id: importedRepository.id,
                    name: importedRepository.name,
                    path_with_namespace: importedRepository.path_with_namespace,
                    visibility: importedRepository.visibility,
                    last_activity_at: importedRepository.last_activity_at,
                    web_url: importedRepository.web_url,
                    commits: importedCommits,
                    isPublicImport: true,
                  })
                }
                style={styles.darkButton}
              >
                Select Repository
              </button>
            </div>
          </div>
        </div>
      )}

      {importedCommits.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Imported Commits Preview</h3>

          <div style={styles.commitList}>
            {importedCommits.slice(0, 10).map((commit) => (
              <div key={commit.gitlab_commit_id || commit.id || commit.short_id} style={styles.commitCard}>
                <h4 style={styles.commitTitle}>{commit.title}</h4>
                <p><strong>Author:</strong> {commit.author_name}</p>
                <p><strong>Email:</strong> {commit.author_email}</p>
                <p><strong>Created:</strong> {commit.created_at}</p>
                <p><strong>Short SHA:</strong> {commit.short_id}</p>
                <p><strong>Message:</strong> {commit.message}</p>
                <p><strong>Quality:</strong> {commit.quality_flag || "-"}</p>
                <p><strong>Reason:</strong> {commit.quality_reason || "-"}</p>

                {commit.web_url && (
                  <a href={commit.web_url} target="_blank" rel="noreferrer" style={styles.link}>
                    Open Commit
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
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
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    marginBottom: "24px",
    maxWidth: "950px",
  },
  connectedCard: {
    background: "#f8fafc",
    border: "1px solid #bbf7d0",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    marginBottom: "24px",
    maxWidth: "950px",
  },
  connectedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  connectedTitle: { margin: 0, color: "#111827" },
  connectedBadge: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  row: { display: "flex", gap: "16px", flexWrap: "wrap" },
  field: { display: "flex", flexDirection: "column", gap: "8px", minWidth: "260px" },
  fieldFull: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontWeight: "600", color: "#374151" },
  select: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
  },
  input: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
  },
  helperText: { margin: 0, color: "#6b7280", fontSize: "14px" },
  button: {
    padding: "12px 18px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    width: "fit-content",
  },
  darkButton: {
    padding: "10px 14px",
    background: "#0f172a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  dangerButton: {
    marginTop: "16px",
    padding: "10px 14px",
    background: "#dc2626",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  section: { marginBottom: "28px" },
  sectionTitle: { marginBottom: "16px", color: "#111827" },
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
  repoName: { color: "#1d4ed8", marginBottom: "10px" },
  buttonRow: {
    marginTop: "14px",
    display: "flex",
    gap: "12px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  link: { color: "#2563eb", fontWeight: "600", textDecoration: "none" },
  commitList: { display: "grid", gap: "16px" },
  commitCard: {
    background: "#fff",
    border: "1px solid #dbeafe",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  commitTitle: { color: "#111827", marginBottom: "10px" },
};

export default GitConnectionPage;