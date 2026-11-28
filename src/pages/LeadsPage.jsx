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
  Tooltip,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { api, getData, getMeta, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatusChip from "../components/StatusChip";
import PaginationBar from "../components/PaginationBar";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";

const blankLead = {
  name: "",
  email: "",
  phone: "",
  status: "new",
  assignedTo: "",
  company: "",
  notes: "",
};
const statuses = ["new", "contacted", "qualified", "lost"];

export default function LeadsPage() {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankLead);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/leads", {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          status: statusFilter || undefined,
        },
      });
      setRows(getData(response) || []);
      setMeta(getMeta(response));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);
  useEffect(() => {
    const timer = setTimeout(fetchLeads, 280);
    return () => clearTimeout(timer);
  }, [fetchLeads]);
  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      api.get("/users", { params: { limit: 100 } }),
      api.get("/companies", { params: { limit: 100 } }),
    ])
      .then(([u, c]) => {
        setUsers(getData(u) || []);
        setCompanies(getData(c) || []);
      })
      .catch((err) =>
        setError(errorMessage(err, "Unable to load assignment options.")),
      );
  }, [isAdmin]);

  const openCreate = () => {
    setEditing(null);
    setForm(blankLead);
    setFeedback("");
    setValidationErrors({});
    setDialogOpen(true);
  };
  const openEdit = (lead) => {
    setEditing(lead);
    setValidationErrors({});
    setForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      status: lead.status || "new",
      assignedTo: lead.assignedTo?._id || lead.assignedTo || "",
      company: lead.company?._id || lead.company || "",
      notes: lead.notes || "",
    });
    setFeedback("");
    setDialogOpen(true);
  };

  const validateLead = () => {
    const errors = {};

    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();

    if (!name) {
      errors.name = "Name is required";
    } else if (name.length < 2) {
      errors.name = "Name must contain at least 2 characters";
    } else if (name.length > 100) {
      errors.name = "Name cannot exceed 100 characters";
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!emailRegex.test(email)) {
        errors.email = "Please enter a valid email address";
      }
    }

    if (phone) {
      const phoneRegex = /^\+?[1-9]\d{7,14}$/;

      if (!phoneRegex.test(phone)) {
        errors.phone =
          "Enter a valid phone number (8-15 digits, optional + country code)";
      }
    }

    setValidationErrors(errors);

    return Object.keys(errors).length === 0;
  };
  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    setValidationErrors((prev) => ({
      ...prev,
      [key]: undefined,
    }));
  };
  const saveLead = async (event) => {
    event.preventDefault();

    // Validate before making API request
    if (!validateLead()) {
      return;
    }

    setSaving(true);
    setFeedback("");

    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
      assignedTo: form.assignedTo || null,
      company: form.company || null,
    };

    try {
      if (editing) {
        await api.patch(`/leads/${editing._id}`, payload);
      } else {
        await api.post("/leads", payload);
      }

      setDialogOpen(false);
      setValidationErrors({});
      setPage(1);
      await fetchLeads();
    } catch (err) {
      setFeedback(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  const removeLead = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/leads/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      setError(errorMessage(err));
      setDeleteTarget(null);
    }
  };
  const companyName = (company) => company?.name || "—";
  const assigneeName = (assignee) => assignee?.name || "Unassigned";

  return (
    <Box>
      <Box className="page-actions">
        <Box>
          <Typography variant="h2">Lead directory</Typography>
          <Typography variant="body2" color="text.secondary">
            {meta?.total ?? rows.length} leads in your workspace
          </Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          className="toolbar-controls"
        >
          <TextField
            size="small"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            InputProps={{
              startAdornment: (
                <SearchRoundedIcon
                  fontSize="small"
                  sx={{ mr: 1, color: "text.secondary" }}
                />
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All statuses</MenuItem>
              {statuses.map((s) => (
                <MenuItem key={s} value={s}>
                  {s.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={openCreate}
            >
              Add lead
            </Button>
          )}
        </Stack>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {loading ? (
        <LoadingState label="Loading leads..." />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No leads found"
          description={
            search || statusFilter
              ? "Try clearing your search or filters."
              : "Create your first lead to get started."
          }
        />
      ) : (
        <Box className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Company</th>
                <th>Status</th>
                <th>Assigned to</th>
                <th>Added</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lead) => (
                <tr key={lead._id}>
                  <td>
                    <Box className="lead-person">
                      <AvatarBadge name={lead.name} />
                      <Box>
                        <Typography fontWeight={700} fontSize="13px">
                          {lead.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {lead.email || "No email"}
                        </Typography>
                      </Box>
                    </Box>
                  </td>
                  <td>{companyName(lead.company)}</td>
                  <td>
                    <StatusChip status={lead.status} />
                  </td>
                  <td>{assigneeName(lead.assignedTo)}</td>
                  <td>
                    {lead.createdAt
                      ? new Date(lead.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="actions-col">
                    {isAdmin ? (
                      <>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => openEdit(lead)}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Soft delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(lead)}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        View only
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
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{editing ? "Edit lead" : "Create a lead"}</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            id="lead-form"
            onSubmit={saveLead}
            className="dialog-form"
          >
            {feedback && <Alert severity="error">{feedback}</Alert>}
            <TextField
              label="Full name"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
              error={Boolean(validationErrors.name)}
              helperText={validationErrors.name || " "}
              inputProps={{
                minLength: 2,
                maxLength: 100,
              }}
            />
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              error={Boolean(validationErrors.email)}
              helperText={validationErrors.email || " "}
              inputProps={{
                maxLength: 254,
              }}
            />
            <TextField
              label="Phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              error={Boolean(validationErrors.phone)}
              helperText={validationErrors.phone || " "}
              inputProps={{
                maxLength: 16,
                inputMode: "tel",
              }}
            />
            <FormControl>
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
              >
                {statuses.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s
                      .replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Assigned to</InputLabel>
              <Select
                label="Assigned to"
                value={form.assignedTo}
                onChange={(e) => updateField("assignedTo", e.target.value)}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {users.map((u) => (
                  <MenuItem key={u._id} value={u._id}>
                    {u.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Company</InputLabel>
              <Select
                label="Company"
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
              >
                <MenuItem value="">No company</MenuItem>
                {companies.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Notes"
              multiline
              minRows={3}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="lead-form"
            variant="contained"
            disabled={saving}
          >
            {saving ? "Saving..." : editing ? "Save changes" : "Create lead"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete lead?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            This lead will be soft-deleted and hidden from normal lists. You can
            continue?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={removeLead}>
            Delete lead
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function AvatarBadge({ name = "" }) {
  const initials =
    name
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "L";
  const palettes = ["#ecebff", "#e6f6ef", "#fff0e1", "#e6f1ff"];
  const tone = palettes[(name.length || 0) % palettes.length];
  return (
    <Box className="lead-avatar" sx={{ background: tone, color: "#5b5bd6" }}>
      {initials}
    </Box>
  );
}
