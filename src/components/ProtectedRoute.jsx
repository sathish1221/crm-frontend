import { Navigate, Outlet } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { token, checking } = useAuth();
  if (checking) return <Box className="center-screen"><CircularProgress /></Box>;
  return token ? <Outlet /> : <Navigate to="/login" replace />;
}
