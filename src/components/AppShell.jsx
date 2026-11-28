import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
  Divider,
  Menu,
  MenuItem,
} from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import { useAuth } from "../context/AuthContext";

const drawerWidth = 252;
const navItems = [
  { label: "Dashboard", path: "/", icon: <DashboardRoundedIcon /> },
  { label: "Leads", path: "/leads", icon: <PeopleAltRoundedIcon /> },
  { label: "Companies", path: "/companies", icon: <BusinessRoundedIcon /> },
  { label: "Tasks", path: "/tasks", icon: <AssignmentRoundedIcon /> },
];

const pageTitles = {
  "/": ["Dashboard", "A clear overview of your CRM activity."],
  "/leads": ["Leads", "Manage your pipeline and customer relationships."],
  "/companies": ["Companies", "Keep company records organized."],
  "/tasks": ["Tasks", "Stay on top of follow-ups and next steps."],
};

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const title = pageTitles[location.pathname]?.[0] || "Mini CRM";
  const subtitle = pageTitles[location.pathname]?.[1] || "";
  const drawerContent = (
    <Box className="sidebar-inner">
      <Box className="brand">
        <Box className="brand-mark">
          <PeopleAltRoundedIcon />
        </Box>
        <Box>
          <Typography className="brand-title">
            mini<span>crm</span>
          </Typography>
          <Typography className="brand-caption">SALES WORKSPACE</Typography>
        </Box>
      </Box>
      <Box className="nav-label">WORKSPACE</Box>
      <List disablePadding className="nav-list">
        {navItems.map((item) => {
          const active =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.path}
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>
      <Box className="sidebar-spacer" />
      <Box className="help-card">
        <Box className="help-icon">✦</Box>
        <Typography variant="subtitle2">Keep your pipeline moving</Typography>
        <Typography variant="caption">
          Small follow-ups make big progress.
        </Typography>
      </Box>
      <Divider />
      <Box className="sidebar-footer">
        <Avatar className="user-avatar">
          {user?.name?.slice(0, 1)?.toUpperCase() || "U"}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" noWrap fontWeight={700}>
            {user?.name || "User"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.role === "admin" ? "Administrator" : "Team member"}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box className="app-shell">
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>
      <Box className="main-column">
        <AppBar position="sticky" elevation={0} className="topbar">
          <Toolbar className="topbar-content">
            <IconButton
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <MenuRoundedIcon />
            </IconButton>
            <Box className="topbar-heading">
              <Typography variant="h2">{title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Notifications">
              <IconButton className="icon-button">
                <NotificationsNoneRoundedIcon />
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={(e) => setProfileAnchor(e.currentTarget)}
              className="profile-button"
            >
              <Avatar className="user-avatar">
                {user?.name?.slice(0, 1)?.toUpperCase() || "U"}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={profileAnchor}
              open={Boolean(profileAnchor)}
              onClose={() => setProfileAnchor(null)}
            >
              <MenuItem
                onClick={() => {
                  setProfileAnchor(null);
                  logout();
                  navigate("/login", { replace: true });
                }}
              >
                <LogoutRoundedIcon fontSize="small" sx={{ mr: 1 }} />
                Sign out
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
        <Box component="main" className="page-content">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
