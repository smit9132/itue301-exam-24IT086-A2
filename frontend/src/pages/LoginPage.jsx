import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const data = await apiRequest(path, {
        method: 'POST',
        body: JSON.stringify(
          mode === 'login'
            ? { email: form.email, password: form.password }
            : {
                name: form.name,
                email: form.email,
                password: form.password,
                phone: form.phone,
              }
        ),
      });

      if (mode === 'register') {
        setMode('login');
        setError('Account created. Sign in with your new credentials.');
      } else {
        login(data);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book', {
          replace: true,
        });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <p className="eyebrow">Care, made simple</p>
        <h1>Your next appointment, without the waiting room.</h1>
        <p>
          Find a clinician, choose a time that works, and keep every visit in
          one place.
        </p>
        <div className="trust-note">
          <span aria-hidden="true">✓</span>
          Secure patient access
        </div>
      </div>
      <div className="panel auth-panel">
        <div className="tab-row" role="tablist" aria-label="Account action">
          <button
            className={mode === 'login' ? 'tab active' : 'tab'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            role="tab"
            aria-selected={mode === 'login'}
          >
            Sign in
          </button>
          <button
            className={mode === 'register' ? 'tab active' : 'tab'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            role="tab"
            aria-selected={mode === 'register'}
          >
            Create account
          </button>
        </div>
        <h2>{mode === 'login' ? 'Welcome back' : 'Join MediSlot'}</h2>
        <p className="muted">
          {mode === 'login'
            ? 'Sign in to manage your clinic appointments.'
            : 'Patient accounts only. Your role is assigned securely.'}
        </p>
        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>
                Full name
                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  autoComplete="name"
                  required
                />
              </label>
              <label>
                Phone (optional)
                <input
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength="10"
                  autoComplete="tel"
                />
              </label>
            </>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              minLength="8"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
          </label>
          {error && (
            <p className="inline-message" role="alert">
              {error}
            </p>
          )}
          <button className="button button-primary full-width" disabled={submitting}>
            {submitting
              ? 'Please wait…'
              : mode === 'login'
                ? 'Sign in'
                : 'Create patient account'}
          </button>
        </form>
        <p className="auth-footnote">
          Need help? Ask your clinic administrator.
        </p>
        <Link className="visually-hidden" to="/">
          Home
        </Link>
      </div>
    </section>
  );
}
