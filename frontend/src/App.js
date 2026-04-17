import { useState, useEffect, useRef } from "react";
import { api, authApi } from "./api";
import "./index.css";

// ─── AuthForm ─────────────────────────────────────────────────
function AuthForm({ onLogin }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    if (!email || !password) { setError("All fields are required."); return; }
    if (mode === "signup" && !name) { setError("Name is required."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    try {
      const res = mode === "login"
        ? await authApi.login(email, password)
        : await authApi.signup(name, email, password);
      localStorage.setItem("token", res.token);
      onLogin(res.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <div className="logo"><span className="logo-mark">◈</span><span className="logo-text">Taskr</span></div>
        <p className="auth-sub">{mode === "login" ? "Welcome back" : "Create your account"}</p>

        {mode === "signup" && (
          <input className="main-input" placeholder="Full name" value={name}
            onChange={(e) => setName(e.target.value)} disabled={loading} />
        )}
        <input className="main-input" placeholder="Email" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()} disabled={loading} />
        <input className="main-input" placeholder="Password" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()} disabled={loading} />

        {error && <p className="form-error">{error}</p>}

        <button className="add-btn full" onClick={submit} disabled={loading}>
          {loading ? <span className="spinner" /> : mode === "login" ? "Login" : "Sign Up"}
        </button>

        <p className="auth-switch">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
          <button className="link-btn" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
            {mode === "login" ? " Sign up" : " Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

// ─── TaskItem ─────────────────────────────────────────────────
function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftNotes, setDraftNotes] = useState(task.notes || "");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const save = async () => {
    const title = draftTitle.trim();
    if (!title) { setDraftTitle(task.title); setEditing(false); return; }
    setBusy(true);
    await onEdit(task.id || task._id, title, draftNotes.trim());
    setEditing(false);
    setBusy(false);
  };

  const cancel = () => {
    setDraftTitle(task.title);
    setDraftNotes(task.notes || "");
    setEditing(false);
  };

  const id = task._id || task.id;

  return (
    <li className={`task-item ${task.completed ? "completed" : ""} ${busy ? "busy" : ""}`}>
      <button className="check-btn" onClick={() => onToggle(id, !task.completed)}>
        <span className="check-icon">{task.completed ? "✓" : ""}</span>
      </button>

      <div className="task-body">
        {editing ? (
          <>
            <input ref={inputRef} className="edit-input" value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && cancel()} maxLength={200} />
            <input className="edit-input notes-input" value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              maxLength={2048} placeholder="Notes (optional)" />
            <div className="edit-row">
              <button className="cancel-btn" onClick={cancel}>Cancel</button>
              <button className="save-btn" onClick={save} disabled={busy}>Save</button>
            </div>
          </>
        ) : (
          <>
            <span className="task-title" onDoubleClick={() => setEditing(true)}>{task.title}</span>
            {task.notes && <span className="notes-text">{task.notes}</span>}
          </>
        )}
      </div>

      <div className="task-actions">
        {!editing && <button className="action-btn edit-btn" onClick={() => setEditing(true)}>✎</button>}
        <button className="action-btn del-btn" onClick={() => onDelete(id)}>✕</button>
      </div>
    </li>
  );
}

// ─── AddTaskForm ──────────────────────────────────────────────
function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!title.trim()) { setError("Title is required."); return; }
    setError("");
    setLoading(true);
    try {
      await onAdd(title.trim(), notes.trim());
      setTitle(""); setNotes("");
    } catch (e) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="add-form">
      <input className={`main-input ${error ? "input-error" : ""}`} placeholder="Task title…"
        value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }}
        onKeyDown={(e) => e.key === "Enter" && submit()} maxLength={200} disabled={loading} />
      <input className="main-input" placeholder="Notes (optional)"
        value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2048} disabled={loading} />
      {error && <p className="form-error">{error}</p>}
      <button className="add-btn" onClick={submit} disabled={loading || !title.trim()}>
        {loading ? <span className="spinner" /> : "+ Add Task"}
      </button>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const saved = localStorage.getItem("user");
    if (token && saved) setUser(JSON.parse(saved));
    else setLoading(false);
  }, []);

  const loadTasks = async (f = filter) => {
    setLoading(true); setError("");
    try { const res = await api.fetchTasks(f); setTasks(res.data); }
    catch { setError("Failed to load tasks."); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user) loadTasks(filter); }, [user, filter]); // eslint-disable-line

  const handleLogin = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null); setTasks([]);
  };

  const handleAdd = async (title, notes) => {
    const res = await api.createTask(title, notes);
    if (filter !== "completed") setTasks((p) => [res.data, ...p]);
  };
  const handleToggle = async (id, completed) => {
    const res = await api.updateTask(id, { completed });
    if (filter === "all") setTasks((p) => p.map((t) => (t._id === id ? res.data : t)));
    else setTasks((p) => p.filter((t) => t._id !== id));
  };
  const handleEdit = async (id, title, notes) => {
    const res = await api.updateTask(id, { title, notes });
    setTasks((p) => p.map((t) => (t._id === id ? res.data : t)));
  };
  const handleDelete = async (id) => {
    await api.deleteTask(id);
    setTasks((p) => p.filter((t) => t._id !== id));
  };

  if (!user) return <AuthForm onLogin={handleLogin} />;

  const counts = { all: tasks.length, completed: tasks.filter((t) => t.completed).length, incomplete: tasks.filter((t) => !t.completed).length };

  return (
    <div className="app">
      <header className="header">
        <div className="logo"><span className="logo-mark">◈</span><span className="logo-text">Taskr</span></div>
        <div className="header-right">
          <span className="user-name">Hi, {user.name.split(" ")[0]}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="main">
        <AddTaskForm onAdd={handleAdd} />

        <div className="filter-bar">
          {["all", "incomplete", "completed"].map((f) => (
            <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <span className="task-count">
            {filter === "all" ? `${counts.all} task${counts.all !== 1 ? "s" : ""}` : filter === "completed" ? `${counts.completed} done` : `${counts.incomplete} left`}
          </span>
        </div>

        {error && <div className="error-banner">⚠ {error} <button className="retry-btn" onClick={() => loadTasks()}>Retry</button></div>}

        {loading ? (
          <div className="loading-state"><span className="spinner large" /><span>Loading…</span></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state"><span className="empty-icon">◎</span>
            <p>{filter === "completed" ? "No completed tasks." : filter === "incomplete" ? "All done!" : "No tasks yet."}</p>
          </div>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem key={task._id} task={task} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
