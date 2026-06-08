import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { registerAdmin } from "../services/authService";
import logo from "../assets/gittracker-logo.png";

function RegisterPage({ goToLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const passwordValid =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const passwordsMatch = password && password === confirmPassword;

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!emailValid) {
      setMessage("Please enter a valid email address format.");
      setIsSuccess(false);
      return;
    }

    if (!passwordValid) {
      setMessage("Password does not meet the required rules.");
      setIsSuccess(false);
      return;
    }

    if (!passwordsMatch) {
      setMessage("Passwords do not match.");
      setIsSuccess(false);
      return;
    }

    try {
      const res = await registerAdmin(email, password);
      setMessage(res.message || "Admin account created successfully.");
      setIsSuccess(true);
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
      setIsSuccess(false);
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
          <p>✓ Monitor GitLab and GitHub repositories</p>
          <p>✓ Analyse student contribution patterns</p>
          <p>✓ Detect low-quality commits</p>
          <p>✓ Support academic project evaluation</p>
        </div>

        <p style={styles.versionText}>
          GitTracker v1.0
          <br />
          University of Leicester MSc Project
        </p>
      </div>

      <div style={styles.formPanel}>
        <div style={styles.card}>
          <h2 style={styles.formTitle}>Create Admin Account</h2>
          <p style={styles.formSubtitle}>
            Register an admin account to start managing repositories and
            contribution analytics.
          </p>

          <form onSubmit={handleRegister} style={styles.form}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                ...styles.input,
                borderColor:
                  email.length === 0 ? "#cbd5e1" : emailValid ? "#22c55e" : "#dc2626",
              }}
            />

            {email.length > 0 && (
              <div
                style={{
                  ...styles.validationBox,
                  background: emailValid ? "#dcfce7" : "#fee2e2",
                  borderColor: emailValid ? "#22c55e" : "#fecaca",
                  color: emailValid ? "#15803d" : "#dc2626",
                }}
              >
                {emailValid
                  ? "✓ Valid email format"
                  : "✕ Please enter a valid email format"}
              </div>
            )}

            <label style={styles.label}>Password</label>
            <div style={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.passwordInput}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <Eye size={20} color="#111827" />
                ) : (
                  <EyeOff size={20} color="#111827" />
                )}
              </button>
            </div>

            <div
              style={{
                ...styles.validationBox,
                borderColor: passwordValid ? "#22c55e" : "#bfdbfe",
                background: passwordValid ? "#dcfce7" : "#eff6ff",
                color: passwordValid ? "#15803d" : "#475569",
              }}
            >
              {passwordValid ? "✓" : "○"} Password must include at least 8
              characters, uppercase, lowercase, number and special character.
            </div>

            <label style={styles.label}>Retype Password</label>
            <div style={styles.passwordWrapper}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Retype password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.passwordInput}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
                aria-label={
                  showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <Eye size={20} color="#111827" />
                ) : (
                  <EyeOff size={20} color="#111827" />
                )}
              </button>
            </div>

            {confirmPassword.length > 0 && (
              <div
                style={{
                  ...styles.validationBox,
                  borderColor: passwordsMatch ? "#22c55e" : "#fecaca",
                  background: passwordsMatch ? "#dcfce7" : "#fee2e2",
                  color: passwordsMatch ? "#15803d" : "#dc2626",
                }}
              >
                {passwordsMatch ? "✓ Passwords match" : "✕ Passwords do not match"}
              </div>
            )}

            <button type="submit" style={styles.button}>
              Create Account
            </button>
          </form>

          {message && (
            <p
              style={{
                ...styles.message,
                color: isSuccess ? "green" : "#dc2626",
              }}
            >
              {message}
            </p>
          )}

          <p style={styles.switchText}>
            Already registered?{" "}
            <button onClick={goToLogin} style={styles.linkButton}>
              Back to login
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
    maxWidth: "470px",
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
    marginBottom: "8px",
    outline: "none",
  },
  passwordWrapper: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    background: "#f8fafc",
    marginBottom: "8px",
  },
  passwordInput: {
    flex: 1,
    padding: "13px",
    border: "none",
    outline: "none",
    background: "transparent",
  },
  eyeButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    padding: "0 12px",
    display: "flex",
    alignItems: "center",
  },
  validationBox: {
    border: "1px solid #bfdbfe",
    padding: "11px",
    borderRadius: "10px",
    fontSize: "13px",
    lineHeight: "1.5",
    marginBottom: "8px",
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
  message: {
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

export default RegisterPage;