import React, { useState, useEffect, useCallback } from "react";
import "./App.css";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const CATEGORIES = ["Bug", "Feature Request", "Maintenance", "General", "Security"];
const AGENTS = ["Alice Johnson", "Carol White", "Dave Brown", "Frank Lee", ""];

function priorityColor(p) {
  return { Critical: "#ff3b3b", High: "#ff8c00", Medium: "#f5c518", Low: "#4caf82" }[p] || "#888";
}
function statusColor(s) {
  return { Open: "#4f9eff", "In Progress": "#a855f7", Resolved: "#22c55e", Closed: "#6b7280" }[s] || "#888";
}

function Badge({ label, color }) {
  return (
    <span className="badge" style={{ background: color + "22", color, border: `1px solid ${color}55` }}>
      {label}
    </span>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${accent}` }}>
      <div className="stat-value" style={{ color: accent }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function TicketModal({ ticket, onClose, onUpdate, onComment }) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ ...ticket });
  const [comment, setComment] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("Admin");
  const [saving, setSaving] = useState(false);

  function handleSave() {
    setSaving(true);
    onUpdate(ticket.id, form).finally(() => { setSaving(false); setEditMode(false); });
  }

  function handleComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    onComment(ticket.id, commentAuthor, comment).then(() => setComment(""));
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="ticket-number">{ticket.number}</span>
            {!editMode && <h2 className="modal-title">{ticket.title}</h2>}
          </div>
          <div className="modal-actions">
            {!editMode && <button className="btn-secondary" onClick={() => setEditMode(true)}>Edit</button>}
            <button className="btn-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {editMode ? (
          <div className="edit-form">
            <label>Title<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
            <label>Description<textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
            <div className="form-row">
              <label>Status
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>Priority
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </label>
              <label>Category
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
            </div>
            <label>Assignee
              <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}>
                {AGENTS.map(a => <option key={a} value={a}>{a || "— Unassigned —"}</option>)}
              </select>
            </label>
            <div className="edit-actions">
              <button className="btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button>
            </div>
          </div>
        ) : (
          <div className="modal-body">
            <div className="meta-row">
              <Badge label={ticket.status} color={statusColor(ticket.status)} />
              <Badge label={ticket.priority} color={priorityColor(ticket.priority)} />
              <Badge label={ticket.category} color="#7c9cbf" />
            </div>
            <p className="modal-desc">{ticket.description}</p>
            <div className="info-grid">
              <div><span className="info-label">Requester</span><span>{ticket.requester}</span></div>
              <div><span className="info-label">Assignee</span><span>{ticket.assignee || "Unassigned"}</span></div>
              <div><span className="info-label">Created</span><span>{new Date(ticket.createdAt).toLocaleString()}</span></div>
              <div><span className="info-label">Updated</span><span>{new Date(ticket.updatedAt).toLocaleString()}</span></div>
            </div>
          </div>
        )}

        <div className="comments-section">
          <h3 className="comments-title">Comments <span className="comment-count">{ticket.comments.length}</span></h3>
          <div className="comments-list">
            {ticket.comments.length === 0 && <p className="no-comments">No comments yet.</p>}
            {ticket.comments.map(c => (
              <div key={c.id} className="comment">
                <div className="comment-header">
                  <span className="comment-author">{c.author}</span>
                  <span className="comment-time">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            ))}
          </div>
          <form className="comment-form" onSubmit={handleComment}>
            <select value={commentAuthor} onChange={e => setCommentAuthor(e.target.value)}>
              {AGENTS.filter(Boolean).map(a => <option key={a}>{a}</option>)}
              <option value="Admin">Admin</option>
            </select>
            <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment…" />
            <button className="btn-primary" type="submit">Post</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: "", description: "", category: "Bug", priority: "Medium", assignee: "", requester: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.description || !form.requester) { setError("Title, description, and requester are required."); return; }
    setSaving(true);
    onCreate(form).catch(() => setError("Failed to create ticket.")).finally(() => setSaving(false));
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">New Ticket</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>
        <form className="edit-form" onSubmit={handleSubmit}>
          {error && <div className="error-msg">{error}</div>}
          <label>Title *<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Brief summary of the issue" /></label>
          <label>Description *<textarea rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue in detail…" /></label>
          <label>Requester *<input value={form.requester} onChange={e => setForm({ ...form, requester: e.target.value })} placeholder="Your name" /></label>
          <div className="form-row">
            <label>Category
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Priority
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </label>
          </div>
          <label>Assign To
            <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}>
              <option value="">— Unassigned —</option>
              {AGENTS.filter(Boolean).map(a => <option key={a}>{a}</option>)}
            </select>
          </label>
          <div className="edit-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Creating…" : "Create Ticket"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters] = useState({ status: "All", priority: "All", category: "All", search: "" });
  const [view, setView] = useState("list"); // "list" | "board"

  const fetchTickets = useCallback(async () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const res = await fetch(`${API}/api/tickets?${params}`);
    const data = await res.json();
    setTickets(data);
  }, [filters]);

  const fetchStats = useCallback(async () => {
    const res = await fetch(`${API}/api/stats`);
    const data = await res.json();
    setStats(data);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchTickets(), fetchStats()])
      .catch(() => setError("Cannot connect to backend. Make sure it's running."))
      .finally(() => setLoading(false));
  }, [fetchTickets, fetchStats]);

  async function handleCreate(form) {
    const res = await fetch(`${API}/api/tickets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const ticket = await res.json();
    setTickets(prev => [ticket, ...prev]);
    setStats(prev => ({ ...prev, total: (prev.total || 0) + 1, open: (prev.open || 0) + 1 }));
    setShowCreate(false);
  }

  async function handleUpdate(id, form) {
    const res = await fetch(`${API}/api/tickets/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const updated = await res.json();
    setTickets(prev => prev.map(t => t.id === id ? updated : t));
    setSelected(updated);
    fetchStats();
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this ticket?")) return;
    await fetch(`${API}/api/tickets/${id}`, { method: "DELETE" });
    setTickets(prev => prev.filter(t => t.id !== id));
    setSelected(null);
    fetchStats();
  }

  async function handleComment(id, author, text) {
    const res = await fetch(`${API}/api/tickets/${id}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ author, text }) });
    const comment = await res.json();
    setTickets(prev => prev.map(t => t.id === id ? { ...t, comments: [...t.comments, comment] } : t));
    setSelected(prev => ({ ...prev, comments: [...prev.comments, comment] }));
  }

  const boardColumns = STATUSES.map(s => ({ status: s, tickets: tickets.filter(t => t.status === s) }));

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">TF</div>
          <div>
            <div className="logo-name">TicketFlow</div>
            <div className="logo-sub">Support Desk</div>
          </div>
        </div>
        <nav className="nav">
          <button className={`nav-item ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}>
            <span className="nav-icon">☰</span> All Tickets
          </button>
          <button className={`nav-item ${view === "board" ? "active" : ""}`} onClick={() => setView("board")}>
            <span className="nav-icon">⊞</span> Board View
          </button>
        </nav>
        <div className="sidebar-stats">
          <div className="sidebar-stat"><span>Open</span><span className="ss-val" style={{ color: "#4f9eff" }}>{stats.open ?? "—"}</span></div>
          <div className="sidebar-stat"><span>In Progress</span><span className="ss-val" style={{ color: "#a855f7" }}>{stats.inProgress ?? "—"}</span></div>
          <div className="sidebar-stat"><span>Resolved</span><span className="ss-val" style={{ color: "#22c55e" }}>{stats.resolved ?? "—"}</span></div>
          <div className="sidebar-stat"><span>Critical</span><span className="ss-val" style={{ color: "#ff3b3b" }}>{stats.critical ?? "—"}</span></div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="topbar">
          <div>
            <h1 className="page-title">{view === "list" ? "Tickets" : "Board"}</h1>
            <p className="page-sub">{stats.total ?? 0} total tickets</p>
          </div>
          <button className="btn-primary btn-new" onClick={() => setShowCreate(true)}>+ New Ticket</button>
        </header>

        {/* Stat cards */}
        <div className="stats-row">
          <StatCard label="Total" value={stats.total ?? 0} accent="#7c9cbf" />
          <StatCard label="Open" value={stats.open ?? 0} accent="#4f9eff" />
          <StatCard label="In Progress" value={stats.inProgress ?? 0} accent="#a855f7" />
          <StatCard label="Resolved" value={stats.resolved ?? 0} accent="#22c55e" />
        </div>

        {/* Filters */}
        {view === "list" && (
          <div className="filters">
            <input className="search-input" placeholder="🔍  Search tickets…" value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
            <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
              <option>All</option>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
              <option>All</option>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
            <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
              <option>All</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        )}

        {error && <div className="error-msg full-error">{error}</div>}
        {loading && <div className="loading">Loading tickets…</div>}

        {/* LIST VIEW */}
        {!loading && view === "list" && (
          <div className="ticket-table-wrap">
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>#</th><th>Title</th><th>Status</th><th>Priority</th><th>Category</th><th>Assignee</th><th>Created</th><th></th>
                </tr>
              </thead>
              <tbody>
                {tickets.length === 0 && (
                  <tr><td colSpan={8} className="empty">No tickets found.</td></tr>
                )}
                {tickets.map(t => (
                  <tr key={t.id} className="ticket-row" onClick={() => setSelected(t)}>
                    <td className="ticket-num">{t.number}</td>
                    <td className="ticket-title-cell">
                      <span className="ticket-title-text">{t.title}</span>
                      {t.comments.length > 0 && <span className="comment-badge">💬 {t.comments.length}</span>}
                    </td>
                    <td><Badge label={t.status} color={statusColor(t.status)} /></td>
                    <td><Badge label={t.priority} color={priorityColor(t.priority)} /></td>
                    <td><span className="cat-label">{t.category}</span></td>
                    <td>{t.assignee || <span className="unassigned">—</span>}</td>
                    <td className="date-cell">{new Date(t.createdAt).toLocaleDateString()}</td>
                    <td onClick={e => { e.stopPropagation(); handleDelete(t.id); }} className="del-btn" title="Delete">🗑</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* BOARD VIEW */}
        {!loading && view === "board" && (
          <div className="board">
            {boardColumns.map(col => (
              <div key={col.status} className="board-col">
                <div className="board-col-header">
                  <span className="board-col-title" style={{ color: statusColor(col.status) }}>{col.status}</span>
                  <span className="board-col-count">{col.tickets.length}</span>
                </div>
                <div className="board-cards">
                  {col.tickets.map(t => (
                    <div key={t.id} className="board-card" onClick={() => setSelected(t)}>
                      <div className="bc-number">{t.number}</div>
                      <div className="bc-title">{t.title}</div>
                      <div className="bc-meta">
                        <Badge label={t.priority} color={priorityColor(t.priority)} />
                        <span className="bc-assignee">{t.assignee || "Unassigned"}</span>
                      </div>
                    </div>
                  ))}
                  {col.tickets.length === 0 && <div className="board-empty">No tickets</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <TicketModal
          ticket={selected}
          onClose={() => setSelected(null)}
          onUpdate={handleUpdate}
          onComment={handleComment}
        />
      )}
      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />
      )}
    </div>
  );
}
