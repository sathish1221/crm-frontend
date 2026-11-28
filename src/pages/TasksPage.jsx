import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { api, getData, getMeta, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatusChip from "../components/StatusChip";
import PaginationBar from "../components/PaginationBar";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";

const states = ["pending", "in_progress", "completed"];
export default function TasksPage() {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState("");
  const [due, setDue] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [users, setUsers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState("");
  const [draft, setDraft] = useState({
    title: "",
    description: "",
    lead: "",
    assignedTo: "",
    dueDate: "",
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/tasks", {
        params: {
          page,
          limit: 10,
          status: status || undefined,
          due: due || undefined,
        },
      });
      setTasks(getData(response) || []);
      setMeta(getMeta(response));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, status, due]);
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);
  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      api.get("/users", { params: { limit: 100 } }),
      api.get("/leads", { params: { limit: 100 } }),
    ])
      .then(([usersRes, leadsRes]) => {
        setUsers(getData(usersRes) || []);
        setLeads(getData(leadsRes) || []);
      })
      .catch((err) =>
        setError(errorMessage(err, "Unable to load task assignment data.")),
      );
  }, [isAdmin]);
  const submitCreate = async (event) => {
    event.preventDefault();
    setCreateSaving(true);
    setCreateError("");
    try {
      await api.post("/tasks", {
        ...draft,
        dueDate: new Date(`${draft.dueDate}T12:00:00`).toISOString(),
      });
      setCreateOpen(false);
      setDraft({
        title: "",
        description: "",
        lead: "",
        assignedTo: "",
        dueDate: "",
      });
      fetchTasks();
    } catch (err) {
      setCreateError(errorMessage(err));
    } finally {
      setCreateSaving(false);
    }
  };

  const changeStatus = async (task, nextStatus) => {
    setUpdatingId(task._id);
    setMessage("");
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: nextStatus });
      setMessage("Task status updated.");
      fetchTasks();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };
  const isOverdue = (task) =>
    task.status !== "completed" &&
    task.dueDate &&
    new Date(task.dueDate) < new Date();
  return (
    <Box>
      <Box className="page-actions">
        <Box>
          <Typography variant="h2">Task board</Typography>
          <Typography variant="body2" color="text.secondary">
            {meta?.total ?? tasks.length} tasks ·{" "}
            {isAdmin ? "All assigned tasks" : "Assigned to you"}
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          className="toolbar-controls"
        >
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All statuses</MenuItem>
              {states.map((s) => (
                <MenuItem key={s} value={s}>
                  {s.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Due date</InputLabel>
            <Select
              label="Due date"
              value={due}
              onChange={(e) => {
                setDue(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">Any date</MenuItem>
              <MenuItem value="today">Due today</MenuItem>
              <MenuItem value="overdue">Overdue</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={fetchTasks}
          >
            Refresh
          </Button>
          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setCreateError("");
                setCreateOpen(true);
              }}
            >
              Add task
            </Button>
          )}
        </Stack>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}
      {loading ? (
        <LoadingState label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description={
            status || due
              ? "Try adjusting your filters."
              : "Tasks created for leads will appear here."
          }
        />
      ) : (
        <Box className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Lead</th>
                <th>Assigned to</th>
                <th>Due date</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>
                    <Box className="task-title-cell">
                      <Typography fontWeight={700} fontSize="13px">
                        {task.title}
                      </Typography>
                      {task.description && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          className="task-description"
                        >
                          {task.description}
                        </Typography>
                      )}
                    </Box>
                  </td>
                  <td>{task.lead?.name || "Lead unavailable"}</td>
                  <td>{task.assignedTo?.name || "—"}</td>
                  <td>
                    <Typography
                      className={isOverdue(task) ? "overdue-date" : ""}
                      fontSize="13px"
                    >
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "—"}
                    </Typography>
                    {isOverdue(task) && (
                      <Typography variant="caption" className="overdue-label">
                        Overdue
                      </Typography>
                    )}
                  </td>
                  <td>
                    <StatusChip status={task.status} />
                  </td>
                  <td>
                    {isAdmin ||
                    task.assignedTo?._id === user?.id ||
                    task.assignedTo?._id === user?._id ? (
                      <FormControl
                        size="small"
                        className="task-status-select"
                        disabled={updatingId === task._id}
                      >
                        <Select
                          value={task.status}
                          onChange={(e) => changeStatus(task, e.target.value)}
                        >
                          {states.map((s) => (
                            <MenuItem key={s} value={s}>
                              {s
                                .replace("_", " ")
                                .replace(/\b\w/g, (l) => l.toUpperCase())}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Assigned user only
                      </Typography>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      )}
      <PaginationBar meta={meta} onPageChange={setPage} />
      <Dialog
        open={createOpen}
        onClose={() => !createSaving && setCreateOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create task</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            id="task-create-form"
            onSubmit={submitCreate}
            className="dialog-form"
          >
            {createError && <Alert severity="error">{createError}</Alert>}
            <TextField
              label="Task title"
              required
              inputProps={{ minLength: 2, maxLength: 160 }}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
            <TextField
              label="Description"
              multiline
              minRows={2}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
            <FormControl required>
              <InputLabel>Lead</InputLabel>
              <Select
                label="Lead"
                value={draft.lead}
                onChange={(e) => setDraft({ ...draft, lead: e.target.value })}
              >
                {leads.map((l) => (
                  <MenuItem key={l._id} value={l._id}>
                    {l.name} {l.email ? `— ${l.email}` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl required>
              <InputLabel>Assigned to</InputLabel>
              <Select
                label="Assigned to"
                value={draft.assignedTo}
                onChange={(e) =>
                  setDraft({ ...draft, assignedTo: e.target.value })
                }
              >
                {users.map((u) => (
                  <MenuItem key={u._id} value={u._id}>
                    {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Due date"
              type="date"
              required
              value={draft.dueDate}
              onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            type="submit"
            form="task-create-form"
            variant="contained"
            disabled={createSaving}
          >
            {createSaving ? "Creating..." : "Create task"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
