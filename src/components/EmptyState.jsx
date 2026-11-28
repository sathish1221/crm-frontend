import { Box, Typography } from "@mui/material";
export default function EmptyState({
  title = "Nothing here yet",
  description = "Your records will appear here when available.",
}) {
  return (
    <Box className="empty-state">
      <Box className="empty-icon">⌕</Box>
      <Typography fontWeight={700}>{title}</Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
}
