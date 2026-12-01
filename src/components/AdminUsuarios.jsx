
import { useEffect, useState } from 'react';
import { Users, Search, UserX, UserCheck } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(null);
  const [mensaje, setMensaje] = useState('');

  const usuarioActual = JSON.parse(
    localStorage.getItem('usuario') || '{}'
  );

  useEffect(() => {
    apiRequest('/api/users')
      .then(setUsuarios)
      .catch(e => setMensaje(e.message))
      .finally(() => setCargando(false));
  }, []);

  // CAMBIAR ROL
  const cambiarRol = async (usuario, rol) => {
    if (rol === usuario.rol) return;

    if (String(usuario.id) === String(usuarioActual.id)) {
      return;
    }

    if (!window.confirm(
      `¿Cambiar el rol de ${usuario.nombre} a ${rol}?`
    )) {
      return;
    }

    try {
      setProcesando(usuario.id);
      setMensaje('');

      await apiRequest(`/api/users/${usuario.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ rol })
      });

      setUsuarios(actuales =>
        actuales.map(u =>
          u.id === usuario.id ? { ...u, rol } : u
        )
      );

      setMensaje('Rol actualizado correctamente.');
    } catch (e) {
      setMensaje(e.message);
    } finally {
      setProcesando(null);
    }
  };

  // ACTIVAR O DESACTIVAR USUARIO
  const cambiarEstado = async (usuario) => {
    // Proteger la cuenta del administrador actual
    if (String(usuario.id) === String(usuarioActual.id)) {
      setMensaje('No puedes desactivar tu propia cuenta.');
      return;
    }

    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? 'reactivar' : 'desactivar';

    const confirmar = window.confirm(
      `¿Estás seguro de ${accion} a ${usuario.nombre}?`
    );

    if (!confirmar) return;

    try {
      setProcesando(usuario.id);
      setMensaje('');

      await apiRequest(`/api/users/${usuario.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          activo: nuevoEstado
        })
      });

      setUsuarios(actuales =>
        actuales.map(u =>
          u.id === usuario.id
            ? { ...u, activo: nuevoEstado }
            : u
        )
      );

      setMensaje(
        nuevoEstado
          ? 'Usuario reactivado correctamente.'
          : 'Usuario desactivado correctamente.'
      );

    } catch (e) {
      setMensaje(e.message);
    } finally {
      setProcesando(null);
    }
  };

  // BUSCADOR Y FILTRO
  const filtrados = usuarios.filter(u => {
    const coincideBusqueda = [
      u.nombre,
      u.matricula,
      u.email
    ].some(valor =>
      String(valor ?? '')
        .toLowerCase()
        .includes(busqueda.toLowerCase().trim())
    );

    const coincideEstado =
      filtroEstado === 'todos' ||
      (filtroEstado === 'activos' && u.activo === true) ||
      (filtroEstado === 'inactivos' && u.activo === false);

    return coincideBusqueda && coincideEstado;
  });

  return (
    <section className="admin-panel">

      <div className="usuarios-encabezado">
        <div>
          <h3>
            <Users size={22} />
            Gestión de Usuarios
          </h3>
          <p>
            Administra los usuarios del sistema y sus permisos.
          </p>
        </div>

        <div className="usuarios-controles">
          <div className="usuarios-buscador">
            <Search size={18} />
            <input
              placeholder="Buscar por nombre o matrícula..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          <select
            className="usuarios-filtro-estado"
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
            aria-label="Filtrar usuarios por estado"
          >
            <option value="todos">Todos</option>
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
          </select>
        </div>
      </div>

      {mensaje && (
        <p className="usuarios-mensaje" role="status">
          {mensaje}
        </p>
      )}

      {cargando ? (
        <p>Cargando usuarios...</p>
      ) : (
        <div className="usuarios-tabla">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Matrícula</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filtrados.map(u => {
                const esMiCuenta =
                  String(u.id) === String(usuarioActual.id);

                return (
                  <tr key={u.id}>
                    <td>{u.nombre}</td>
                    <td>{u.matricula}</td>
                    <td>{u.email}</td>

                    <td>
                      <select
                        value={u.rol}
                        disabled={
                          procesando !== null || esMiCuenta
                        }
                        onChange={e =>
                          cambiarRol(u, e.target.value)
                        }
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>

                    <td>
                      <span
                        className={
                          u.activo
                            ? 'usuario-activo'
                            : 'usuario-inactivo'
                        }
                      >
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td>
                      {esMiCuenta ? (
                        <span className="usuario-protegido">
                          Tu cuenta
                        </span>
                      ) : (
                        <button
                          type="button"
                          className={
                            u.activo
                              ? 'usuario-boton-desactivar'
                              : 'usuario-boton-reactivar'
                          }
                          disabled={procesando !== null}
                          onClick={() => cambiarEstado(u)}
                        >
                          {u.activo ? (
                            <>
                              <UserX size={16} />
                              Desactivar
                            </>
                          ) : (
                            <>
                              <UserCheck size={16} />
                              Reactivar
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtrados.length === 0 && (
            <p>No se encontraron usuarios.</p>
          )}
        </div>
      )}
    </section>
  );
}
