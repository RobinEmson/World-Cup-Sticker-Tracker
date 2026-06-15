import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi } from '../services/api.jsx';

export default function AccountPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      setStatus('error');
      setMessage('New passwords do not match');
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      await authApi.changePassword(form.currentPassword, form.newPassword);
      setStatus('success');
      setMessage('Password changed successfully!');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-title">MY ACCOUNT</div>
      <div className="page-subtitle">Manage your profile and security</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, maxWidth: 800 }}>
        {/* Profile */}
        <div className="card">
          <div className="card-header">
            <span style={{ fontWeight: 700 }}>Profile</span>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--blue), var(--red))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 700, fontSize: 24
              }}>
                {(user?.displayName || user?.username || '?').charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{user?.displayName}</div>
                <div style={{ color: 'var(--grey-400)', fontSize: 14 }}>@{user?.username}</div>
                <span className={`role-badge ${user?.role?.toLowerCase()}`} style={{ marginTop: 4, display: 'inline-block' }}>
                  {user?.role}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <div className="card-header">
            <span style={{ fontWeight: 700 }}>Change Password</span>
          </div>
          <div className="card-body">
            {status === 'success' && (
              <div style={{ background: '#d1fae5', border: '1px solid #6ee7b7', color: '#065f46', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, marginBottom: 16 }}>
                {message}
              </div>
            )}
            {status === 'error' && (
              <div className="login-error">{message}</div>
            )}
            <form onSubmit={submit}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input className="form-control" type="password" value={form.currentPassword}
                  onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input className="form-control" type="password" value={form.newPassword}
                  onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input className="form-control" type="password" value={form.confirm}
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} required />
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Saving…' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
