import { Box, CircularProgress, Typography } from '@mui/material';
export default function LoadingState({ label = 'Loading...' }) {
  return <Box className="loading-state"><CircularProgress size={26} /><Typography color="text.secondary">{label}</Typography></Box>;
}
