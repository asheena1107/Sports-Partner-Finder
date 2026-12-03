import { useCallback, useEffect, useState } from 'react';
import api, { SPORTS, errorMessage } from '../api';

const empty = { name: '', age: '', sport: SPORTS[0], skillLevel: 'Beginner', city: '', phone: '', availability: '' };

export default function AddPlayer() {
  const myId = JSON.parse(localStorage.getItem('user') || '{}').id;
  const [form, setForm] = useState(empty);
  const [players, setPlayers] = useState([]);
  const [filter, setFilter] = useState({ sport: '', city: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/players', { params: filter });
      setPlayers(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/players', form);
      setForm(empty);
      setNotice('Player added.');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Remove this player?')) return;
    try {
      await api.delete(`/players/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Add Player</h1>
        <p>Add a player who is looking for a game, so others can find them.</p>
      </header>

      <section className="panel">
        <form className="form-grid" onSubmit={onSubmit}>
          {error && <div className="alert alert-error full">{error}</div>}
          {notice && <div className="alert alert-ok full">{notice}</div>}

          <label>
            Player name
            <input name="name" value={form.name} onChange={onChange} required />
          </label>
          <label>
            Age
            <input type="number" name="age" min="5" max="90" value={form.age} onChange={onChange} />
          </label>
          <label>
            Sport
            <select name="sport" value={form.sport} onChange={onChange}>
              {SPORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Skill level
            <select name="skillLevel" value={form.skillLevel} onChange={onChange}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>
          <label>
            City
            <input name="city" value={form.city} onChange={onChange} required />
          </label>
          <label>
            Phone
            <input name="phone" value={form.phone} onChange={onChange} />
          </label>
          <label className="full">
            Usually available
            <input
              name="availability"
              placeholder="e.g. Weekday evenings, Sunday mornings"
              value={form.availability}
              onChange={onChange}
            />
          </label>
          <div className="full">
            <button className="btn btn-primary">Add player</button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Players</h2>
          <div className="filters">
            <select
              value={filter.sport}
              onChange={(e) => setFilter({ ...filter, sport: e.target.value })}
              aria-label="Filter by sport"
            >
              <option value="">All sports</option>
              {SPORTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <input
              placeholder="Search city"
              value={filter.city}
              onChange={(e) => setFilter({ ...filter, city: e.target.value })}
              aria-label="Search by city"
            />
          </div>
        </div>

        {players.length === 0 ? (
          <p className="empty">No players found. Add the first one using the form above.</p>
        ) : (
          <ul className="list">
            {players.map((p) => (
              <li className="row" key={p._id}>
                <div className="row-main">
                  <h3>
                    {p.name}
                    {p.age ? `, ${p.age}` : ''}
                  </h3>
                  <p className="meta">
                    <span className="tag">{p.sport}</span>
                    {p.skillLevel} · {p.city}
                  </p>
                  {(p.phone || p.availability) && (
                    <p className="meta">
                      {p.phone}
                      {p.phone && p.availability ? ' · ' : ''}
                      {p.availability}
                    </p>
                  )}
                </div>
                {p.addedBy?._id === myId && (
                  <div className="row-action">
                    <button className="btn btn-danger" onClick={() => remove(p._id)}>
                      Remove
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
