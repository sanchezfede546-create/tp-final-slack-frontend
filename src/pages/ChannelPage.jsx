import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getChannel } from '../api/channels.api';
import { getErrorMessage } from '../api/http';
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessage,
} from '../api/messages.api';
import { unwrapItem, unwrapList } from '../api/unwrap';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

const formatDate = (iso) =>
  new Date(iso).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });

export default function ChannelPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    let active = true;
    getChannel(id)
      .then((data) => {
        if (active) setChannel(unwrapItem(data, 'channel'));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Carga los mensajes y los refresca cada 5 segundos
  useEffect(() => {
    let active = true;
    const load = () =>
      listMessages(id)
        .then((data) => {
          if (!active) return;
          setMessages(unwrapList(data, 'messages'));
          setError('');
        })
        .catch((err) => {
          if (active) setError(getErrorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });

    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, reloadKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const reload = () => setReloadKey((k) => k + 1);

  const run = async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    await run(async () => {
      await createMessage({ content, channel: id });
      setContent('');
      reload();
    });
    setSending(false);
  };

  const startEdit = (m) => {
    setEditingId(m._id);
    setEditingContent(m.content);
  };

  const saveEdit = (e, messageId) => {
    e.preventDefault();
    run(async () => {
      await updateMessage(messageId, { content: editingContent });
      setEditingId(null);
      reload();
    });
  };

  const removeMessage = (messageId) => {
    if (!window.confirm('¿Borrar este mensaje?')) return;
    run(async () => {
      await deleteMessage(messageId);
      reload();
    });
  };

  const workspaceId = channel?.workspace?._id;

  return (
    <main className="container">
      <Topbar
        title={`# ${channel?.name || 'Canal'}`}
        backTo={workspaceId ? `/workspaces/${workspaceId}` : '/workspaces'}
        backLabel={channel?.workspace?.name || 'Workspaces'}
      />

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        {loading ? (
          <p className="center-text">Cargando...</p>
        ) : messages.length === 0 ? (
          <p className="center-text">Todavía no hay mensajes. ¡Escribí el primero!</p>
        ) : (
          <ul className="messages">
            {messages.map((m) => {
              const mine = m.author?._id === user.id;
              return (
                <li key={m._id} className={`message ${mine ? 'message-mine' : ''}`}>
                  <div className="message-head">
                    <strong>{m.author?.name || 'Usuario'}</strong>
                    <span className="muted">
                      {formatDate(m.createdAt)}
                      {m.updatedAt !== m.createdAt ? ' · editado' : ''}
                    </span>
                  </div>

                  {editingId === m._id ? (
                    <form className="form form-inline" onSubmit={(e) => saveEdit(e, m._id)}>
                      <input
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        required
                      />
                      <button className="btn btn-small" type="submit">
                        Guardar
                      </button>
                      <button
                        className="btn btn-secondary btn-small"
                        type="button"
                        onClick={() => setEditingId(null)}
                      >
                        Cancelar
                      </button>
                    </form>
                  ) : (
                    <p className="message-body">{m.content}</p>
                  )}

                  {mine && editingId !== m._id && (
                    <div className="actions">
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => startEdit(m)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => removeMessage(m._id)}
                      >
                        Borrar
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
            <li ref={bottomRef} />
          </ul>
        )}

        <form className="form form-inline" onSubmit={handleSend}>
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escribí un mensaje..."
            required
          />
          <button className="btn" type="submit" disabled={sending}>
            Enviar
          </button>
        </form>
      </section>
    </main>
  );
}