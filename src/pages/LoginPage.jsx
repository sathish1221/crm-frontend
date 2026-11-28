import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/client";

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
  if (token) {
    navigate("/", { replace: true });
  }
}, [token, navigate]);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        errorMessage(err, "Login failed. Please verify your credentials."),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box className="login-page">
      <Box className="login-visual">
        <Box className="login-brand">
          <Box className="brand-mark">
            <span>✦</span>
          </Box>
          <Typography className="brand-title">
            mini<span>crm</span>
          </Typography>
        </Box>
        <Box className="visual-copy">
          <Typography className="visual-kicker">YOUR WORK, IN SYNC</Typography>
          <Typography className="visual-headline">
            Build better
            <br />
            customer <span>relationships.</span>
          </Typography>
        </Box>
        <Box className="login-panel">
          <Box className="login-form-wrap">
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Box component="form" onSubmit={submit} className="login-form">
              <Typography variant="body2" fontWeight={650}>
                Email address
              </Typography>
              <TextField
                fullWidth
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                autoComplete="email"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Typography variant="body2" fontWeight={650} sx={{ mt: 0.4 }}>
                Password
              </Typography>
              <TextField
                fullWidth
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                autoComplete="current-password"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={busy}
                className="login-submit"
              >
                {busy ? (
                  <CircularProgress size={22} color="inherit" />
                ) : (
                  "Sign in"
                )}
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
