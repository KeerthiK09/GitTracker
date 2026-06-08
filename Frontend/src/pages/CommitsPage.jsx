import { useEffect, useState } from "react";
import { fetchProjectCommits } from "../services/authService";

function CommitsPage({ gitlabToken, selectedRepository }) {
  const [commits, setCommits] = useState([]);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [qualityFilter, setQualityFilter] = useState("all");

  useEffect(() => {
    setCommits([]);
    setMessage("");
    setIsSuccess(false);

    if (selectedRepository?.isPublicImport) {
      setCommits(selectedRepository.commits || []);
      setMessage(
        `Public repository commits loaded successfully. ${
          selectedRepository.commits?.length || 0
        } commits available.`
      );
      setIsSuccess(true);
    }
  }, [selectedRepository]);

  const evaluateQualityFallback = (commit) => {
    const rawMessage = commit.message || commit.title || "";
    const message = rawMessage.trim().toLowerCase();
    const cleanMessage = message.replace(/\s+/g, " ");

    if (!cleanMessage) {
      return { flag: "poor", reason: "Empty commit message" };
    }

    const genericWords = [
      "wip",
      "fix",
      "fixed",
      "bug",
      "test",
      "tests",
      "update",
      "updated",
      "updates",
      "change",
      "changes",
      "misc",
      "init",
      "initial",
      "merge",
    ];

    const words = cleanMessage.split(/\s+/);
    const reasons = [];

    if (cleanMessage.length < 12) {
      return { flag: "poor", reason: "Insufficient commit detail" };
    }

    if (genericWords.includes(cleanMessage)) {
      return {
        flag: "poor",
        reason: "Generic commit message with limited evidence of work",
      };
    }

    if (cleanMessage.startsWith("merge")) {
      reasons.push("Merge commit provides limited individual contribution evidence");
    }

    const genericCount = words.filter((word) =>
      genericWords.includes(word)
    ).length;

    if (words.length <= 3) {
      reasons.push("Commit message is brief and may lack context");
    }

    if (words.length > 0 && genericCount / words.length >= 0.4) {
      reasons.push("Commit message contains generic wording");
    }

    if (cleanMessage.includes("readme") && words.length <= 4) {
      reasons.push("Documentation-only update with limited detail");
    }

    const storedFlag = (commit.quality_flag || "").toLowerCase();
    const storedReason = commit.quality_reason || "";

    if (storedFlag === "poor") {
      return {
        flag: "poor",
        reason: storedReason || "Commit was marked as poor quality",
      };
    }

    if (storedFlag === "warning") {
      return {
        flag: "warning",
        reason: storedReason || "Commit requires review",
      };
    }

    if (reasons.length > 0) {
      return {
        flag: "warning",
        reason: [...new Set(reasons)].sort().join(", "),
      };
    }

    return {
      flag: "good",
      reason: storedReason || "Message looks acceptable",
    };
  };

  const handleFetchCommits = async () => {
    if (!selectedRepository) {
      setMessage(
        "Please select a repository first from the Git Connection or Repositories page."
      );
      setIsSuccess(false);
      return;
    }

    if (selectedRepository.isPublicImport) {
      setCommits(selectedRepository.commits || []);
      setMessage(
        `Public repository commits loaded successfully. ${
          selectedRepository.commits?.length || 0
        } commits available.`
      );
      setIsSuccess(true);
      return;
    }

    if (!gitlabToken) {
      setMessage("Please connect GitLab first for private GitLab repositories.");
      setIsSuccess(false);
      return;
    }

    try {
      const savedRules = JSON.parse(localStorage.getItem("qualityRules")) || {
        banned_words: [
          "wip",
          "fix",
          "fixed",
          "bug",
          "test",
          "tests",
          "update",
          "updated",
          "updates",
          "change",
          "changes",
          "misc",
          "init",
          "initial",
          "merge",
        ],
        min_length: 12,
      };

      const res = await fetchProjectCommits(
        gitlabToken,
        selectedRepository.id,
        savedRules
      );

      setCommits(res.commits || []);
      setMessage(res.message || "Commits fetched successfully.");
      setIsSuccess(true);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to fetch commits");
      setIsSuccess(false);
    }
  };

  const getFilterQuality = (commit) => {
    const evaluated = evaluateQualityFallback(commit);
    return evaluated.flag === "warning" ? "poor" : evaluated.flag;
  };

  const getQualityBadgeStyle = (flag) => {
    if (flag === "good") return styles.goodBadge;
    if (flag === "warning") return styles.warningBadge;
    if (flag === "poor") return styles.poorBadge;
    return styles.neutralBadge;
  };

  const getQualityLabel = (flag) => {
    if (flag === "good") return "Good";
    if (flag === "warning") return "Warning";
    if (flag === "poor") return "Poor";
    return "Unknown";
  };

  const shortenText = (text, maxLength = 180) => {
    if (!text) return "-";
    const cleanText = String(text).replace(/\s+/g, " ").trim();
    if (cleanText.length <= maxLength) return cleanText;
    return `${cleanText.substring(0, maxLength)}...`;
  };

  const clearFilters = () => {
    setSearchTerm("");
    setAuthorFilter("");
    setFromDate("");
    setToDate("");
    setQualityFilter("all");
  };

  const filteredCommits = commits.filter((commit) => {
    const evaluated = evaluateQualityFallback(commit);

    const messageText = commit.message || "";
    const titleText = commit.title || "";
    const authorText = commit.author_name || "";
    const emailText = commit.author_email || "";
    const reasonText = evaluated.reason || "";

    const combinedText =
      `${messageText} ${titleText} ${authorText} ${emailText} ${reasonText}`.toLowerCase();

    const matchesSearch = combinedText.includes(searchTerm.toLowerCase());

    const matchesAuthor = authorFilter
      ? authorText.toLowerCase().includes(authorFilter.toLowerCase()) ||
        emailText.toLowerCase().includes(authorFilter.toLowerCase())
      : true;

    const commitDate = commit.created_at ? new Date(commit.created_at) : null;

    const matchesFromDate = fromDate
      ? commitDate && commitDate >= new Date(fromDate)
      : true;

    const matchesToDate = toDate
      ? commitDate &&
        commitDate <= new Date(`${toDate}T23:59:59`)
      : true;

    const matchesQuality =
      qualityFilter === "all" || getFilterQuality(commit) === qualityFilter;

    return (
      matchesSearch &&
      matchesAuthor &&
      matchesFromDate &&
      matchesToDate &&
      matchesQuality
    );
  });

  const goodCount = commits.filter(
    (commit) => evaluateQualityFallback(commit).flag === "good"
  ).length;

  const warningCount = commits.filter(
    (commit) => evaluateQualityFallback(commit).flag === "warning"
  ).length;

  const poorCount = commits.filter(
    (commit) => evaluateQualityFallback(commit).flag === "poor"
  ).length;

  return (
    <div>
      <h1 style={styles.heading}>Commits</h1>
      <p style={styles.subtext}>
        View, search and filter commit history for the selected repository.
      </p>

      {selectedRepository ? (
        <div style={styles.repoCard}>
          <div style={styles.repoHeader}>
            <h3 style={styles.repoTitle}>Selected Repository</h3>
            <span style={styles.selectedBadge}>
              {selectedRepository.isPublicImport ? "Public Import" : "Selected"}
            </span>
          </div>

          <div style={styles.repoDetails}>
            <p>
              <strong>Name:</strong> {selectedRepository.name}
            </p>
            <p>
              <strong>Path:</strong> {selectedRepository.path_with_namespace}
            </p>
            <p>
              <strong>Visibility:</strong> {selectedRepository.visibility}
            </p>
            <p>
              <strong>Last Activity:</strong>{" "}
              {selectedRepository.last_activity_at}
            </p>

            {selectedRepository.web_url && (
              <p>
                <strong>Repository Link:</strong>{" "}
                <a
                  href={selectedRepository.web_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.inlineLink}
                >
                  Open Repository
                </a>
              </p>
            )}
          </div>
        </div>
      ) : (
        <div style={styles.warningCard}>
          <p style={styles.warningText}>
            No repository selected yet. Please go to the Git Connection or
            Repositories page and choose one.
          </p>
        </div>
      )}

      <div style={styles.actionSection}>
        <button
          onClick={handleFetchCommits}
          style={{
            ...styles.button,
            opacity: selectedRepository ? 1 : 0.6,
            cursor: selectedRepository ? "pointer" : "not-allowed",
          }}
          disabled={!selectedRepository}
        >
          {selectedRepository
            ? selectedRepository.isPublicImport
              ? `Show Imported Commits for ${selectedRepository.name}`
              : `Load Commits for ${selectedRepository.name}`
            : "Select Repository First"}
        </button>
      </div>

      {message && (
        <p style={{ ...styles.message, color: isSuccess ? "green" : "red" }}>
          {message}
        </p>
      )}

      {commits.length > 0 && (
        <>
          <div style={styles.summaryRow}>
            <span style={styles.summaryPill}>All: {commits.length}</span>
            <span style={styles.summaryPill}>Good: {goodCount}</span>
            <span style={styles.summaryPillWarning}>
              Warning: {warningCount}
            </span>
            <span style={styles.summaryPillPoor}>Poor: {poorCount}</span>
            <span style={styles.summaryPill}>
              Showing: {filteredCommits.length}
            </span>
          </div>

          <div style={styles.filterPanel}>
            <div style={styles.filterHeader}>
              <h3 style={styles.filterTitle}>Advanced Filters</h3>
              <button onClick={clearFilters} style={styles.clearButton}>
                Clear Filters
              </button>
            </div>

            <div style={styles.filterContainer}>
              <div style={styles.filterBox}>
                <label style={styles.label}>Search Keyword</label>
                <input
                  type="text"
                  placeholder="e.g. login, update, dashboard"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={styles.searchInput}
                />
              </div>

              <div style={styles.filterBox}>
                <label style={styles.label}>Author / Email</label>
                <input
                  type="text"
                  placeholder="e.g. John or john@email.com"
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                  style={styles.searchInput}
                />
              </div>

              <div style={styles.filterBox}>
                <label style={styles.label}>From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  style={styles.dateInput}
                />
              </div>

              <div style={styles.filterBox}>
                <label style={styles.label}>To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  style={styles.dateInput}
                />
              </div>

              <div style={styles.filterBox}>
                <label style={styles.label}>Quality Flag</label>
                <select
                  value={qualityFilter}
                  onChange={(e) => setQualityFilter(e.target.value)}
                  style={styles.dropdown}
                >
                  <option value="all">All</option>
                  <option value="good">Good</option>
                  <option value="poor">Poor / Warning</option>
                </select>
              </div>
            </div>
          </div>

          <div style={styles.commitSection}>
            <h3 style={styles.commitHeading}>
              Commit History ({filteredCommits.length})
            </h3>

            {filteredCommits.length > 0 ? (
              <div style={styles.commitList}>
                {filteredCommits.map((commit) => {
                  const evaluated = evaluateQualityFallback(commit);

                  return (
                    <div
                      key={
                        commit.gitlab_commit_id ||
                        commit.id ||
                        commit.short_id ||
                        `${commit.author_email}-${commit.created_at}`
                      }
                      style={styles.commitCard}
                    >
                      <div style={styles.commitHeader}>
                        <h4 style={styles.commitTitle}>
                          {shortenText(commit.title || "Untitled Commit", 90)}
                        </h4>

                        <span
                          style={{
                            ...styles.qualityBadge,
                            ...getQualityBadgeStyle(evaluated.flag),
                          }}
                        >
                          {getQualityLabel(evaluated.flag)}
                        </span>
                      </div>

                      <p>
                        <strong>Author:</strong> {commit.author_name || "-"}
                      </p>
                      <p>
                        <strong>Email:</strong> {commit.author_email || "-"}
                      </p>
                      <p>
                        <strong>Created:</strong> {commit.created_at || "-"}
                      </p>
                      <p>
                        <strong>Short SHA:</strong> {commit.short_id || "-"}
                      </p>
                      <p>
                        <strong>Branches:</strong> {commit.branch_names || "-"}
                      </p>
                      <p style={styles.messageText}>
                        <strong>Message:</strong>{" "}
                        {shortenText(commit.message || commit.title || "-", 180)}
                      </p>
                      <p>
                        <strong>Quality Reason:</strong>{" "}
                        {evaluated.reason || "-"}
                      </p>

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
                  );
                })}
              </div>
            ) : (
              <p style={styles.emptyText}>
                No commits match the selected filters.
              </p>
            )}
          </div>
        </>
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
  repoCard: {
    background: "#ffffff",
    border: "1px solid #dbeafe",
    borderRadius: "14px",
    padding: "22px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    marginBottom: "24px",
    maxWidth: "950px",
  },
  repoHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  repoTitle: {
    margin: 0,
    color: "#111827",
  },
  selectedBadge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
  },
  repoDetails: {
    color: "#374151",
    lineHeight: "1.8",
  },
  inlineLink: {
    color: "#2563eb",
    fontWeight: "600",
    textDecoration: "none",
  },
  warningCard: {
    background: "#fff7ed",
    border: "1px solid #fdba74",
    borderRadius: "12px",
    padding: "18px",
    marginBottom: "24px",
    maxWidth: "950px",
  },
  warningText: {
    margin: 0,
    color: "#9a3412",
    fontWeight: "500",
  },
  actionSection: {
    marginBottom: "20px",
  },
  button: {
    padding: "14px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: "600",
    fontSize: "15px",
  },
  message: {
    marginBottom: "20px",
    fontSize: "14px",
  },
  summaryRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  summaryPill: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
  },
  summaryPillWarning: {
    background: "#fef3c7",
    color: "#b45309",
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
  },
  summaryPillPoor: {
    background: "#fee2e2",
    color: "#dc2626",
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
  },
  filterPanel: {
    background: "#ffffff",
    border: "1px solid #dbeafe",
    borderRadius: "14px",
    padding: "18px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
    marginBottom: "22px",
  },
  filterHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    gap: "12px",
  },
  filterTitle: {
    margin: 0,
    color: "#111827",
  },
  clearButton: {
    padding: "9px 13px",
    borderRadius: "8px",
    border: "none",
    background: "#0f172a",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  filterContainer: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  filterBox: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "13px",
    marginBottom: "5px",
    color: "#374151",
    fontWeight: "600",
  },
  searchInput: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    width: "250px",
    background: "#fff",
  },
  dateInput: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#fff",
    minWidth: "155px",
  },
  dropdown: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#fff",
    minWidth: "170px",
  },
  commitSection: {
    marginTop: "24px",
  },
  commitHeading: {
    marginBottom: "16px",
    color: "#111827",
  },
  commitList: {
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
  commitHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    alignItems: "center",
    marginBottom: "10px",
  },
  commitTitle: {
    margin: 0,
    color: "#111827",
  },
  messageText: {
    lineHeight: "1.6",
    color: "#374151",
  },
  qualityBadge: {
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: "700",
    textTransform: "capitalize",
    whiteSpace: "nowrap",
  },
  goodBadge: {
    background: "#dcfce7",
    color: "#15803d",
  },
  warningBadge: {
    background: "#fef3c7",
    color: "#b45309",
  },
  poorBadge: {
    background: "#fee2e2",
    color: "#dc2626",
  },
  neutralBadge: {
    background: "#e5e7eb",
    color: "#374151",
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

export default CommitsPage;