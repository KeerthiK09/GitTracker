import { useState } from "react";
import { sendNotificationEmail } from "../services/authService";

function NotificationsPage() {
  const [form, setForm] = useState({
    to_email: "",
    subject: "GitTracker Activity Warning",
    body:
      "This is a GitTracker notification. Please review repository activity and contribution status.",
  });

  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setMessage("");
    setPreview(null);

    if (!form.to_email.trim() || !form.subject.trim() || !form.body.trim()) {
      setMessage("Recipient email, subject, and message are required.");
      setIsSuccess(false);
      return;
    }

    try {
      const res = await sendNotificationEmail(form);
      setMessage(res.message || "Notification processed successfully.");
      setPreview(res.preview || null);
      setIsSuccess(res.success);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to send notification");
      setIsSuccess(false);
    }
  };

  const fillLowContributionTemplate = () => {
    setForm((prev) => ({
      ...prev,
      subject: "GitTracker Low Contribution Warning",
      body:
        "GitTracker has identified low contribution activity for this repository. Please review your commits and ensure that your work is updated regularly.",
    }));
  };

  const fillInactiveRepoTemplate = () => {
    setForm((prev) => ({
      ...prev,
      subject: "GitTracker Repository Inactivity Warning",
      body:
        "GitTracker has identified that repository activity appears to be low or inactive. Please review the repository and take action if required.",
    }));
  };

  return (
    <div>
      <h1 style={styles.heading}>Email Notifications</h1>
      <p style={styles.subtext}>
        Send manual warning emails for low contribution or inactive repository activity.
      </p>

      <div style={styles.card}>
        <div style={styles.templateRow}>
          <button
            type="button"
            onClick={fillLowContributionTemplate}
            style={styles.templateButton}
          >
            Low Contribution Template
          </button>

          <button
            type="button"
            onClick={fillInactiveRepoTemplate}
            style={styles.templateButton}
          >
            Inactive Repository Template
          </button>
        </div>

        <form onSubmit={handleSend} style={styles.form}>
          <label style={styles.label}>Recipient Email</label>
          <input
            name="to_email"
            type="email"
            value={form.to_email}
            onChange={handleChange}
            placeholder="student@example.com"
            style={styles.input}
          />

          <label style={styles.label}>Subject</label>
          <input
            name="subject"
            value={form.subject}
            onChange={handleChange}
            style={styles.input}
          />

          <label style={styles.label}>Message</label>
          <textarea
            name="body"
            value={form.body}
            onChange={handleChange}
            style={styles.textarea}
          />

          <button type="submit" style={styles.button}>
            Send Notification
          </button>
        </form>

        {message && (
          <p style={{ color: isSuccess ? "green" : "red", marginTop: "16px" }}>
            {message}
          </p>
        )}

        {preview && (
          <div style={styles.previewBox}>
            <h3 style={styles.previewTitle}>Email Preview</h3>
            <p><strong>To:</strong> {preview.to}</p>
            <p><strong>Subject:</strong> {preview.subject}</p>
            <p><strong>Body:</strong></p>
            <p style={styles.previewBody}>{preview.body}</p>
          </div>
        )}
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
    maxWidth: "800px",
    marginBottom: "24px",
  },
  templateRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },
  templateButton: {
    padding: "10px 14px",
    background: "#475569",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  label: {
    fontWeight: "600",
    color: "#374151",
  },
  input: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
  },
  textarea: {
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    background: "#f8fafc",
    minHeight: "150px",
  },
  button: {
    marginTop: "10px",
    padding: "12px 18px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    width: "fit-content",
  },
  previewBox: {
    marginTop: "20px",
    background: "#f8fafc",
    border: "1px solid #dbeafe",
    padding: "18px",
    borderRadius: "12px",
  },
  previewTitle: { marginTop: 0, color: "#111827" },
  previewBody: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    padding: "12px",
    borderRadius: "8px",
    whiteSpace: "pre-wrap",
  },
  infoCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    maxWidth: "800px",
  },
  infoTitle: { marginTop: 0, color: "#111827" },
  infoText: { color: "#374151", lineHeight: "1.7" },
};

export default NotificationsPage;