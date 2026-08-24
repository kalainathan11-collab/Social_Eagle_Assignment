import { useState, useMemo } from 'react';
import type { Assignment, Priority, Status } from './types';
import { initialAssignments } from './data';
import './App.css';

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];
const STATUSES: Status[] = ['Pending', 'In Progress', 'Completed'];

const emptyForm = (): Omit<Assignment, 'id' | 'createdAt'> => ({
  title: '',
  description: '',
  assignee: '',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
});

export default function App() {
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<Status | 'All'>('All');
  const [filterPriority, setFilterPriority] = useState<Priority | 'All'>('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      const matchSearch =
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.assignee.toLowerCase().includes(search.toLowerCase()) ||
        a.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'All' || a.status === filterStatus;
      const matchPriority = filterPriority === 'All' || a.priority === filterPriority;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [assignments, search, filterStatus, filterPriority]);

  const stats = useMemo(() => ({
    total: assignments.length,
    completed: assignments.filter((a) => a.status === 'Completed').length,
    inProgress: assignments.filter((a) => a.status === 'In Progress').length,
    pending: assignments.filter((a) => a.status === 'Pending').length,
  }), [assignments]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowModal(true);
  };

  const openEdit = (a: Assignment) => {
    setEditingId(a.id);
    setForm({ title: a.title, description: a.description, assignee: a.assignee, priority: a.priority, status: a.status, dueDate: a.dueDate });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.assignee.trim() || !form.dueDate) return;
    if (editingId !== null) {
      setAssignments((prev) => prev.map((a) => a.id === editingId ? { ...a, ...form } : a));
    } else {
      const newId = assignments.reduce((max, a) => Math.max(max, a.id), 0) + 1;
      setAssignments((prev) => [...prev, { id: newId, createdAt: new Date().toISOString().slice(0, 10), ...form }]);
    }
    setShowModal(false);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const confirmDelete = () => {
    if (deleteId !== null) {
      setAssignments((prev) => prev.filter((a) => a.id !== deleteId));
      setDeleteId(null);
    }
  };

  const priorityClass = (p: Priority) => p === 'High' ? 'badge badge-high' : p === 'Medium' ? 'badge badge-medium' : 'badge badge-low';
  const statusClass = (s: Status) => s === 'Completed' ? 'badge badge-completed' : s === 'In Progress' ? 'badge badge-inprogress' : 'badge badge-pending';

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🦅</span>
            <span className="logo-text">Social Eagle</span>
          </div>
          <h1 className="header-title">Assignment Manager</h1>
          <button className="btn btn-primary" onClick={openAdd}>+ New Assignment</button>
        </div>
      </header>

      <main className="main">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total</div></div>
          <div className="stat-card stat-pending"><div className="stat-value">{stats.pending}</div><div className="stat-label">Pending</div></div>
          <div className="stat-card stat-inprogress"><div className="stat-value">{stats.inProgress}</div><div className="stat-label">In Progress</div></div>
          <div className="stat-card stat-completed"><div className="stat-value">{stats.completed}</div><div className="stat-label">Completed</div></div>
        </div>

        {/* Filters */}
        <div className="filters">
          <input
            className="search-input"
            type="text"
            placeholder="Search by title, assignee or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as Status | 'All')}>
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as Priority | 'All')}>
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Assignee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="empty">No assignments found.</td></tr>
              ) : filtered.map((a, i) => (
                <tr key={a.id}>
                  <td className="td-num">{i + 1}</td>
                  <td>
                    <div className="cell-title">{a.title}</div>
                    <div className="cell-desc">{a.description}</div>
                  </td>
                  <td>{a.assignee}</td>
                  <td><span className={priorityClass(a.priority)}>{a.priority}</span></td>
                  <td><span className={statusClass(a.status)}>{a.status}</span></td>
                  <td>{a.dueDate}</td>
                  <td>
                    <button className="btn btn-edit" onClick={() => openEdit(a)}>Edit</button>
                    <button className="btn btn-delete" onClick={() => setDeleteId(a.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">{editingId !== null ? 'Edit Assignment' : 'New Assignment'}</h2>
            <div className="form-group">
              <label>Title *</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Assignment title" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="input textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Assignee *</label>
                <input className="input" value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="Name" />
              </div>
              <div className="form-group">
                <label>Due Date *</label>
                <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId !== null && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Confirm Delete</h2>
            <p>Are you sure you want to delete this assignment? This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-delete" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
