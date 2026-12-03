import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage, formatDate } from '../api';

export default function JoinRequests() {
  const [tab, setTab] = useState('received');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([api.get('/requests/received'), api.get('/requests/sent')]);
      setReceived(r.data);
      setSent(s.data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const respond = async (id, status) => {
    setError('');
    try {
      await api.put(`/requests/${id}`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const cancel = async (id) => {
    setError('');
    try {
      await api.delete(`/requests/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const pending = received.filter((r) => r.status === 'pending').length;

  return (
    <>
      <header className="page-head">
        <h1>Join Requests</h1>
        <p>Answer players who want to join your matches, and track the requests you sent.</p>
      </header>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'received'} className={tab === 'received' ? 'on' : ''} onClick={() => setTab('received')}>
          Received{pending > 0 && <span className="count">{pending}</span>}
        </button>
        <button role="tab" aria-selected={tab === 'sent'} className={tab === 'sent' ? 'on' : ''} onClick={() => setTab('sent')}>
          Sent
        </button>
      </div>

      <section className="panel">
        {error && <div className="alert alert-error">{error}</div>}

        {tab === 'received' &&
          (received.length === 0 ? (
            <p className="empty">No one has asked to join your matches yet.</p>
          ) : (
            <ul className="list">
              {received.map((r) => (
                <li className="row" key={r._id}>
                  <div className="row-main">
                    <h3>{r.requester?.name}</h3>
                    <p className="meta">
                      wants to join <strong>{r.match?.title}</strong> ({r.match?.sport})
                    </p>
                    <p className="meta">
                      {r.match && `${formatDate(r.match.date)} at ${r.match.time} · ${r.match.location}`}
                    </p>
                    {r.message && <p className="desc">“{r.message}”</p>}
                  </div>
                  <div className="row-action">
                    {r.status === 'pending' ? (
                      <>
                        <button className="btn btn-primary" onClick={() => respond(r._id, 'accepted')}>
                          Accept
                        </button>
                        <button className="btn btn-danger" onClick={() => respond(r._id, 'rejected')}>
                          Decline
                        </button>
                      </>
                    ) : (
                      <span className={`badge badge-${r.status}`}>{r.status}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ))}

        {tab === 'sent' &&
          (sent.length === 0 ? (
            <p className="empty">You have not asked to join any match. Find one on the Dashboard.</p>
          ) : (
            <ul className="list">
              {sent.map((r) => (
                <li className="row" key={r._id}>
                  <div className="row-main">
                    <h3>{r.match?.title || 'Match removed'}</h3>
                    <p className="meta">
                      {r.match && (
                        <>
                          <span className="tag">{r.match.sport}</span>
                          {formatDate(r.match.date)} at {r.match.time} · {r.match.location}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="row-action">
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                    {r.status === 'pending' && (
                      <button className="btn btn-ghost-dark" onClick={() => cancel(r._id)}>
                        Cancel
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ))}
      </section>
    </>
  );
}
