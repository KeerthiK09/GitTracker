import { useEffect, useState } from "react";

function QualitySettingsPage() {
  const defaultRules = {
    banned_words: ["wip", "fix", "test", "update", "changes", "misc"],
    min_length: 5,
  };

  const [bannedWords, setBannedWords] = useState(
    defaultRules.banned_words.join(", ")
  );
  const [minLength, setMinLength] = useState(defaultRules.min_length);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedRules = JSON.parse(localStorage.getItem("qualityRules"));

    if (savedRules) {
      setBannedWords((savedRules.banned_words || defaultRules.banned_words).join(", "));
      setMinLength(savedRules.min_length || defaultRules.min_length);
    }
  }, []);

  const handleSave = () => {
    const rules = {
      banned_words: bannedWords
        .split(",")
        .map((word) => word.trim().toLowerCase())
        .filter((word) => word),
      min_length: Number(minLength) || 5,
    };

    localStorage.setItem("qualityRules", JSON.stringify(rules));

    setMessage(
      "Quality rules saved successfully. Re-fetch or re-import commits to apply the updated rules."
    );
  };

  const handleReset = () => {
    localStorage.setItem("qualityRules", JSON.stringify(defaultRules));
    setBannedWords(defaultRules.banned_words.join(", "));
    setMinLength(defaultRules.min_length);
    setMessage("Quality rules reset to default values.");
  };

  return (
    <div>
      <h1 style={styles.heading}>Quality Settings</h1>
      <p style={styles.subtext}>
        Configure commit quality rules used for GitLab, GitHub, and public repository imports.
      </p>

      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Commit Quality Rules</h3>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>Banned Commit Words</label>
          <input
            type="text"
            value={bannedWords}
            onChange={(e) => setBannedWords(e.target.value)}
            placeholder="e.g. wip, fix, test, update"
            style={styles.input}
          />
          <p style={styles.helperText}>
            Commits using these vague words are marked as poor quality.
          </p>
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>Minimum Commit Message Length</label>
          <input
            type="number"
            min="1"
            value={minLength}
            onChange={(e) => setMinLength(e.target.value)}
            style={styles.input}
          />
          <p style={styles.helperText}>
            Messages shorter than this value are marked as poor quality.
          </p>
        </div>

        <div style={styles.buttonRow}>
          <button onClick={handleSave} style={styles.button}>
            Save Rules
          </button>

          <button onClick={handleReset} style={styles.resetButton}>
            Reset Defaults
          </button>
        </div>

        {message && <p style={styles.successMessage}>{message}</p>}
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
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    maxWidth: "750px",
    marginBottom: "24px",
  },
  sectionTitle: { marginTop: 0, marginBottom: "20px", color: "#111827" },
  fieldGroup: { marginBottom: "20px" },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "600",
    color: "#374151",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
  },
  helperText: {
    marginTop: "8px",
    color: "#6b7280",
    fontSize: "14px",
  },
  buttonRow: {
    display: "flex",
    gap: "12px",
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
  resetButton: {
    padding: "12px 18px",
    background: "#0f172a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  successMessage: {
    marginTop: "16px",
    color: "green",
    fontWeight: "500",
  },
  infoCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    maxWidth: "750px",
  },
  infoTitle: { marginTop: 0, color: "#111827" },
  infoText: { color: "#374151", lineHeight: "1.7" },
};

export default QualitySettingsPage;