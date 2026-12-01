
import { useEffect, useMemo, useState } from 'react';
import { Search, Pencil } from 'lucide-react';
import { apiRequest } from '../services/api';

const vacio = {
  isbn: '',
  titulo: '',
  autor: '',
  categoria: '',
  stockTotal: ''
};

const POR_PAGINA = 5;

export default function AdminLibros() {
  const [form, setForm] = useState(vacio);
  const [libros, setLibros] = useState([]);
  const [id, setId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const cargarLibros = async () => {
    const datos = await apiRequest('/api/books');

    if (!Array.isArray(datos)) {
      throw new Error('No se pudo obtener la lista de libros.');
    }

    setLibros(datos);
  };

  useEffect(() => {
    cargarLibros()
      .catch(e => setMensaje(e.message))
      .finally(() => setCargando(false));
  }, []);

  const handleChange = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const seleccionarLibro = libro => {
    setId(String(libro.id));

    setForm({
      isbn: libro.isbn ?? '',
      titulo: libro.titulo ?? '',
      autor: libro.autor ?? '',
      categoria: libro.categoria ?? '',
      stockTotal: String(libro.stockTotal ?? '')
    });

    setMensaje('');
  };

  const nuevoLibro = () => {
    setId('');
    setForm(vacio);
    setMensaje('');
  };

  const guardarLibro = async (editar = false) => {
    if (Object.values(form).some(
      valor => String(valor).trim() === ''
    )) {
      setMensaje('Completa todos los campos.');
      return;
    }

    if (
      !Number.isInteger(Number(form.stockTotal)) ||
      Number(form.stockTotal) < 0
    ) {
      setMensaje('Ingresa un stock válido.');
      return;
    }

    try {
      setGuardando(true);
      setMensaje('');

      const datos = editar
        ? {
            titulo: form.titulo,
            autor: form.autor,
            stockTotal: Number(form.stockTotal)
          }
        : {
            ...form,
            stockTotal: Number(form.stockTotal)
          };

      await apiRequest(
        editar ? `/api/books/${id}` : '/api/books',
        {
          method: editar ? 'PUT' : 'POST',
          body: JSON.stringify(datos)
        }
      );

      await cargarLibros();

      if (!editar) {
        setId('');
        setForm(vacio);
        setBusqueda('');
        setPagina(1);
      }

      setMensaje(
        editar
          ? 'Libro actualizado correctamente.'
          : 'Libro registrado correctamente.'
      );

    } catch (e) {
      setMensaje(e.message);
    } finally {
      setGuardando(false);
    }
  };

  // Buscar libros por título, ISBN, autor o categoría
  const librosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return libros.filter(libro =>
      [
        libro.titulo,
        libro.isbn,
        libro.autor,
        libro.categoria
      ].some(valor =>
        String(valor ?? '').toLowerCase().includes(texto)
      )
    );
  }, [libros, busqueda]);

  // Mostrar 5 libros por página
  const totalPaginas = Math.max(
    1,
    Math.ceil(librosFiltrados.length / POR_PAGINA)
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const librosPagina = librosFiltrados.slice(
    (paginaActual - 1) * POR_PAGINA,
    paginaActual * POR_PAGINA
  );

  return (
    <div className="libros-admin libros-admin--compacta">

      {/* IZQUIERDA: FORMULARIO ORIGINAL */}
      <div className="admin-panel">
        <h3>▣ Registrar / Editar Libro</h3>
        <p>
          {id
            ? 'Modifica la información del libro seleccionado.'
            : 'Captura la información del libro en el formulario.'}
        </p>

        <div className="form-libros">
          {[
            ['isbn', 'ISBN'],
            ['titulo', 'Título'],
            ['autor', 'Autor'],
            ['categoria', 'Categoría'],
            ['stockTotal', 'Stock Total']
          ].map(([campo, nombre]) => (
            <label key={campo}>
              {nombre} *
              <input
                name={campo}
                type={campo === 'stockTotal' ? 'number' : 'text'}
                min={campo === 'stockTotal' ? 0 : undefined}
                value={form[campo]}
                onChange={handleChange}
                disabled={
                  !!id &&
                  ['isbn', 'categoria'].includes(campo)
                }
                placeholder={`Ingresa ${nombre.toLowerCase()}`}
              />
            </label>
          ))}
        </div>

        <div className="botones-libros">
          <button
            type="button"
            disabled={guardando || !!id}
            onClick={() => guardarLibro(false)}
          >
            + Guardar libro
          </button>

          <button
            type="button"
            disabled={guardando || !id}
            onClick={() => guardarLibro(true)}
          >
            ✎ Editar libro
          </button>
        </div>

        {mensaje && (
          <p className="admin-libros-mensaje" role="status">
            {mensaje}
          </p>
        )}
      </div>

      {/* DERECHA: TABLA Y BUSCADOR */}
      <div className="admin-panel admin-listado-panel">
        <h3>▣ Lista de Libros</h3>
        <p>Busca un libro y selecciónalo para editarlo.</p>

        <div className="admin-busqueda-compacta">
          <Search size={19} />

          <input
            type="search"
            placeholder="Buscar título, autor o ISBN..."
            aria-label="Buscar libros"
            value={busqueda}
            onChange={e => {
              setBusqueda(e.target.value);
              setPagina(1);
            }}
          />
        </div>

        <div className="admin-listado-contenedor">
          <table className="admin-listado-tabla">
            <thead>
              <tr>
                <th>Libro</th>
                <th>Acción</th>
              </tr>
            </thead>

            <tbody>
              {librosPagina.map(libro => (
                <tr
                  key={libro.id}
                  className={
                    String(libro.id) === id
                      ? 'admin-libro-activo'
                      : ''
                  }
                >
                  <td>
                    <strong>{libro.titulo}</strong>

                    <span className="admin-libro-detalle">
                      {libro.autor}
                    </span>

                    <span className="admin-libro-detalle">
                      ISBN: {libro.isbn}
                    </span>

                    <span className="admin-libro-stock">
                      Stock: {libro.stockTotal}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="admin-listado-editar"
                      onClick={() => seleccionarLibro(libro)}
                    >
                      <Pencil size={14} />
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {cargando && (
            <p className="admin-listado-vacio">
              Cargando libros...
            </p>
          )}

          {!cargando && librosFiltrados.length === 0 && (
            <p className="admin-listado-vacio">
              No se encontraron libros.
            </p>
          )}
        </div>

        <div className="admin-listado-paginacion">
          <span>
            Página {paginaActual} de {totalPaginas}
          </span>

          <div>
            <button
              type="button"
              disabled={paginaActual === 1}
              onClick={() => setPagina(paginaActual - 1)}
            >
              ‹
            </button>

            <button
              type="button"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPagina(paginaActual + 1)}
            >
              ›
            </button>
          </div>
        </div>

        <button
          type="button"
          className="admin-nuevo-libro"
          onClick={nuevoLibro}
        >
          + Nuevo libro
        </button>
      </div>

    </div>
  );
}
