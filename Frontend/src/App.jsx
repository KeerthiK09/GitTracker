import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardLayout from "./components/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import GitConnectionPage from "./pages/GitConnectionPage";
import RepositoriesPage from "./pages/RepositoriesPage";
import CommitsPage from "./pages/CommitsPage";
import StudentsPage from "./pages/StudentsPage";
import GroupsPage from "./pages/GroupsPage";
import ContributionsPage from "./pages/ContributionsPage";
import StudentHistoryPage from "./pages/StudentHistoryPage";
import AliasResolutionPage from "./pages/AliasResolutionPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import NotificationsPage from "./pages/NotificationsPage";
import QualitySettingsPage from "./pages/QualitySettingsPage";
import { logoutReset } from "./services/authService";

function App() {
  const [currentPage, setCurrentPage] = useState("login");
  const [activePage, setActivePage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [gitlabToken, setGitlabToken] = useState("");
  const [gitlabUser, setGitlabUser] = useState(null);
  const [selectedRepository, setSelectedRepository] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("gitlabToken");
    const savedGitlabUser = localStorage.getItem("gitlabUser");
    const savedRepository = localStorage.getItem("selectedRepository");

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setCurrentPage("app");
      setActivePage("dashboard");
    }

    if (savedToken) {
      setGitlabToken(savedToken);
    }

    if (savedGitlabUser) {
      setGitlabUser(JSON.parse(savedGitlabUser));
    }

    if (savedRepository) {
      setSelectedRepository(JSON.parse(savedRepository));
    }
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    localStorage.setItem("user", JSON.stringify(loggedInUser));

    // Clear old session repository/token state when a different admin logs in
    localStorage.removeItem("gitlabToken");
    localStorage.removeItem("gitlabUser");
    localStorage.removeItem("selectedRepository");

    setGitlabToken("");
    setGitlabUser(null);
    setSelectedRepository(null);

    setCurrentPage("app");
    setActivePage("dashboard");
  };

  const handleLogout = async () => {
    try {
      await logoutReset();
    } catch (err) {
      console.error("Logout reset failed:", err);
    }

    localStorage.clear();

    setUser(null);
    setGitlabToken("");
    setGitlabUser(null);
    setSelectedRepository(null);

    setCurrentPage("login");
    setActivePage("dashboard");
  };

  const handleGitlabConnected = (token, userInfo) => {
    setGitlabToken(token);
    setGitlabUser(userInfo);

    localStorage.setItem("gitlabToken", token);
    localStorage.setItem("gitlabUser", JSON.stringify(userInfo));
  };

  const handleSelectRepository = (repo) => {
    setSelectedRepository(repo);
    localStorage.setItem("selectedRepository", JSON.stringify(repo));
    setActivePage("commits");
  };

  if (currentPage === "register") {
    return <RegisterPage goToLogin={() => setCurrentPage("login")} />;
  }

  if (currentPage === "app") {
    return (
      <DashboardLayout
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
      >
        {activePage === "dashboard" && (
          <DashboardHome
            user={user}
            gitlabUser={gitlabUser}
            selectedRepository={selectedRepository}
          />
        )}

        {activePage === "git-connection" && (
          <GitConnectionPage
            user={user}
            onGitlabConnected={handleGitlabConnected}
            onSelectRepository={handleSelectRepository}
          />
        )}

        {activePage === "repositories" && (
          <RepositoriesPage
            user={user}
            gitlabToken={gitlabToken}
            gitlabUser={gitlabUser}
            onSelectRepository={handleSelectRepository}
          />
        )}

        {activePage === "commits" && (
          <CommitsPage
            user={user}
            gitlabToken={gitlabToken}
            selectedRepository={selectedRepository}
          />
        )}

        {activePage === "contributions" && <ContributionsPage user={user} />}

        {activePage === "analytics" && <AnalyticsPage user={user} />}

        {activePage === "student-history" && <StudentHistoryPage user={user} />}

        {activePage === "alias-resolution" && (
          <AliasResolutionPage user={user} />
        )}

        {activePage === "students" && <StudentsPage user={user} />}

        {activePage === "groups" && <GroupsPage user={user} />}

        {activePage === "quality-settings" && <QualitySettingsPage />}

        {activePage === "notifications" && <NotificationsPage />}
      </DashboardLayout>
    );
  }

  return (
    <LoginPage
      goToRegister={() => setCurrentPage("register")}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}

export default App;