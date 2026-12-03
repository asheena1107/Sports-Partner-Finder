import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage, formatDate } from '../api';

export default function MyMatches() {
  const [data, setData] = useState({ created: [], joined: [] });
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/matches/mine');
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    if (!window.confirm('Delete this match? Pending requests will be removed too.')) return;
    try {
      await api.delete(`/matches/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>My Matches</h1>
        <p>Matches you host and matches you have been accepted into.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <div className="panel-head">
          <h2>Hosting</h2>
          <Link className="btn btn-primary" to="/create-match">
            Create match
          </Link>
        </div>
        {data.created.length === 0 ? (
          <p className="empty">You are not hosting any match yet.</p>
        ) : (
          <ul className="list">
            {data.created.map((m) => (
              <li className="row" key={m._id}>
                <div className="row-main">
                  <h3>{m.title}</h3>
                  <p className="meta">
                    <span className="tag">{m.sport}</span>
                    {formatDate(m.date)} at {m.time} · {m.location}
                  </p>
                  <p className="meta">
                    {m.participants.length} of {m.playersNeeded} players confirmed
                    {m.participants.length > 0 && ` (${m.participants.map((p) => p.name).join(', ')})`}
                  </p>
                </div>
                <div className="row-action">
                  <span className={`badge badge-${m.status}`}>{m.status}</span>
                  <button className="btn btn-danger" onClick={() => remove(m._id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Joined</h2>
        </div>
        {data.joined.length === 0 ? (
          <p className="empty">You have not joined any match yet. Request to join one from the Dashboard.</p>
        ) : (
          <ul className="list">
            {data.joined.map((m) => (
              <li className="row" key={m._id}>
                <div className="row-main">
                  <h3>{m.title}</h3>
                  <p className="meta">
                    <span className="tag">{m.sport}</span>
                    {formatDate(m.date)} at {m.time} · {m.location}
                  </p>
                  <p className="meta">Hosted by {m.creator?.name}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
