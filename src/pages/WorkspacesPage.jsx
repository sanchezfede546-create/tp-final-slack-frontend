import { useAuth } from '../context/AuthContext';

export default function WorkspacesPage() {
  const { user, logout } = useAuth();

  return (
    <main className="container">
      <header className="topbar">
        <h1>Workspaces</h1>
        <div className="topbar-user">
          <span>Hola, {user.name}</span>
          <button className="btn btn-secondary" onClick={logout}>
            Salir
          </button>
        </div>
      </header>
      <p>Acá van a aparecer tus workspaces.</p>
    </main>
  );
}