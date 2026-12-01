
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  obtenerAgendaAprendizajeEstudiante
} from "../services/estudianteService";

import "../styles/EstudianteHorario.css";

const MESES = [
  "enero", "febrero", "marzo", "abril",
  "mayo", "junio", "julio", "agosto",
  "septiembre", "octubre", "noviembre", "diciembre"
];

const DIAS = [
  "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"
];

function convertirFecha(valor) {
  if (!valor) return null;

  const fecha = new Date(valor);

  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function claveFecha(fecha) {
  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, "0"),
    String(fecha.getDate()).padStart(2, "0")
  ].join("-");
}

function mismaFecha(a, b) {
  return claveFecha(a) === claveFecha(b);
}

function sumarDias(fecha, cantidad) {
  const resultado = new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate()
  );

  resultado.setDate(resultado.getDate() + cantidad);

  return resultado;
}

function obtenerFechaAgenda(evaluacion) {
  return convertirFecha(
    evaluacion.fechaFin || evaluacion.fechaInicio
  );
}

function formatoFecha(valor) {
  const fecha = convertirFecha(valor);

  if (!fecha) return "Sin fecha definida";

  return fecha.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatoHora(valor) {
  const fecha = convertirFecha(valor);

  if (!fecha) return "";

  return fecha.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });
}

function obtenerEstadoTexto(estado) {
  const estados = {
    PENDIENTE: "Pendiente",
    PROXIMA: "Próximamente",
    VENCIDA: "Vencida",
    COMPLETADA: "Completada"
  };

  return estados[estado] || estado;
}

export default function EstudianteHorario() {

  const navigate = useNavigate();

  const [evaluaciones, setEvaluaciones] = useState([]);
  const [resumen, setResumen] = useState({
    total: 0,
    pendientes: 0,
    proximas: 0,
    vencidas: 0,
    completadas: 0
  });

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [filtro, setFiltro] = useState("TODOS");
  const [cursoSeleccionado, setCursoSeleccionado] = useState("todos");

  const [fechaActual, setFechaActual] = useState(() => new Date());
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);

  useEffect(() => {
    cargarAgenda();
  }, []);

  async function cargarAgenda() {
    try {
      setCargando(true);
      setError("");

      const resultado =
        await obtenerAgendaAprendizajeEstudiante();

      setEvaluaciones(
        Array.isArray(resultado.evaluaciones)
          ? resultado.evaluaciones
          : []
      );

      setResumen(resultado.resumen || {
        total: 0,
        pendientes: 0,
        proximas: 0,
        vencidas: 0,
        completadas: 0
      });

    } catch (err) {
      setError(
        err.message || "No se pudo cargar tu agenda de aprendizaje."
      );
    } finally {
      setCargando(false);
    }
  }

  const cursos = useMemo(() => {
    const mapa = new Map();

    evaluaciones.forEach((evaluacion) => {
      mapa.set(
        String(evaluacion.cursoID),
        evaluacion.nombreCurso || "Curso sin nombre"
      );
    });

    return Array.from(mapa.entries()).map(([id, nombre]) => ({
      id,
      nombre
    }));
  }, [evaluaciones]);

  const evaluacionesFiltradas = useMemo(() => {

    return evaluaciones
      .filter((evaluacion) => {
        if (
          filtro !== "TODOS"
          && evaluacion.estadoAgenda !== filtro
        ) {
          return false;
        }

        if (
          cursoSeleccionado !== "todos"
          && String(evaluacion.cursoID) !== cursoSeleccionado
        ) {
          return false;
        }

        if (fechaSeleccionada) {
          const fecha = obtenerFechaAgenda(evaluacion);

          if (!fecha || !mismaFecha(fecha, fechaSeleccionada)) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const fechaA = obtenerFechaAgenda(a);
        const fechaB = obtenerFechaAgenda(b);

        if (!fechaA) return 1;
        if (!fechaB) return -1;

        return fechaA - fechaB;
      });

  }, [
    evaluaciones,
    filtro,
    cursoSeleccionado,
    fechaSeleccionada
  ]);

  const diasDelMes = useMemo(() => {

    const primerDia = new Date(
      fechaActual.getFullYear(),
      fechaActual.getMonth(),
      1
    );

    const desplazamiento =
      primerDia.getDay() === 0
        ? 6
        : primerDia.getDay() - 1;

    const inicio = sumarDias(primerDia, -desplazamiento);

    return Array.from(
      { length: 42 },
      (_, indice) => sumarDias(inicio, indice)
    );

  }, [fechaActual]);

  function evaluacionesDelDia(dia) {
    return evaluaciones.filter((evaluacion) => {
      const fecha = obtenerFechaAgenda(evaluacion);

      return fecha && mismaFecha(fecha, dia);
    });
  }

  function cambiarMes(direccion) {
    setFechaActual((actual) => {
      return new Date(
        actual.getFullYear(),
        actual.getMonth() + direccion,
        1
      );
    });
  }

  function limpiarFiltros() {
    setFiltro("TODOS");
    setCursoSeleccionado("todos");
    setFechaSeleccionada(null);
  }

  function irAlCurso(evaluacion) {
    navigate(
      `/estudiante/cursos/${evaluacion.cursoID}/contenido`
    );
  }

  function renderTarjeta(evaluacion) {
    const fechaInicio = convertirFecha(evaluacion.fechaInicio);
    const fechaFin = convertirFecha(evaluacion.fechaFin);

    return (
      <article
        className={`agenda-evaluacion agenda-${evaluacion.estadoAgenda.toLowerCase()}`}
        key={evaluacion.evaluacionID}
      >
        <div className="agenda-evaluacion-superior">
          <span className={`agenda-estado agenda-estado-${evaluacion.estadoAgenda.toLowerCase()}`}>
            {obtenerEstadoTexto(evaluacion.estadoAgenda)}
          </span>

          <span className="agenda-curso">
            {evaluacion.nombreCurso}
          </span>
        </div>

        <h3>{evaluacion.titulo}</h3>

        {evaluacion.descripcion && (
          <p className="agenda-descripcion">
            {evaluacion.descripcion}
          </p>
        )}

        <div className="agenda-fechas">
          {fechaInicio && (
            <div>
              <span>Inicio</span>
              <strong>
                {formatoFecha(evaluacion.fechaInicio)}
                {formatoHora(evaluacion.fechaInicio) &&
                  ` · ${formatoHora(evaluacion.fechaInicio)}`}
              </strong>
            </div>
          )}

          {fechaFin && (
            <div>
              <span>Fecha límite</span>
              <strong>
                {formatoFecha(evaluacion.fechaFin)}
                {formatoHora(evaluacion.fechaFin) &&
                  ` · ${formatoHora(evaluacion.fechaFin)}`}
              </strong>
            </div>
          )}
        </div>

        <div className="agenda-evaluacion-inferior">
          <div className="agenda-puntaje">
            {evaluacion.estadoAgenda === "COMPLETADA" ? (
              <>
                <span>Último puntaje</span>
                <strong>
                  {evaluacion.ultimoPuntaje ?? 0}
                  {" / "}
                  {evaluacion.puntajeMaximo ?? 0}
                </strong>
              </>
            ) : (
              <>
                <span>Intentos restantes</span>
                <strong>
                  {evaluacion.intentosRestantes == null
                    ? "Sin límite"
                    : evaluacion.intentosRestantes}
                </strong>
              </>
            )}
          </div>

          <button
            type="button"
            className="agenda-btn-curso"
            onClick={() => irAlCurso(evaluacion)}
          >
            {evaluacion.estadoAgenda === "COMPLETADA"
              ? "Ver curso"
              : "Ir a evaluación"}
            <span> → </span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <section className="agenda-pagina">

      <header className="agenda-encabezado">
        <div>
          <span className="agenda-etiqueta">
            ORGANIZACIÓN DE APRENDIZAJE
          </span>

          <h2>Agenda de aprendizaje</h2>

          <p>
            Organiza tus evaluaciones, consulta sus fechas
            y revisa tu progreso en los cursos.
          </p>
        </div>

        <button
          type="button"
          className="agenda-btn-actualizar"
          onClick={cargarAgenda}
          disabled={cargando}
        >
          ↻ Actualizar
        </button>
      </header>

      {cargando ? (
        <div className="agenda-estado-carga">
          <div className="agenda-spinner" />
          <strong>Preparando tu agenda...</strong>
          <span>Consultando las evaluaciones de tus cursos.</span>
        </div>
      ) : error ? (
        <div className="agenda-error">
          <strong>No se pudo cargar tu agenda</strong>
          <p>{error}</p>

          <button type="button" onClick={cargarAgenda}>
            Intentar nuevamente
          </button>
        </div>
      ) : (
        <>
          <div className="agenda-resumen">

            <button
              type="button"
              className={`agenda-resumen-card ${filtro === "TODOS" ? "agenda-resumen-activo" : ""}`}
              onClick={() => {
                setFiltro("TODOS");
                setFechaSeleccionada(null);
              }}
            >
              <span>Total de evaluaciones</span>
              <strong>{resumen.total}</strong>
              <small>En tus cursos</small>
            </button>

            <button
              type="button"
              className={`agenda-resumen-card ${filtro === "PENDIENTE" ? "agenda-resumen-activo" : ""}`}
              onClick={() => {
                setFiltro("PENDIENTE");
                setFechaSeleccionada(null);
              }}
            >
              <span>Pendientes</span>
              <strong>{resumen.pendientes}</strong>
              <small>Por completar</small>
            </button>

            <button
              type="button"
              className={`agenda-resumen-card ${filtro === "PROXIMA" ? "agenda-resumen-activo" : ""}`}
              onClick={() => {
                setFiltro("PROXIMA");
                setFechaSeleccionada(null);
              }}
            >
              <span>Próximas</span>
              <strong>{resumen.proximas}</strong>
              <small>Por comenzar</small>
            </button>

            <button
              type="button"
              className={`agenda-resumen-card ${filtro === "COMPLETADA" ? "agenda-resumen-activo" : ""}`}
              onClick={() => {
                setFiltro("COMPLETADA");
                setFechaSeleccionada(null);
              }}
            >
              <span>Completadas</span>
              <strong>{resumen.completadas}</strong>
              <small>Ya realizadas</small>
            </button>

            <button
              type="button"
              className={`agenda-resumen-card ${filtro === "VENCIDA" ? "agenda-resumen-activo" : ""}`}
              onClick={() => {
                setFiltro("VENCIDA");
                setFechaSeleccionada(null);
              }}
            >
              <span>Vencidas</span>
              <strong>{resumen.vencidas}</strong>
              <small>Plazo finalizado</small>
            </button>

          </div>

          <div className="agenda-contenido">

            <section className="agenda-calendario-panel">

              <div className="agenda-calendario-cabecera">
                <div>
                  <span>CALENDARIO</span>
                  <h3>
                    {MESES[fechaActual.getMonth()]}{" "}
                    {fechaActual.getFullYear()}
                  </h3>
                </div>

                <div className="agenda-calendario-controles">
                  <button
                    type="button"
                    onClick={() => cambiarMes(-1)}
                    aria-label="Mes anterior"
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    onClick={() => cambiarMes(1)}
                    aria-label="Mes siguiente"
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="agenda-calendario-dias">
                {DIAS.map((dia) => (
                  <span key={dia}>{dia}</span>
                ))}
              </div>

              <div className="agenda-calendario-grid">
                {diasDelMes.map((dia) => {
                  const eventos = evaluacionesDelDia(dia);

                  const esMesActual =
                    dia.getMonth() === fechaActual.getMonth();

                  const esHoy = mismaFecha(dia, new Date());

                  const seleccionado =
                    fechaSeleccionada &&
                    mismaFecha(dia, fechaSeleccionada);

                  return (
                    <button
                      type="button"
                      key={claveFecha(dia)}
                      className={[
                        "agenda-dia",
                        !esMesActual ? "agenda-dia-externo" : "",
                        esHoy ? "agenda-dia-hoy" : "",
                        seleccionado ? "agenda-dia-seleccionado" : ""
                      ].join(" ")}
                      onClick={() => {
                        setFechaSeleccionada((actual) =>
                          actual && mismaFecha(actual, dia)
                            ? null
                            : dia
                        );
                      }}
                    >
                      <span>{dia.getDate()}</span>

                      {eventos.length > 0 && (
                        <div className="agenda-dia-marcas">
                          {eventos.slice(0, 3).map((evento) => (
                            <i
                              key={evento.evaluacionID}
                              className={`marca-${evento.estadoAgenda.toLowerCase()}`}
                            />
                          ))}
                        </div>
                      )}

                      {eventos.length > 3 && (
                        <small>+{eventos.length - 3}</small>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="agenda-leyenda">
                <span><i className="marca-pendiente" /> Pendiente</span>
                <span><i className="marca-proxima" /> Próxima</span>
                <span><i className="marca-completada" /> Completada</span>
                <span><i className="marca-vencida" /> Vencida</span>
              </div>

              <p className="agenda-ayuda-calendario">
                Selecciona un día para consultar sus evaluaciones.
              </p>

            </section>

            <section className="agenda-listado-panel">

              <div className="agenda-listado-cabecera">
                <div>
                  <span>ACTIVIDADES ACADÉMICAS</span>
                  <h3>
                    {fechaSeleccionada
                      ? formatoFecha(fechaSeleccionada)
                      : filtro === "TODOS"
                        ? "Todas las evaluaciones"
                        : obtenerEstadoTexto(filtro)}
                  </h3>
                </div>

                {(fechaSeleccionada || filtro !== "TODOS") && (
                  <button
                    type="button"
                    onClick={limpiarFiltros}
                  >
                    Limpiar
                  </button>
                )}
              </div>

              <div className="agenda-filtro-curso">
                <label htmlFor="agendaCurso">
                  Filtrar por curso
                </label>

                <select
                  id="agendaCurso"
                  value={cursoSeleccionado}
                  onChange={(e) => setCursoSeleccionado(e.target.value)}
                >
                  <option value="todos">Todos los cursos</option>

                  {cursos.map((curso) => (
                    <option key={curso.id} value={curso.id}>
                      {curso.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="agenda-listado">
                {evaluacionesFiltradas.length > 0 ? (
                  evaluacionesFiltradas.map(renderTarjeta)
                ) : (
                  <div className="agenda-vacio">
                    <span>▦</span>
                    <strong>No hay evaluaciones para mostrar</strong>
                    <p>
                      Cuando tengas evaluaciones publicadas en tus cursos,
                      aparecerán aquí automáticamente.
                    </p>

                    {(filtro !== "TODOS" || fechaSeleccionada) && (
                      <button
                        type="button"
                        onClick={limpiarFiltros}
                      >
                        Ver todas las evaluaciones
                      </button>
                    )}
                  </div>
                )}
              </div>

            </section>

          </div>
        </>
      )}

    </section>
  );
}
