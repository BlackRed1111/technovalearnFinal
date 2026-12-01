
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { obtenerEstudiantesDocente } from "../services/docenteService";
import "../styles/DocenteEstudiantes.css";

function obtenerFecha(fecha) {
  if (!fecha) return "No disponible";

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return "No disponible";
  }

  return valor.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function obtenerIniciales(nombre) {
  if (!nombre) return "ES";

  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(parte => parte.charAt(0).toUpperCase())
    .join("");
}

function normalizar(valor) {
  return String(valor || "").toLowerCase().trim();
}

export default function DocenteEstudiantes() {
  const { usuario } = useAuth();

  const [estudiantes, setEstudiantes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizando, setActualizando] = useState(false);

  const docenteID = usuario?.UsuarioID ?? usuario?.usuarioID;

  async function cargarEstudiantes(esActualizacion = false) {
    if (!docenteID) {
      setError("No se pudo identificar la cuenta del docente.");
      setCargando(false);
      return;
    }

    try {
      if (esActualizacion) {
        setActualizando(true);
      } else {
        setCargando(true);
      }

      setError("");

      const resultado = await obtenerEstudiantesDocente(docenteID);

      setEstudiantes(
        Array.isArray(resultado.estudiantes)
          ? resultado.estudiantes
          : []
      );

    } catch (err) {
      setError(
        err.message || "Ocurrió un error al cargar los estudiantes."
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }

  useEffect(() => {
    cargarEstudiantes();
  }, [docenteID]);

  // Estudiantes únicos: un mismo estudiante puede estar en varios cursos.
  const totalEstudiantesUnicos = useMemo(() => {
    return new Set(
      estudiantes.map(estudiante => estudiante.UsuarioID)
    ).size;
  }, [estudiantes]);

  const cursosUnicos = useMemo(() => {
    return new Set(
      estudiantes.map(estudiante => estudiante.CursoID)
    ).size;
  }, [estudiantes]);

  const inscripcionesActivas = useMemo(() => {
    return estudiantes.filter(
      estudiante =>
        normalizar(estudiante.EstadoInscripcion) === "activa"
    ).length;
  }, [estudiantes]);

  const inscripcionesFinalizadas = useMemo(() => {
    return estudiantes.filter(
      estudiante =>
        normalizar(estudiante.EstadoInscripcion) === "finalizada"
    ).length;
  }, [estudiantes]);

  const estudiantesFiltrados = useMemo(() => {
    return estudiantes.filter(estudiante => {
      const coincideBusqueda =
        normalizar(estudiante.NombreEstudiante).includes(normalizar(busqueda)) ||
        normalizar(estudiante.Correo).includes(normalizar(busqueda)) ||
        normalizar(estudiante.NombreCurso).includes(normalizar(busqueda));

      const coincideEstado =
        filtroEstado === "TODOS" ||
        normalizar(estudiante.EstadoInscripcion) ===
          normalizar(filtroEstado);

      return coincideBusqueda && coincideEstado;
    });
  }, [estudiantes, busqueda, filtroEstado]);

  if (cargando) {
    return (
      <div className="doc-est-page">
        <div className="doc-est-loading">
          <div className="doc-est-spinner"></div>
          <p>Cargando estudiantes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="doc-est-page">

      {/* ENCABEZADO */}
      <header className="doc-est-header">
        <div>
          <span className="doc-est-eyebrow">
            GESTIÓN ACADÉMICA
          </span>

          <h1>Mis estudiantes</h1>

          <p>
            Consulta los estudiantes inscritos en tus cursos
            y revisa su progreso académico.
          </p>
        </div>

        <button
          className="doc-est-refresh"
          onClick={() => cargarEstudiantes(true)}
          disabled={actualizando}
        >
          <span>{actualizando ? "↻" : "⟳"}</span>
          {actualizando ? "Actualizando..." : "Actualizar"}
        </button>
      </header>

      {/* ERROR */}
      {error && (
        <div className="doc-est-error">
          <span>!</span>
          <p>{error}</p>
          <button onClick={() => cargarEstudiantes()}>
            Reintentar
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section className="doc-est-stats">

        <article className="doc-est-stat">
          <div className="doc-est-stat-icon purple">
            ♙
          </div>

          <div>
            <span>Estudiantes</span>
            <strong>{totalEstudiantesUnicos}</strong>
            <small>Estudiantes únicos inscritos</small>
          </div>
        </article>

        <article className="doc-est-stat">
          <div className="doc-est-stat-icon blue">
            ▣
          </div>

          <div>
            <span>Mis cursos</span>
            <strong>{cursosUnicos}</strong>
            <small>Cursos con inscripciones</small>
          </div>
        </article>

        <article className="doc-est-stat">
          <div className="doc-est-stat-icon green">
            ✓
          </div>

          <div>
            <span>Inscripciones activas</span>
            <strong>{inscripcionesActivas}</strong>
            <small>Estudiantes en formación</small>
          </div>
        </article>

        <article className="doc-est-stat">
          <div className="doc-est-stat-icon orange">
            ★
          </div>

          <div>
            <span>Cursos finalizados</span>
            <strong>{inscripcionesFinalizadas}</strong>
            <small>Inscripciones completadas</small>
          </div>
        </article>

      </section>

      {/* LISTADO */}
      <section className="doc-est-content">

        <div className="doc-est-section-header">
          <div>
            <h2>Directorio de estudiantes</h2>
            <p>
              Consulta la información y el avance de cada inscripción.
            </p>
          </div>

          <span className="doc-est-count">
            {estudiantesFiltrados.length} registros
          </span>
        </div>

        {/* FILTROS */}
        <div className="doc-est-filters">

          <div className="doc-est-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Buscar por estudiante, correo o curso..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
            />
          </div>

          <select
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="ACTIVA">Activos</option>
            <option value="FINALIZADA">Finalizados</option>
          </select>

        </div>

        {/* TABLA */}
        {estudiantesFiltrados.length > 0 ? (

          <div className="doc-est-table-container">
            <table className="doc-est-table">

              <thead>
                <tr>
                  <th>ESTUDIANTE</th>
                  <th>CURSO</th>
                  <th>INSCRIPCIÓN</th>
                  <th>PROGRESO</th>
                  <th>FECHA DE INSCRIPCIÓN</th>
                </tr>
              </thead>

              <tbody>
                {estudiantesFiltrados.map((estudiante, index) => {
                  const avance = Math.min(
                    100,
                    Math.max(
                      0,
                      Number(estudiante.PorcentajeAvance) || 0
                    )
                  );

                  const finalizada =
                    normalizar(estudiante.EstadoInscripcion) ===
                    "finalizada";

                  return (
                    <tr
                      key={`${estudiante.InscripcionID}-${index}`}
                    >

                      <td>
                        <div className="doc-est-person">
                          <div className="doc-est-avatar">
                            {obtenerIniciales(
                              estudiante.NombreEstudiante
                            )}
                          </div>

                          <div>
                            <strong>
                              {estudiante.NombreEstudiante}
                            </strong>

                            <span>
                              {estudiante.Correo}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="doc-est-course">
                          <strong>{estudiante.NombreCurso}</strong>
                          <span>
                            {estudiante.CategoriaCurso || "Sin categoría"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`doc-est-status ${
                            finalizada ? "completed" : "active"
                          }`}
                        >
                          {finalizada ? "Finalizada" : "Activa"}
                        </span>
                      </td>

                      <td>
                        <div className="doc-est-progress">
                          <div className="doc-est-progress-info">
                            <strong>{avance.toFixed(0)}%</strong>
                          </div>

                          <div className="doc-est-progress-track">
                            <div
                              className={`doc-est-progress-fill ${
                                finalizada ? "finished" : ""
                              }`}
                              style={{ width: `${avance}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="doc-est-date">
                          {obtenerFecha(estudiante.FechaInscripcion)}
                        </span>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>

        ) : (

          <div className="doc-est-empty">
            <div className="doc-est-empty-icon">♙</div>

            <h3>
              {estudiantes.length === 0
                ? "Todavía no tienes estudiantes"
                : "No se encontraron resultados"}
            </h3>

            <p>
              {estudiantes.length === 0
                ? "Cuando los estudiantes se inscriban en tus cursos, aparecerán aquí."
                : "Prueba con otro nombre, correo, curso o estado."}
            </p>

            {(busqueda || filtroEstado !== "TODOS") && (
              <button
                onClick={() => {
                  setBusqueda("");
                  setFiltroEstado("TODOS");
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>

        )}

      </section>

    </div>
  );
}
