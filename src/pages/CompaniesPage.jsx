import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
  Tooltip,
  Stack,
  Chip,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { api, getData, getMeta, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import PaginationBar from "../components/PaginationBar";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";

const blank = {
  name: "",
  industry: "",
  location: "",
  website: "",
  description: "",
};
export default function CompaniesPage() {
  const { isAdmin } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(false);
  const [detail, setDetail] = useState(null);
  const [companyLeads, setCompanyLeads] = useState([]);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/companies", {
        params: { page, limit: 10, search: search.trim() || undefined },
      });
      setCompanies(getData(res) || []);
      setMeta(getMeta(res));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);
  useEffect(() => {
    const timer = setTimeout(fetchCompanies, 250);
    return () => clearTimeout(timer);
  }, [fetchCompanies]);

  const openCreate = () => {
    setForm(blank);
    setFeedback("");
    setDialog(true);
  };
  const create = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    try {
      await api.post("/companies", form);
      setDialog(false);
      fetchCompanies();
    } catch (err) {
      setFeedback(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  const openDetail = async (company) => {
    setDetail({ company, loading: true, error: "" });
    setCompanyLeads([]);
    try {
      const [companyRes, leadsRes] = await Promise.all([
        api.get(`/companies/${company._id}`),
        api.get(`/companies/${company._id}/leads`, { params: { limit: 10 } }),
      ]);
      setDetail({
        company: getData(companyRes) || company,
        loading: false,
        error: "",
      });
      setCompanyLeads(getData(leadsRes) || []);
    } catch (err) {
      setDetail((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage(err),
      }));
    }
  };
  return (
    <Box>
      <Box className="page-actions">
        <Box>
          <Typography variant="h2">Company directory</Typography>
          <Typography variant="body2" color="text.secondary">
            {meta?.total ?? companies.length} companies in your workspace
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
            placeholder="Search company or industry..."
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
          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={openCreate}
            >
              Add company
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
        <LoadingState label="Loading companies..." />
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies found"
          description={
            search
              ? "Try another search term."
              : "Add a company to organize your leads."
          }
        />
      ) : (
        <Box className="company-grid">
          {companies.map((c) => (
            <Box
              key={c._id}
              className="company-card"
              onClick={() => openDetail(c)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && openDetail(c)}
            >
              <Box className="company-logo">
                <BusinessRoundedIcon />
              </Box>
              <Box className="company-card-content">
                <Typography fontWeight={750}>{c.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {c.industry || "Industry not specified"}
                </Typography>
                {c.location && (
                  <Typography variant="caption" color="text.secondary">
                    ⌖ {c.location}
                  </Typography>
                )}
                <Box className="company-card-bottom">
                  <Chip
                    size="small"
                    label="View profile"
                    className="company-view-chip"
                  />
                  {c.website && (
                    <Tooltip title={c.website}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(
                            c.website,
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }}
                      >
                        <OpenInNewRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
      <PaginationBar meta={meta} onPageChange={setPage} />
      <Dialog
        open={dialog}
        onClose={() => !saving && setDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add company</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            id="company-form"
            onSubmit={create}
            className="dialog-form"
          >
            {feedback && <Alert severity="error">{feedback}</Alert>}
            <TextField
              label="Company name"
              required
              inputProps={{ minLength: 2, maxLength: 120 }}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Industry"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />
            <TextField
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <TextField
              label="Website"
              placeholder="https://example.com"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Cancel</Button>
          <Button
            type="submit"
            form="company-form"
            variant="contained"
            disabled={saving}
          >
            {saving ? "Saving..." : "Create company"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Company profile</DialogTitle>
        <DialogContent>
          {detail?.loading ? (
            <LoadingState />
          ) : detail?.error ? (
            <Alert severity="error">{detail.error}</Alert>
          ) : (
            <Box className="company-detail">
              <Box className="company-detail-top">
                <Box className="company-logo large">
                  <BusinessRoundedIcon />
                </Box>
                <Box>
                  <Typography variant="h2">{detail?.company?.name}</Typography>
                  <Typography color="text.secondary">
                    {detail?.company?.industry || "Industry not specified"}
                  </Typography>
                  {detail?.company?.website && (
                    <Typography
                      component="a"
                      href={detail.company.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {detail.company.website}
                    </Typography>
                  )}
                </Box>
              </Box>
              <Box className="company-info-grid">
                <Box>
                  <Typography className="detail-label">LOCATION</Typography>
                  <Typography>
                    {detail?.company?.location || "Not provided"}
                  </Typography>
                </Box>
                <Box>
                  <Typography className="detail-label">DESCRIPTION</Typography>
                  <Typography>
                    {detail?.company?.description || "No description provided."}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h3" sx={{ mt: 3, mb: 1 }}>
                Associated leads
              </Typography>
              {companyLeads.length ? (
                <Box className="table-wrap">
                  <table className="crm-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Owner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {companyLeads.map((l) => (
                        <tr key={l._id}>
                          <td>{l.name}</td>
                          <td>{l.email || "—"}</td>
                          <td>{l.status}</td>
                          <td>{l.assignedTo?.name || "Unassigned"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Box>
              ) : (
                <Typography color="text.secondary" variant="body2">
                  No leads are associated with this company yet.
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetail(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
