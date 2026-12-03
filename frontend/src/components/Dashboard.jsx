import { useCallback, useEffect, useState } from 'react';
import api, { SPORTS, errorMessage, formatDate } from '../api';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);
  const [sport, setSport] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([
        api.get('/users/stats'),
        api.get('/matches', { params: { sport } }),
      ]);
      setStats(s.data);
      setMatches(m.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [sport]);

  useEffect(() => {
    load();
  }, [load]);

  const join = async (id) => {
    setError('');
    setNotice('');
    try {
      await api.post(`/matches/${id}/join`, {});
      setNotice('Request sent. You will see the answer under Join Requests.');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const tiles = stats && [
    { label: 'Matches created', value: stats.matchesCreated },
    { label: 'Matches joined', value: stats.matchesJoined },
    { label: 'Players added', value: stats.playersAdded },
    { label: 'Requests waiting for you', value: stats.pendingRequests },
  ];

  return (
    <>
      <header className="page-head">
        <h1>Welcome, {user.name?.split(' ')[0]}</h1>
        <p>Here is what is happening with your games.</p>
      </header>

      <section className="stats">
        {tiles
          ? tiles.map((t) => (
              <div className="stat" key={t.label}>
                <span className="stat-value">{t.value}</span>
                <span className="stat-label">{t.label}</span>
              </div>
            ))
          : <p className="muted">Loading…</p>}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Open matches</h2>
          <select value={sport} onChange={(e) => setSport(e.target.value)} aria-label="Filter by sport">
            <option value="">All sports</option>
            {SPORTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {notice && <div className="alert alert-ok">{notice}</div>}

        {matches.length === 0 ? (
          <p className="empty">No open matches right now. Create one from the Create Match page and others can join.</p>
        ) : (
          <ul className="list">
            {matches.map((m) => (
              <li className="row" key={m._id}>
                <div className="row-main">
                  <h3>{m.title}</h3>
                  <p className="meta">
                    <span className="tag">{m.sport}</span>
                    {formatDate(m.date)} at {m.time} · {m.location}
                  </p>
                  <p className="meta">
                    Hosted by {m.creator?.name} · {m.spotsLeft} of {m.playersNeeded} spots left
                  </p>
                  {m.description && <p className="desc">{m.description}</p>}
                </div>
                <div className="row-action">
                  {m.requestStatus ? (
                    <span className={`badge badge-${m.requestStatus}`}>Request {m.requestStatus}</span>
                  ) : (
                    <button className="btn btn-primary" onClick={() => join(m._id)}>
                      Request to join
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
