import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { unwrapList } from '../api/unwrap';
import { getErrorMessage } from '../api/http';
import { createWorkspace, listWorkspaces } from '../api/workspaces.api';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

export default function WorkspacesPage() {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState({ name: '', description: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    listWorkspaces()
      .then((data) => {
        if (active) setWorkspaces(unwrapList(data, 'workspaces'));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await createWorkspace(form);
      setForm({ name: '', description: '' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="container">
      <Topbar title="Workspaces" />

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <h2>Nuevo workspace</h2>
        <form className="form form-inline" onSubmit={handleCreate}>
          <input
            name="name"
            placeholder="Nombre"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="description"
            placeholder="Descripción (opcional)"
            value={form.description}
            onChange={handleChange}
          />
          <button className="btn" type="submit" disabled={sending}>
            {sending ? 'Creando...' : 'Crear'}
          </button>
        </form>
      </section>

      {loading ? (
        <p className="center-text">Cargando...</p>
      ) : workspaces.length === 0 ? (
        <p className="center-text">Todavía no hay workspaces. ¡Creá el primero!</p>
      ) : (
        <div className="grid">
          {workspaces.map((ws) => (
            <Link key={ws._id} to={`/workspaces/${ws._id}`} className="card">
              <h3>{ws.name}</h3>
              <p className="muted">{ws.description || 'Sin descripción'}</p>
              {ws.owner && (
                <span className="badge">
                  Dueño: {ws.owner.name}
                  {ws.owner._id === user.id ? ' (vos)' : ''}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}