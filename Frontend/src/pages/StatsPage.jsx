import React, { useState, useEffect } from 'react';
import { stickersApi } from '../services/api.jsx';

function getProgressClass(pct) {
  if (pct === 100) return 'complete';
  if (pct >= 60) return 'high';
  if (pct >= 30) return 'mid';
  return 'low';
}

const GROUPS_ORDER = [
  'Group A', 'Group B', 'Group C', 'Group D',
  'Group E', 'Group F', 'Group G', 'Group H',
  'Group I', 'Group J', 'Group K', 'Group L',
  'Special'
];

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    stickersApi.getStats().then(res => {
      setStats(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!stats) return <div>Failed to load stats.</div>;

  const grouped = {};
  for (const s of stats.sectionStats) {
    const g = s.groupName || 'Special';
    if (!grouped[g]) grouped[g] = [];
    grouped[g].push(s);
  }

  const completedNations = stats.sectionStats.filter(s => s.percentage === 100).length;

  return (
    <div className="fade-in">
      {/* Hero */}
      <div className="stats-hero">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 8 }}>
          <div>
            <div className="stats-hero-number">{stats.overallPercentage}%</div>
            <div className="stats-hero-label">Album Complete</div>
          </div>
        </div>
        <div style={{ marginTop: 20, marginBottom: 24 }}>
          <div className="progress-bar-wrap" style={{ height: 14, background: 'rgba(255,255,255,0.2)' }}>
            <div
              className={`progress-bar-fill ${getProgressClass(stats.overallPercentage)}`}
              style={{ width: `${stats.overallPercentage}%` }}
            />
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.totalCollected}</div>
            <div className="stat-label">Stickers Collected</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.totalStickers - stats.totalCollected}</div>
            <div className="stat-label">Still Needed</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.totalStickers}</div>
            <div className="stat-label">Total in Album</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{completedNations}</div>
            <div className="stat-label">Sections Complete</div>
          </div>
        </div>
      </div>

      {/* Section breakdown by group */}
      {GROUPS_ORDER.map(group => {
        const sections = grouped[group];
        if (!sections) return null;
        return (
          <div key={group} style={{ marginBottom: 32 }}>
            <div className="group-header"><span>⚽</span><span>{group}</span></div>
            <div style={{ display: 'grid', gap: 12 }}>
              {sections.map(s => (
                <div key={s.section} className="card">
                  <div className="card-body" style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, letterSpacing: 1, color: 'var(--blue)', marginRight: 10 }}>
                          {s.section}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{s.sectionName}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: 20,
                          color: s.percentage === 100 ? 'var(--green)' : 'var(--blue)'
                        }}>
                          {s.percentage}%
                        </span>
                        <div style={{ fontSize: 12, color: 'var(--grey-400)' }}>
                          {s.collected}/{s.total}
                        </div>
                      </div>
                    </div>
                    <div className="progress-bar-wrap">
                      <div
                        className={`progress-bar-fill ${getProgressClass(s.percentage)}`}
                        style={{ width: `${s.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
