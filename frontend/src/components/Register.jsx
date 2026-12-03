import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');

    setLoading(true);
    try {
      const { name, email, password } = form;
      const { data } = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-side">
        <h1>Your next game is one request away.</h1>
        <p>Create a free account to add players, host matches and manage join requests.</p>
      </section>

      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={onSubmit}>
          <h2>Create account</h2>
          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <label>
            Full name
            <input name="name" value={form.name} onChange={onChange} required autoComplete="name" />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={onChange} required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              minLength={6}
              required
              autoComplete="new-password"
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              name="confirm"
              value={form.confirm}
              onChange={onChange}
              required
              autoComplete="new-password"
            />
          </label>

          <button className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account…' : 'Sign up'}
          </button>
          <p className="auth-switch">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
