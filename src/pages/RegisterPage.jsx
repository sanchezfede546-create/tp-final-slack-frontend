import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { registerUser } from '../api/auth.api';
import { getErrorMessage } from '../api/http';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);

  if (user) return <Navigate to="/workspaces" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const data = await registerUser(form);
      setSuccess(data.message);
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Crear cuenta</h1>
        <p className="subtitle">Registrate para armar tus workspaces</p>

        {success ? (
          <>
            <div className="alert alert-success">{success}</div>
            <p className="auth-footer">
              Cuando verifiques tu email, <Link to="/login">iniciá sesión</Link>
            </p>
          </>
        ) : (
          <>
            <form className="form" onSubmit={handleSubmit}>
              {error && <div className="alert alert-error">{error}</div>}

              <label className="field">
                Nombre
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </label>

              <label className="field">
                Email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="field">
                Contraseña
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <span className="hint">Mínimo 8 caracteres, con letras y números</span>
              </label>

              <button className="btn" type="submit" disabled={sending}>
                {sending ? 'Creando cuenta...' : 'Registrarme'}
              </button>
            </form>

            <p className="auth-footer">
              ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}