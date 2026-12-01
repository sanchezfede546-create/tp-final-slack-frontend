import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createChannel,
  deleteChannel,
  listChannels,
  updateChannel,
} from '../api/channels.api';
import { getErrorMessage } from '../api/http';
import { unwrapItem, unwrapList } from '../api/unwrap';
import { deleteWorkspace, getWorkspace, updateWorkspace } from '../api/workspaces.api';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

export default function WorkspaceDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState(null);
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [editingWs, setEditingWs] = useState(false);
  const [wsForm, setWsForm] = useState({ name: '', description: '' });
  const [newChannel, setNewChannel] = useState('');
  const [editingChannelId, setEditingChannelId] = useState(null);
  const [editingChannelName, setEditingChannelName] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getWorkspace(id), listChannels(id)])
      .then(([wsData, chData]) => {
        if (!active) return;
        setWorkspace(unwrapItem(wsData, 'workspace'));
        setChannels(unwrapList(chData, 'channels'));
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
  }, [id, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  const run = async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const ownerId = workspace?.owner?._id || workspace?.owner;
  const isOwner = ownerId === user.id;

  const startEditWs = () => {
    setWsForm({ name: workspace.name, description: workspace.description || '' });
    setEditingWs(true);
  };

  const saveWs = (e) => {
    e.preventDefault();
    run(async () => {
      await updateWorkspace(id, wsForm);
      setEditingWs(false);
      reload();
    });
  };

  const removeWs = () => {
    if (!window.confirm('¿Borrar este workspace? Se borran también sus canales y mensajes.')) return;
    run(async () => {
      await deleteWorkspace(id);
      navigate('/workspaces');
    });
  };

  const addChannel = (e) => {
    e.preventDefault();
    run(async () => {
      await createChannel({ name: newChannel, workspace: id });
      setNewChannel('');
      reload();
    });
  };

  const startEditChannel = (ch) => {
    setEditingChannelId(ch._id);
    setEditingChannelName(ch.name);
  };

  const saveChannel = (e, chId) => {
    e.preventDefault();
    run(async () => {
      await updateChannel(chId, { name: editingChannelName });
      setEditingChannelId(null);
      reload();
    });
  };

  const removeChannel = (ch) => {
    if (!window.confirm(`¿Borrar el canal "${ch.name}" y todos sus mensajes?`)) return;
    run(async () => {
      await deleteChannel(ch._id);
      reload();
    });
  };

  if (loading) {
    return (
      <main className="container">
        <p className="center-text">Cargando...</p>
      </main>
    );
  }

  if (!workspace) {
    return (
      <main className="container">
        <div className="alert alert-error">{error || 'Workspace no encontrado'}</div>
        <p>
          <Link to="/workspaces">← Volver a workspaces</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="container">
      <Topbar title={workspace.name} backTo="/workspaces" backLabel="Workspaces" />

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        {editingWs ? (
          <form className="form form-inline" onSubmit={saveWs}>
            <input
              value={wsForm.name}
              onChange={(e) => setWsForm({ ...wsForm, name: e.target.value })}
              placeholder="Nombre"
              required
            />
            <input
              value={wsForm.description}
              onChange={(e) => setWsForm({ ...wsForm, description: e.target.value })}
              placeholder="Descripción"
            />
            <button className="btn" type="submit">
              Guardar
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => setEditingWs(false)}
            >
              Cancelar
            </button>
          </form>
        ) : (
          <div className="panel-row">
            <div>
              <p className="muted">{workspace.description || 'Sin descripción'}</p>
              {workspace.owner?.name && (
                <span className="badge">Dueño: {workspace.owner.name}</span>
              )}
            </div>
            {isOwner && (
              <div className="actions">
                <button className="btn btn-secondary btn-small" onClick={startEditWs}>
                  Editar
                </button>
                <button className="btn btn-danger btn-small" onClick={removeWs}>
                  Borrar
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Canales</h2>

        {isOwner ? (
          <form className="form form-inline" onSubmit={addChannel}>
            <input
              value={newChannel}
              onChange={(e) => setNewChannel(e.target.value)}
              placeholder="Nombre del nuevo canal"
              required
            />
            <button className="btn" type="submit">
              Crear canal
            </button>
          </form>
        ) : (
          <p className="muted">Solo el dueño del workspace puede crear y editar canales.</p>
        )}

        {channels.length === 0 ? (
          <p className="center-text">Este workspace todavía no tiene canales.</p>
        ) : (
          <ul className="list">
            {channels.map((ch) => (
              <li key={ch._id} className="list-item">
                {editingChannelId === ch._id ? (
                  <form className="form form-inline" onSubmit={(e) => saveChannel(e, ch._id)}>
                    <input
                      value={editingChannelName}
                      onChange={(e) => setEditingChannelName(e.target.value)}
                      required
                    />
                    <button className="btn btn-small" type="submit">
                      Guardar
                    </button>
                    <button
                      className="btn btn-secondary btn-small"
                      type="button"
                      onClick={() => setEditingChannelId(null)}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <>
                    <Link to={`/channels/${ch._id}`}># {ch.name}</Link>
                    {isOwner && (
                      <div className="actions">
                        <button
                          className="btn btn-secondary btn-small"
                          onClick={() => startEditChannel(ch)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() => removeChannel(ch)}
                        >
                          Borrar
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}