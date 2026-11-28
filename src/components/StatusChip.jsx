import { Chip } from '@mui/material';
const styles = {
  new: ['New', 'status-blue'],
  contacted: ['Contacted', 'status-violet'],
  qualified: ['Qualified', 'status-green'],
  lost: ['Lost', 'status-red'],
  pending: ['Pending', 'status-amber'],
  in_progress: ['In progress', 'status-blue'],
  completed: ['Completed', 'status-green'],
};
export default function StatusChip({ status }) {
  const [label, className] = styles[status] || [status || 'Unknown', 'status-neutral'];
  return <Chip size="small" label={label} className={`status-chip ${className}`} />;
}
