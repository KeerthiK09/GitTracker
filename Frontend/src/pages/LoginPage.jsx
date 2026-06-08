import { useState } from "react";
import { loginAdmin } from "../services/authService";
import logo from "../assets/gittracker-logo.png";

function LoginPage({ goToRegister, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || !password.trim()) {
      setMessage("Email and password are required");
      return;
    }

    try {
      const res = await loginAdmin(email, password);

      const loggedInUser = {
        id: res.user?.id,
        email: res.user?.email || email,
        role: res.user?.role || "admin",
      };

      if (!loggedInUser.id) {
        setMessage("Login succeeded, but user ID was not returned. Please check backend login response.");
        return;
      }

      onLoginSuccess(loggedInUser);
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.brandPanel}>
        <img src={logo} alt="GitTracker Logo" style={styles.logo} />

        <h1 style={styles.brandTitle}>GitTracker</h1>

        <p style={styles.brandSubtitle}>
          Academic Git Contribution Analytics Platform
        </p>

        <div style={styles.featureList}>
          <p>✓ Repository contribution tracking</p>
          <p>✓ Commit quality detection</p>
          <p>✓ Student and contributor analytics</p>
          <p>✓ Alias resolution and reporting</p>
        </div>

        <p style={styles.versionText}>
          GitTracker v1.0
          <br />
          University of Leicester MSc Project
        </p>
      </div>

      <div style={styles.formPanel}>
        <div style={styles.card}>
          <h2 style={styles.formTitle}>Admin Login</h2>

          <p style={styles.formSubtitle}>
            Sign in to manage repositories, commits, students and analytics.
          </p>

          <form onSubmit={handleLogin} style={styles.form}>
            <label style={styles.label}>Email</label>

            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />

            <label style={styles.label}>Password</label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />

            <button type="submit" style={styles.button}>
              Login
            </button>
          </form>

          {message && <p style={styles.error}>{message}</p>}

          <p style={styles.switchText}>
            New admin?{" "}
            <button onClick={goToRegister} style={styles.linkButton}>
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    background: "#eef5ff",
  },
  brandPanel: {
    background: "#0f172a",
    color: "#fff",
    padding: "70px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  logo: {
    width: "110px",
    height: "110px",
    objectFit: "contain",
    background: "#fff",
    borderRadius: "24px",
    padding: "10px",
    marginBottom: "24px",
  },
  brandTitle: {
    fontSize: "48px",
    margin: 0,
    fontWeight: "900",
  },
  brandSubtitle: {
    fontSize: "20px",
    color: "#cbd5e1",
    marginTop: "12px",
    marginBottom: "34px",
  },
  featureList: {
    lineHeight: "2",
    color: "#e5e7eb",
    fontSize: "16px",
  },
  versionText: {
    marginTop: "45px",
    color: "#94a3b8",
    fontSize: "14px",
    lineHeight: "1.6",
  },
  formPanel: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    background: "#fff",
    padding: "36px",
    borderRadius: "18px",
    boxShadow: "0 10px 30px rgba(15,23,42,0.12)",
  },
  formTitle: {
    margin: 0,
    color: "#0f172a",
    fontSize: "30px",
    fontWeight: "800",
  },
  formSubtitle: {
    color: "#64748b",
    marginBottom: "26px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  label: {
    fontWeight: "700",
    color: "#334155",
  },
  input: {
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
    marginBottom: "10px",
  },
  button: {
    marginTop: "8px",
    padding: "13px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "800",
    fontSize: "15px",
  },
  error: {
    color: "#dc2626",
    marginTop: "16px",
  },
  switchText: {
    marginTop: "22px",
    color: "#475569",
  },
  linkButton: {
    background: "none",
    border: "none",
    color: "#2563eb",
    fontWeight: "800",
    cursor: "pointer",
    padding: 0,
  },
};

export default LoginPage;