import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { stickersApi } from '../services/api.jsx';

const GROUPS_ORDER = [
  'Group A', 'Group B', 'Group C', 'Group D',
  'Group E', 'Group F', 'Group G', 'Group H',
  'Group I', 'Group J', 'Group K', 'Group L',
  'Special'
];

function getProgressClass(pct) {
  if (pct === 100) return 'complete';
  if (pct >= 60) return 'high';
  if (pct >= 30) return 'mid';
  return 'low';
}

function NationCard({ section, sectionName, stickers, onToggle }) {
  const [open, setOpen] = useState(false);
  const collected = stickers.filter(s => s.collected).length;
  const total = stickers.length;
  const pct = total ? Math.round((collected / total) * 100) : 0;
  const isComplete = collected === total;
  const hasAny = collected > 0;

  return (
    <div className="nation-card fade-in">
      <div className="nation-card-header" onClick={() => setOpen(o => !o)}>
        <div className="nation-name">
          <span className="nation-code">{section}</span>
          <span>{sectionName}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--grey-600)', fontWeight: 600 }}>
            {collected}/{total}
          </span>
          <span className={`nation-badge ${isComplete ? 'complete' : hasAny ? 'progress' : 'empty'}`}>
            {isComplete ? '✓ Complete' : `${pct}%`}
          </span>
          <span style={{ color: 'var(--grey-400)', fontSize: 18 }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      <div style={{ padding: '8px 18px' }}>
        <div className="progress-bar-wrap">
          <div
            className={`progress-bar-fill ${getProgressClass(pct)}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {open && (
        <div className="nation-card-body">
          <div className="sticker-grid">
            {stickers.map(s => (
              <div
                key={s.code}
                className={`sticker-chip ${s.collected ? 'collected' : 'missing'}`}
                onClick={() => onToggle(s.code)}
                title={s.code}
              >
                {s.number}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CollectionPage() {
  const [stickers, setStickers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | collected | missing

  useEffect(() => {
    stickersApi.getAll().then(res => {
      setStickers(res.data);
      setLoading(false);
    });
  }, []);

  const handleToggle = useCallback(async (code) => {
    // Optimistic update
    setStickers(prev => prev.map(s =>
      s.code === code ? { ...s, collected: !s.collected } : s
    ));
    try {
      await stickersApi.toggle(code);
    } catch {
      // Revert on error
      setStickers(prev => prev.map(s =>
        s.code === code ? { ...s, collected: !s.collected } : s
      ));
    }
  }, []);

  const grouped = useMemo(() => {
    const map = {};
    for (const s of stickers) {
      const group = s.groupName || 'Special';
      if (!map[group]) map[group] = {};
      if (!map[group][s.section]) {
        map[group][s.section] = { sectionName: s.sectionName, stickers: [] };
      }
      map[group][s.section].stickers.push(s);
    }
    return map;
  }, [stickers]);

  const totalCollected = stickers.filter(s => s.collected).length;
  const total = stickers.length;
  const overallPct = total ? Math.round((totalCollected / total) * 100) : 0;

  const searchLower = search.toLowerCase();
  const matchesSearch = (sectionName, section) =>
    !search || sectionName.toLowerCase().includes(searchLower) || section.toLowerCase().includes(searchLower);

  if (loading) return (
    <div className="page-loading"><div className="spinner" /></div>
  );

  return (
    <div className="fade-in">
      {/* Top summary bar */}
      <div style={{
        background: 'linear-gradient(135deg, var(--blue-dark), var(--blue) 50%, var(--red))',
        borderRadius: 'var(--radius-lg)',
        padding: '28px 32px',
        color: 'white',
        marginBottom: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        flexWrap: 'wrap',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', right: -10, top: -20, fontFamily: 'var(--font-display)', fontSize: 160, opacity: 0.06, lineHeight: 1 }}>26</div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 1, letterSpacing: 2 }}>
            {totalCollected}<span style={{ fontSize: 28, opacity: 0.7 }}>/{total}</span>
          </div>
          <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Stickers Collected</div>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, opacity: 0.8 }}>Overall Progress</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>{overallPct}%</span>
          </div>
          <div className="progress-bar-wrap" style={{ height: 12 }}>
            <div className={`progress-bar-fill ${getProgressClass(overallPct)}`} style={{ width: `${overallPct}%` }} />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="🔍 Search nation…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 6 }}>
          {['all', 'collected', 'missing'].map(f => (
            <button
              key={f}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Groups */}
      {GROUPS_ORDER.map(group => {
        const sections = grouped[group];
        if (!sections) return null;

        const visibleSections = Object.entries(sections).filter(([sec, data]) => {
          if (!matchesSearch(data.sectionName, sec)) return false;
          if (filter === 'collected') return data.stickers.some(s => s.collected);
          if (filter === 'missing') return data.stickers.some(s => !s.collected);
          return true;
        });

        if (visibleSections.length === 0) return null;

        return (
          <div key={group}>
            <div className="group-header">
              <span>⚽</span>
              <span>{group}</span>
            </div>
            {visibleSections.map(([section, data]) => (
              <NationCard
                key={section}
                section={section}
                sectionName={data.sectionName}
                stickers={data.stickers}
                onToggle={handleToggle}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
