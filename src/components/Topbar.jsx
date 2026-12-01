import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title, backTo, backLabel }) {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div>
        {backTo && (
          <Link className="back-link" to={backTo}>
            ← {backLabel}
          </Link>
        )}
        <h1>{title}</h1>
      </div>
      <div className="topbar-user">
        <span>Hola, {user.name}</span>
        <button className="btn btn-secondary" onClick={logout}>
          Salir
        </button>
      </div>
    </header>
  );
}