import { Box, Button, Typography } from '@mui/material';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
export default function PaginationBar({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  const page = meta.page || 1;
  const totalPages = meta.totalPages || 1;
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);
  return <Box className="pagination-bar"><Typography variant="caption" color="text.secondary">Showing page {page} of {totalPages} · {meta.total} records</Typography><Box display="flex" gap={0.6} alignItems="center"><Button size="small" variant="outlined" disabled={!meta.hasPreviousPage} onClick={() => onPageChange(page - 1)} startIcon={<ChevronLeftRoundedIcon />}>Prev</Button>{pages.map((n) => <Button key={n} size="small" variant={n === page ? 'contained' : 'outlined'} className={n === page ? '' : 'page-number'} onClick={() => onPageChange(n)}>{n}</Button>)}<Button size="small" variant="outlined" disabled={!meta.hasNextPage} onClick={() => onPageChange(page + 1)} endIcon={<ChevronRightRoundedIcon />}>Next</Button></Box></Box>;
}
