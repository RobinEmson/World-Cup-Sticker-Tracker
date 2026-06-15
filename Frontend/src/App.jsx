import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CollectionPage from './pages/CollectionPage.jsx';
import StatsPage from './pages/StatsPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import AccountPage from './pages/AccountPage.jsx';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'Admin') return <Navigate to="/" replace />;
  return children;
}

function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <div className="navbar-logo">⚽</div>
        <span className="navbar-title">PANINI 2026</span>
      </NavLink>

      <div className="navbar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>
          Collection
        </NavLink>
        <NavLink to="/stats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Stats
        </NavLink>
        <NavLink to="/leaderboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Leaderboard
        </NavLink>
        {isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Admin
          </NavLink>
        )}
      </div>

      <div className="navbar-user">
        <NavLink to="/account" style={{ textDecoration: 'none' }}>
          <div className="navbar-avatar" title={user?.displayName}>
            {(user?.displayName || '?').charAt(0).toUpperCase()}
          </div>
        </NavLink>
        <button className="btn-logout" onClick={logout}>Sign Out</button>
      </div>
    </nav>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      {/* Protected routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <div className="app-shell">
            <Navbar />
            <div className="main-content">
              <CollectionPage />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/stats" element={
        <ProtectedRoute>
          <div className="app-shell">
            <Navbar />
            <div className="main-content">
              <StatsPage />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/leaderboard" element={
        <ProtectedRoute>
          <div className="app-shell">
            <Navbar />
            <div className="main-content">
              <LeaderboardPage />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/account" element={
        <ProtectedRoute>
          <div className="app-shell">
            <Navbar />
            <div className="main-content">
              <AccountPage />
            </div>
          </div>
        </ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute adminOnly>
          <div className="app-shell">
            <Navbar />
            <div className="main-content">
              <AdminPage />
            </div>
          </div>
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
