
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ShieldCheck,
  Users,
  CalendarDays,
  BookPlus,
  LogOut,
  Bell,
  CircleUserRound
} from 'lucide-react';

import AdminLibros from '../components/AdminLibros';
import AdminPrestamos from '../components/AdminPrestamos';
import AdminUsuarios from '../components/AdminUsuarios';
import './Dashboard.css';

const secciones = [
  { nombre: 'Registrar / Editar Libro', icono: BookPlus },
  { nombre: 'Préstamos Activos', icono: CalendarDays },
  { nombre: 'Gestión de Usuarios', icono: Users }
];

export default function Dashboard() {
  const [seccion, setSeccion] = useState(0);
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-layout">

      <aside className="admin-menu">
        <h3 className="admin-brand">
          <BookOpen size={27} />
          Biblioteca Universitaria
        </h3>

        <Link to="/dashboard" className="activo">
          <ShieldCheck size={19} />
          Administrador
        </Link>

        <button onClick={cerrarSesion}>
          <LogOut size={19} />
          Cerrar sesión
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h2>
            <ShieldCheck size={26} />
            Panel de Administrador
          </h2>

          <div className="admin-user">
            <Bell size={21} />
            <CircleUserRound size={25} />
            <span>Administrador · ADMIN</span>
          </div>
        </header>

        <nav className="admin-tabs">
          {secciones.map(({ nombre, icono: Icono }, i) => (
            <button
              key={nombre}
              className={seccion === i ? 'activo' : ''}
              onClick={() => setSeccion(i)}
            >
              <Icono size={18} />
              {nombre}
            </button>
          ))}
        </nav>

        {seccion === 0 ? (
          <AdminLibros />
        ) : seccion === 1 ? (
          <AdminPrestamos />
        ) : (
          <AdminUsuarios />
        )}
      </main>

    </div>
  );
}
