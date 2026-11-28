import { useEffect, useState } from "react";
import { Alert, Box, Grid, Paper, Typography } from "@mui/material";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import { api, getData, errorMessage } from "../api/client";
import LoadingState from "../components/LoadingState";

const metrics = [
  {
    key: "totalLeads",
    label: "Total leads",
    icon: <Groups2RoundedIcon />,
    color: "metric-purple",
    hint: "All active leads",
  },
  {
    key: "qualifiedLeads",
    label: "Qualified leads",
    icon: <TrendingUpRoundedIcon />,
    color: "metric-green",
    hint: "Ready to progress",
  },
  {
    key: "tasksDueToday",
    label: "Tasks due today",
    icon: <CalendarTodayRoundedIcon />,
    color: "metric-orange",
    hint: "Needs attention today",
  },
  {
    key: "completedTasks",
    label: "Completed tasks",
    icon: <CheckCircleOutlineRoundedIcon />,
    color: "metric-blue",
    hint: "Tasks finished",
  },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => setStats(getData(res)))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <LoadingState label="Loading dashboard metrics..." />;
  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box className="welcome-banner">
        <Box>
          <Typography className="banner-eyebrow">OVERVIEW</Typography>
          <Typography variant="h2" className="banner-title">
            Good work starts with clarity.
          </Typography>
          <Typography className="banner-text">
            Here's what is happening across your workspace today.
          </Typography>
        </Box>
        <Box className="banner-symbol">✧</Box>
      </Box>
      <Grid container spacing={2.2} sx={{ mt: 0.2 }}>
        {metrics.map((item) => (
          <Grid item xs={12} sm={6} lg={3} key={item.key}>
            <Paper className="metric-card" elevation={0}>
              <Box className={`metric-icon ${item.color}`}>{item.icon}</Box>
              <Typography className="metric-label">{item.label}</Typography>
              <Typography className="metric-number">
                {stats?.[item.key] ?? "—"}
              </Typography>
              <Typography className="metric-hint">{item.hint}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Box className="section-heading" sx={{ mt: 4 }}>
        <Typography variant="h2">Workspace snapshot</Typography>
        <Typography variant="body2" color="text.secondary">
          Key areas to keep your momentum
        </Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper className="snapshot-card" elevation={0}>
            <Box className="snapshot-icon purple">◎</Box>
            <Typography variant="h3">Lead pipeline</Typography>
            <Typography variant="body2" color="text.secondary">
              Capture details, keep ownership clear, and move each opportunity
              to the next stage.
            </Typography>
            <Box className="snapshot-tag">LEADS</Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper className="snapshot-card" elevation={0}>
            <Box className="snapshot-icon green">▦</Box>
            <Typography variant="h3">Company records</Typography>
            <Typography variant="body2" color="text.secondary">
              Keep company profiles and connected contacts in one organized
              place.
            </Typography>
            <Box className="snapshot-tag">COMPANIES</Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper className="snapshot-card" elevation={0}>
            <Box className="snapshot-icon orange">✓</Box>
            <Typography variant="h3">Follow-up tasks</Typography>
            <Typography variant="body2" color="text.secondary">
              Stay accountable with assigned work and clear due dates.
            </Typography>
            <Box className="snapshot-tag">TASKS</Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
