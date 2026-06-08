import logo from "../assets/gittracker-logo.png";

function DashboardLayout({ children, activePage, setActivePage, onLogout }) {
  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.logoBox}>
            <img src={logo} alt="GitTracker Logo" style={styles.logoImage} />
            <h2 style={styles.logoText}>GitTracker</h2>
          </div>

          <nav>
            <div style={styles.sectionLabel}>Overview</div>
            <MenuItem
              label="Dashboard"
              page="dashboard"
              activePage={activePage}
              setActivePage={setActivePage}
            />

            <div style={styles.sectionLabel}>Repository Management</div>
            <MenuItem
              label="Git Connection"
              page="git-connection"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Repositories"
              page="repositories"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Groups"
              page="groups"
              activePage={activePage}
              setActivePage={setActivePage}
            />

            <div style={styles.sectionLabel}>Contribution Analysis</div>
            <MenuItem
              label="Commits"
              page="commits"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Contributions"
              page="contributions"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Analytics"
              page="analytics"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Student History"
              page="student-history"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Alias Resolution"
              page="alias-resolution"
              activePage={activePage}
              setActivePage={setActivePage}
            />

            <div style={styles.sectionLabel}>Administration</div>
            <MenuItem
              label="Students"
              page="students"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Quality Settings"
              page="quality-settings"
              activePage={activePage}
              setActivePage={setActivePage}
            />
            <MenuItem
              label="Email Notifications"
              page="notifications"
              activePage={activePage}
              setActivePage={setActivePage}
            />
          </nav>
        </div>

        <button onClick={onLogout} style={styles.logoutButton}>
          Logout
        </button>
      </aside>

      <main style={styles.main}>{children}</main>
    </div>
  );
}

function MenuItem({ label, page, activePage, setActivePage }) {
  const isActive = activePage === page;

  return (
    <button
      onClick={() => setActivePage(page)}
      style={{
        ...styles.menuItem,
        ...(isActive ? styles.activeMenuItem : {}),
      }}
    >
      {label}
    </button>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    background: "#eef5ff",
  },
  sidebar: {
    width: "270px",
    background: "#0f172a",
    color: "#fff",
    padding: "22px 16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    height: "100vh",
    overflowY: "auto",
  },
  logoBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "28px",
    padding: "6px 8px",
  },
  logoImage: {
    width: "46px",
    height: "46px",
    borderRadius: "12px",
    background: "#fff",
    objectFit: "contain",
    padding: "4px",
  },
  logoText: {
    margin: 0,
    fontSize: "26px",
    fontWeight: "800",
  },
  sectionLabel: {
    marginTop: "22px",
    marginBottom: "8px",
    paddingLeft: "10px",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  menuItem: {
    width: "100%",
    textAlign: "left",
    padding: "12px 14px",
    marginBottom: "6px",
    borderRadius: "12px",
    background: "transparent",
    border: "none",
    color: "#e5e7eb",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },
  activeMenuItem: {
    background: "#2563eb",
    color: "#fff",
    boxShadow: "0 8px 20px rgba(37, 99, 235, 0.35)",
  },
  logoutButton: {
    marginTop: "24px",
    padding: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "700",
  },
  main: {
    flex: 1,
    padding: "40px",
    overflowX: "hidden",
  },
};

export default DashboardLayout;