import { useEffect, useState } from "react";
import {
  fetchStudentCommitChartData,
  fetchCommitTimelineData,
} from "../services/authService";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

function AnalyticsPage() {
  const [studentData, setStudentData] = useState([]);
  const [timelineData, setTimelineData] = useState([]);
  const [message, setMessage] = useState("");

  const loadAnalytics = async () => {
    try {
      const studentRes = await fetchStudentCommitChartData();
      const timelineRes = await fetchCommitTimelineData();

      setStudentData(studentRes.students || []);
      setTimelineData(timelineRes.timeline || []);
      setMessage("");
    } catch (err) {
      console.error("Failed to load analytics:", err);
      setMessage("Failed to load analytics data");
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  return (
    <div>
      <h1 style={styles.heading}>Analytics</h1>
      <p style={styles.subtext}>
        Visual analysis of Git commit activity across students and repositories.
      </p>

      {message && <p style={styles.errorText}>{message}</p>}

      <div style={styles.chartCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.chartTitle}>Commits per Student</h3>
          <span style={styles.badge}>{studentData.length} students</span>
        </div>

        {studentData.length > 0 ? (
          <div style={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={studentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="full_name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total_commits" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={styles.emptyText}>
            No student contribution data available yet. Add students, import commits,
            and map commits to students first.
          </p>
        )}
      </div>

      <div style={styles.chartCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.chartTitle}>Commits Over Time</h3>
          <span style={styles.badge}>{timelineData.length} days</span>
        </div>

        {timelineData.length > 0 ? (
          <div style={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="commit_date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total_commits" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={styles.emptyText}>
            No commit timeline data available yet. Import or fetch repository commits first.
          </p>
        )}
      </div>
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
  errorText: {
    color: "#dc2626",
    marginBottom: "16px",
  },
  chartCard: {
    background: "#fff",
    padding: "24px",
    borderRadius: "12px",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px",
  },
  chartTitle: {
    margin: 0,
    color: "#111827",
  },
  badge: {
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: "999px",
    fontWeight: "700",
    fontSize: "13px",
  },
  chartWrapper: {
    width: "100%",
    height: "320px",
  },
  emptyText: {
    color: "#6b7280",
    margin: 0,
  },
};

export default AnalyticsPage;