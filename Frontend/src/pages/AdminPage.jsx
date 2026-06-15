import React, { useState, useEffect } from 'react';
import { usersApi } from '../services/api.jsx';

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div className="modal-title">{title}</div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CreateUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ username: '', displayName: '', password: '', role: 'User' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await usersApi.create(form);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="CREATE USER" onClose={onClose}>
      {error && <div className="login-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="form-group">
          <label className="form-label">Username</label>
          <input className="form-control" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="form-label">Display Name</label>
          <input className="form-control" value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-control" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label className="form-label">Role</label>
          <select className="form-control" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
            <option value="User">User</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Creating…' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPasswordModal({ user, onClose }) {
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await usersApi.resetPassword(user.id, password);
    setSuccess(true);
    setLoading(false);
  };

  return (
    <Modal title="RESET PASSWORD" onClose={onClose}>
      {success ? (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
          <div style={{ fontWeight: 600 }}>Password reset for {user.displayName}</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={onClose}>Done</button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <p style={{ color: 'var(--grey-600)', fontSize: 14, marginBottom: 16 }}>
            Resetting password for <strong>{user.displayName}</strong> (@{user.username})
          </p>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-control" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
            <button className="btn btn-danger" type="submit" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [resetUser, setResetUser] = useState(null);

  const loadUsers = () => {
    usersApi.getAll().then(res => {
      setUsers(res.data);
      setLoading(false);
    });
  };

  useEffect(loadUsers, []);

  const toggleActive = async (user) => {
    await usersApi.update(user.id, {
      displayName: user.displayName,
      role: user.role,
      isActive: !user.isActive
    });
    loadUsers();
  };

  const changeRole = async (user, role) => {
    await usersApi.update(user.id, {
      displayName: user.displayName,
      role,
      isActive: user.isActive
    });
    loadUsers();
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} onCreated={loadUsers} />}
      {resetUser && <ResetPasswordModal user={resetUser} onClose={() => setResetUser(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <div className="page-title">ADMIN PANEL</div>
          <div className="page-subtitle">Manage user accounts</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Add User
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <span style={{ fontWeight: 700 }}>Users ({users.length})</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--blue), var(--red))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0
                      }}>
                        {u.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{u.displayName}</div>
                        <div style={{ fontSize: 12, color: 'var(--grey-400)' }}>@{u.username}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <select
                      className="form-control"
                      style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                      value={u.role}
                      onChange={e => changeRole(u, e.target.value)}
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status-dot ${u.isActive ? 'active' : 'inactive'}`} />
                    {u.isActive ? 'Active' : 'Inactive'}
                  </td>
                  <td style={{ color: 'var(--grey-400)', fontSize: 13 }}>
                    {new Date(u.createdAt).toLocaleDateString('en-GB')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setResetUser(u)}>
                        🔑 Reset Password
                      </button>
                      <button
                        className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-ghost'}`}
                        onClick={() => toggleActive(u)}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
