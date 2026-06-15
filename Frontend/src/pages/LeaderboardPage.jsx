import React, { useState, useEffect } from 'react';
import { stickersApi } from '../services/api.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    stickersApi.getLeaderboard().then(res => {
      setEntries(res.data);
      setLoading(false);
    });
  }, []);

  const rankClass = (rank) => {
    if (rank === 1) return 'gold';
    if (rank === 2) return 'silver';
    if (rank === 3) return 'bronze';
    return '';
  };

  const rankEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-title">LEADERBOARD</div>
      <div className="page-subtitle">See how your collection compares</div>

      <div className="card">
        {entries.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--grey-400)' }}>
            No collectors yet. Be the first!
          </div>
        )}
        {entries.map((entry, i) => {
          const isMe = entry.username.toLowerCase() === user?.username?.toLowerCase();
          return (
            <div
              key={entry.userId}
              className="leaderboard-row"
              style={isMe ? { background: '#eff6ff', borderLeft: '4px solid var(--blue)' } : {}}
            >
              <div className={`lb-rank ${rankClass(entry.rank)}`}>
                {rankEmoji(entry.rank)}
              </div>
              <div className="lb-avatar">
                {(entry.displayName || entry.username).charAt(0).toUpperCase()}
              </div>
              <div className="lb-name">
                <div className="lb-display">
                  {entry.displayName}
                  {isMe && <span style={{ marginLeft: 8, fontSize: 11, background: 'var(--blue)', color: 'white', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>YOU</span>}
                </div>
                <div className="lb-username">@{entry.username}</div>
              </div>
              <div style={{ flex: 1, minWidth: 120, padding: '0 16px' }}>
                <div style={{ height: 8, background: 'var(--grey-100)', borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${entry.overallPercentage}%`,
                      background: isMe
                        ? 'linear-gradient(90deg, var(--blue), var(--red))'
                        : 'linear-gradient(90deg, var(--grey-200), var(--grey-400))',
                      borderRadius: 999,
                      transition: 'width 0.6s ease'
                    }}
                  />
                </div>
              </div>
              <div className="lb-score">
                <div className="lb-pct">{entry.overallPercentage}%</div>
                <div className="lb-count">{entry.totalCollected}/{entry.totalStickers}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
