import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { SPORTS, errorMessage } from '../api';

export default function CreateMatch() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    title: '',
    sport: SPORTS[0],
    date: '',
    time: '',
    location: '',
    playersNeeded: 2,
    description: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/matches', { ...form, playersNeeded: Number(form.playersNeeded) });
      navigate('/my-matches');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Create Match</h1>
        <p>Tell players when and where you are playing. They can then send you a request to join.</p>
      </header>

      <section className="panel">
        <form className="form-grid" onSubmit={onSubmit}>
          {error && <div className="alert alert-error full">{error}</div>}

          <label className="full">
            Match title
            <input
              name="title"
              placeholder="e.g. Sunday morning 5-a-side"
              value={form.title}
              onChange={onChange}
              required
            />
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
            Players needed
            <input
              type="number"
              name="playersNeeded"
              min="1"
              max="50"
              value={form.playersNeeded}
              onChange={onChange}
              required
            />
          </label>
          <label>
            Date
            <input type="date" name="date" min={today} value={form.date} onChange={onChange} required />
          </label>
          <label>
            Time
            <input type="time" name="time" value={form.time} onChange={onChange} required />
          </label>
          <label className="full">
            Location
            <input
              name="location"
              placeholder="Ground or court name, and area"
              value={form.location}
              onChange={onChange}
              required
            />
          </label>
          <label className="full">
            Notes
            <textarea
              name="description"
              rows="3"
              placeholder="Skill level, what to bring, cost split…"
              value={form.description}
              onChange={onChange}
            />
          </label>
          <div className="full">
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create match'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
