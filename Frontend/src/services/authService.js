import api from "./apiService";

// --------------------
// Helper
// --------------------

const getUserId = () => {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) {
    return null;
  }

  try {
    const user = JSON.parse(savedUser);
    return user?.id || null;
  } catch {
    return null;
  }
};

const requireUserId = () => {
  const userId = getUserId();

  if (!userId) {
    throw new Error("user_id is missing. Please login again.");
  }

  return userId;
};

// --------------------
// Authentication
// --------------------

export const registerAdmin = async (email, password) => {
  const response = await api.post("/auth/register", {
    email,
    password,
  });

  return response.data;
};

export const loginAdmin = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  return response.data;
};

export const logoutReset = async () => {
  const userId = requireUserId();

  const response = await api.post("/auth/logout-reset", {
    user_id: userId,
  });

  return response.data;
};

// --------------------
// GitLab
// --------------------

export const connectGitlab = async (token) => {
  const response = await api.post("/gitlab/connect", {
    token,
  });

  return response.data;
};

export const fetchGitlabProjects = async (token) => {
  const userId = requireUserId();

  const response = await api.post("/gitlab/projects", {
    token,
    user_id: userId,
  });

  return response.data;
};

export const fetchProjectCommits = async (
  token,
  projectId,
  qualitySettings = {}
) => {
  const userId = requireUserId();

  const response = await api.post("/gitlab/commits", {
    token,
    project_id: projectId,
    quality_settings: qualitySettings,
    user_id: userId,
  });

  return response.data;
};

// --------------------
// GitHub
// --------------------

export const connectGithub = async (token) => {
  const response = await api.post("/github/connect", {
    token,
  });

  return response.data;
};

export const fetchGithubRepositories = async (token) => {
  const userId = requireUserId();

  const response = await api.post("/github/repositories", {
    token,
    user_id: userId,
  });

  return response.data;
};

// --------------------
// Public Repository Import
// --------------------

export const importPublicRepository = async (repoUrl) => {
  const userId = requireUserId();

  const response = await api.post("/public-repo/import", {
    repo_url: repoUrl,
    user_id: userId,
  });

  return response.data;
};

// --------------------
// Dashboard / Repository
// --------------------

export const fetchDashboardStats = async () => {
  const userId = requireUserId();

  const response = await api.get(`/repo/dashboard-stats?user_id=${userId}`);

  return response.data;
};

export const fetchTrackedRepositories = async () => {
  const userId = requireUserId();

  const response = await api.get(`/repo/tracked?user_id=${userId}`);

  return response.data;
};

export const removeTrackedRepository = async (gitlabProjectId) => {
  const userId = requireUserId();

  const response = await api.post("/repo/remove", {
    gitlab_project_id: gitlabProjectId,
    user_id: userId,
  });

  return response.data;
};

// --------------------
// Students
// --------------------

export const addStudent = async (studentData) => {
  const userId = requireUserId();

  const response = await api.post("/students/add", {
    ...studentData,
    user_id: userId,
  });

  return response.data;
};

export const fetchStudents = async () => {
  const userId = requireUserId();

  const response = await api.get(`/students/all?user_id=${userId}`);

  return response.data;
};

// --------------------
// Groups
// --------------------

export const addGroup = async (groupData) => {
  const userId = requireUserId();

  const response = await api.post("/groups/add", {
    ...groupData,
    user_id: userId,
  });

  return response.data;
};

export const fetchGroups = async () => {
  const userId = requireUserId();

  const response = await api.get(`/groups/all?user_id=${userId}`);

  return response.data;
};

export const fetchGroupContributions = async () => {
  const userId = requireUserId();

  const response = await api.get(`/groups/contributions?user_id=${userId}`);

  return response.data;
};

// --------------------
// Mapping / Contributions
// --------------------

export const mapCommitsToStudents = async () => {
  const userId = requireUserId();

  const response = await api.post("/mapping/map-commits", {
    user_id: userId,
  });

  return response.data;
};

export const fetchStudentContributionSummary = async () => {
  const userId = requireUserId();

  const response = await api.get(`/mapping/student-summary?user_id=${userId}`);

  return response.data;
};

export const fetchUnmatchedCommitters = async () => {
  const userId = requireUserId();

  const response = await api.get(`/mapping/unmatched?user_id=${userId}`);

  return response.data;
};

export const manuallyAssignCommitter = async (payload) => {
  const userId = requireUserId();

  const response = await api.post("/mapping/manual-assign", {
    ...payload,
    user_id: userId,
  });

  return response.data;
};

// --------------------
// Student History
// --------------------

export const fetchStudentsForHistory = async () => {
  const userId = requireUserId();

  const response = await api.get(`/history/students?user_id=${userId}`);

  return response.data;
};

export const fetchStudentCommitHistory = async (studentId) => {
  const userId = requireUserId();

  const response = await api.get(
    `/history/student-commits?student_id=${studentId}&user_id=${userId}`
  );

  return response.data;
};

// --------------------
// Analytics
// --------------------

export const fetchStudentCommitChartData = async () => {
  const userId = requireUserId();

  const response = await api.get(`/analytics/student-commits?user_id=${userId}`);

  return response.data;
};

export const fetchCommitTimelineData = async () => {
  const userId = requireUserId();

  const response = await api.get(`/analytics/commit-timeline?user_id=${userId}`);

  return response.data;
};

// --------------------
// Notifications
// --------------------

export const sendNotificationEmail = async (emailData) => {
  const response = await api.post("/notifications/send", emailData);

  return response.data;
};

export const syncContributorsFromCommits = async () => {
  const userId = requireUserId();

  const response = await api.post("/contributors/sync", {
    user_id: userId,
  });

  return response.data;
};

export const fetchGroupSummary = async () => {
  const userId = requireUserId();

  const response = await api.get(`/group-summary/summary?user_id=${userId}`);

  return response.data;
};