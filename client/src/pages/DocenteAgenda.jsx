
import { useEffect, useMemo, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";

import { obtenerCursosDocente } from "../services/cursoService";

import {
  obtenerHorariosDocente,
  crearHorarioDocente,
  actualizarHorarioDocente,
  cambiarEstadoHorarioDocente
} from "../services/horarioService";

import "../styles/DocenteAgenda.css";

// ======================================================
// CONFIGURACIÓN INICIAL
// ======================================================

const formularioInicial = {
  cursoID: "",
  titulo: "",
  descripcion: "",
  fechaInicio: "",
  fechaFin: ""
};

const nombresMeses = [
  "Enero", "Febrero", "Marzo", "Abril",
  "Mayo", "Junio", "Julio", "Agosto",
  "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const diasSemana = [
  "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"
];

// ======================================================
// FUNCIONES DE FECHAS
// ======================================================

// Interpreta correctamente las fechas locales de SQL Server.
// Si el servidor devuelve una fecha con Z u offset,
// se respeta la zona horaria indicada.
function interpretarFecha(fecha) {
  if (!fecha) return null;

  if (fecha instanceof Date) {
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }

  const valor = String(fecha).trim();

  const fechaLocal = valor.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/
  );

  if (fechaLocal) {
    const [, anio, mes, dia, hora, minuto, segundo = "0"] = fechaLocal;

    return new Date(
      Number(anio),
      Number(mes) - 1,
      Number(dia),
      Number(hora),
      Number(minuto),
      Number(segundo)
    );
  }

  const resultado = new Date(valor);

  return Number.isNaN(resultado.getTime()) ? null : resultado;
}

function fechaClave(fecha) {
  const d = interpretarFecha(fecha);

  if (!d) return "";

  const anio = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
}

function fechaClaveDesdePartes(anio, mes, dia) {
  return [
    anio,
    String(mes + 1).padStart(2, "0"),
    String(dia).padStart(2, "0")
  ].join("-");
}

function fechaLocalInput(fecha) {
  const d = interpretarFecha(fecha);

  if (!d) return "";

  return convertirAInput(d);
}

function convertirAInput(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  const hora = String(fecha.getHours()).padStart(2, "0");
  const minuto = String(fecha.getMinutes()).padStart(2, "0");

  return `${anio}-${mes}-${dia}T${hora}:${minuto}`;
}

function convertirFechaServidor(valor) {
  if (!valor) return null;

  return valor.length === 16
    ? `${valor}:00`
    : valor;
}

function formatearFecha(fecha) {
  const d = interpretarFecha(fecha);

  if (!d) return "Sin fecha";

  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function formatearHora(fecha) {
  const d = interpretarFecha(fecha);

  if (!d) return "";

  return d.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function obtenerFechaInicial() {
  const ahora = new Date();

  ahora.setMinutes(0, 0, 0);
  ahora.setHours(ahora.getHours() + 1);

  return ahora;
}

function obtenerFechaFinal() {
  const fecha = obtenerFechaInicial();

  fecha.setHours(fecha.getHours() + 1);

  return fecha;
}

function obtenerRespuestaLista(resultado, propiedad) {
  if (Array.isArray(resultado)) return resultado;

  if (Array.isArray(resultado?.[propiedad])) {
    return resultado[propiedad];
  }

  if (Array.isArray(resultado?.data?.[propiedad])) {
    return resultado.data[propiedad];
  }

  return [];
}

// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function DocenteAgenda() {
  const { usuario } = useAuth();

  const docenteID = usuario?.UsuarioID;

  // Datos
  const [cursos, setCursos] = useState([]);
  const [horarios, setHorarios] = useState([]);

  // Estados de carga
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [cambiandoEstado, setCambiandoEstado] = useState(null);

  // Mensajes
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Calendario
  const [fechaCalendario, setFechaCalendario] = useState(
    () => new Date()
  );

  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    () => fechaClave(new Date())
  );

  // Filtros
  const [filtro, setFiltro] = useState("TODOS");

  // Formulario
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [horarioEditando, setHorarioEditando] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);

  // ====================================================
  // CARGAR INFORMACIÓN
  // ====================================================

  const cargarDatos = useCallback(async (mostrarCarga = false) => {
    if (!docenteID) {
      setCargando(false);
      return;
    }

    try {
      if (mostrarCarga) {
        setCargando(true);
      }

      setError("");

      const [resultadoCursos, resultadoHorarios] = await Promise.all([
        obtenerCursosDocente(docenteID),
        obtenerHorariosDocente(docenteID)
      ]);

      setCursos(
        obtenerRespuestaLista(resultadoCursos, "cursos")
      );

      setHorarios(
        obtenerRespuestaLista(resultadoHorarios, "horarios")
      );

    } catch (err) {
      setError(
        err?.message || "No se pudo cargar la información de la agenda."
      );
    } finally {
      setCargando(false);
    }
  }, [docenteID]);

  useEffect(() => {
    cargarDatos(true);
  }, [cargarDatos]);

  // ====================================================
  // DATOS CALCULADOS
  // ====================================================

  const horariosOrdenados = useMemo(() => {
    return [...horarios].sort((a, b) => {
      const fechaA = interpretarFecha(a.fechaInicio)?.getTime() || 0;
      const fechaB = interpretarFecha(b.fechaInicio)?.getTime() || 0;

      return fechaA - fechaB;
    });
  }, [horarios]);

  const horariosFiltrados = useMemo(() => {
    return horariosOrdenados.filter((horario) => {
      if (filtro === "ACTIVOS") {
        return horario.estado === "ACTIVO";
      }

      if (filtro === "CANCELADOS") {
        return horario.estado === "CANCELADO";
      }

      return true;
    });
  }, [horariosOrdenados, filtro]);

  const actividadesSeleccionadas = useMemo(() => {
    return horariosFiltrados.filter(
      (horario) =>
        fechaClave(horario.fechaInicio) === fechaSeleccionada
    );
  }, [horariosFiltrados, fechaSeleccionada]);

  const proximasActividades = useMemo(() => {
    const ahora = new Date();

    return horariosOrdenados
      .filter((horario) => {
        const fechaFin = interpretarFecha(horario.fechaFin);

        return (
          horario.estado === "ACTIVO" &&
          fechaFin &&
          fechaFin >= ahora
        );
      })
      .slice(0, 5);
  }, [horariosOrdenados]);

  const totalActivos = horarios.filter(
    (horario) => horario.estado === "ACTIVO"
  ).length;

  const totalCancelados = horarios.filter(
    (horario) => horario.estado === "CANCELADO"
  ).length;

  // ====================================================
  // GENERAR CALENDARIO
  // ====================================================

  const diasCalendario = useMemo(() => {
    const anio = fechaCalendario.getFullYear();
    const mes = fechaCalendario.getMonth();

    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    // El lunes será la primera columna.
    const desplazamiento = (primerDia.getDay() + 6) % 7;

    const cantidadCeldas =
      Math.ceil((desplazamiento + ultimoDia.getDate()) / 7) * 7;

    return Array.from({ length: cantidadCeldas }, (_, indice) => {
      const fecha = new Date(
        anio,
        mes,
        indice - desplazamiento + 1
      );

      return {
        fecha,
        dia: fecha.getDate(),
        perteneceMes: fecha.getMonth() === mes,
        clave: fechaClaveDesdePartes(
          fecha.getFullYear(),
          fecha.getMonth(),
          fecha.getDate()
        )
      };
    });
  }, [fechaCalendario]);

  // ====================================================
  // NAVEGACIÓN DEL CALENDARIO
  // ====================================================

  function cambiarMes(cantidad) {
    setFechaCalendario((anterior) => {
      return new Date(
        anterior.getFullYear(),
        anterior.getMonth() + cantidad,
        1
      );
    });
  }

  function seleccionarFecha(fecha) {
    setFechaSeleccionada(fecha);
  }

  function irAHoy() {
    const hoy = new Date();

    setFechaSeleccionada(fechaClave(hoy));
    setFechaCalendario(hoy);
  }

  // ====================================================
  // FORMULARIO
  // ====================================================

  function abrirFormularioCrear() {
    if (cursos.length === 0) {
      setError(
        "Primero debes tener al menos un curso registrado para programar actividades."
      );

      return;
    }

    const inicio = obtenerFechaInicial();
    const fin = obtenerFechaFinal();

    setHorarioEditando(null);

    setFormulario({
      cursoID: String(cursos[0].CursoID),
      titulo: "",
      descripcion: "",
      fechaInicio: convertirAInput(inicio),
      fechaFin: convertirAInput(fin)
    });

    setError("");
    setMensaje("");
    setMostrarFormulario(true);
  }

  function abrirFormularioEditar(horario) {
    setHorarioEditando(horario);

    setFormulario({
      cursoID: String(horario.cursoID),
      titulo: horario.titulo || "",
      descripcion: horario.descripcion || "",
      fechaInicio: fechaLocalInput(horario.fechaInicio),
      fechaFin: fechaLocalInput(horario.fechaFin)
    });

    setError("");
    setMensaje("");
    setMostrarFormulario(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function cerrarFormulario() {
    setMostrarFormulario(false);
    setHorarioEditando(null);
    setFormulario(formularioInicial);
  }

  function manejarCambio(e) {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  // ====================================================
  // GUARDAR ACTIVIDAD
  // ====================================================

  async function manejarEnvio(e) {
    e.preventDefault();

    if (!docenteID) {
      setError("No se pudo identificar al docente.");
      return;
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      if (!formulario.titulo.trim()) {
        throw new Error("Debes ingresar el título de la actividad.");
      }

      const inicio = interpretarFecha(formulario.fechaInicio);
      const fin = interpretarFecha(formulario.fechaFin);

      if (!inicio || !fin) {
        throw new Error("Debes ingresar fechas válidas.");
      }

      if (fin <= inicio) {
        throw new Error(
          "La fecha de finalización debe ser posterior al inicio."
        );
      }

      if (!horarioEditando && !formulario.cursoID) {
        throw new Error("Debes seleccionar un curso.");
      }

      const datos = {
        titulo: formulario.titulo.trim(),
        descripcion: formulario.descripcion.trim() || null,
        fechaInicio: convertirFechaServidor(formulario.fechaInicio),
        fechaFin: convertirFechaServidor(formulario.fechaFin)
      };

      if (horarioEditando) {
        await actualizarHorarioDocente(
          horarioEditando.horarioID,
          docenteID,
          datos
        );

        setMensaje("Actividad actualizada correctamente.");

      } else {
        await crearHorarioDocente(
          docenteID,
          formulario.cursoID,
          datos
        );

        setMensaje("Actividad programada correctamente.");
      }

      const claveFecha = fechaClave(inicio);

      setFechaSeleccionada(claveFecha);

      setFechaCalendario(
        new Date(inicio.getFullYear(), inicio.getMonth(), 1)
      );

      cerrarFormulario();

      // Actualizamos los datos sin ocultar toda la página.
      await cargarDatos(false);

    } catch (err) {
      setError(
        err?.message || "No se pudo guardar la actividad."
      );
    } finally {
      setGuardando(false);
    }
  }

  // ====================================================
  // CANCELAR O REACTIVAR ACTIVIDAD
  // ====================================================

  async function manejarEstado(horario, nuevoEstado) {
    const accion = nuevoEstado === "CANCELADO"
      ? "cancelar"
      : "reactivar";

    const confirmar = window.confirm(
      `¿Deseas ${accion} la actividad "${horario.titulo}"?`
    );

    if (!confirmar) return;

    try {
      setCambiandoEstado(horario.horarioID);
      setError("");
      setMensaje("");

      const resultado = await cambiarEstadoHorarioDocente(
        horario.horarioID,
        docenteID,
        nuevoEstado
      );

      setMensaje(
        resultado?.message || "Estado actualizado correctamente."
      );

      await cargarDatos(false);

    } catch (err) {
      setError(
        err?.message || "No se pudo actualizar el estado de la actividad."
      );
    } finally {
      setCambiandoEstado(null);
    }
  }

  // ====================================================
  // PANTALLA DE CARGA
  // ====================================================

  if (cargando) {
    return (
      <main className="docente-agenda-page">
        <div className="da-cargando">
          <span className="da-spinner"></span>
          <p>Cargando agenda docente...</p>
        </div>
      </main>
    );
  }

  // ====================================================
  // VISTA PRINCIPAL
  // ====================================================

  return (
    <main className="docente-agenda-page">

      {/* ENCABEZADO */}

      <header className="da-header">
        <div>
          <span className="da-eyebrow">
            TECHNOVA LEARN / DOCENTE
          </span>

          <h1>Agenda docente</h1>

          <p>
            Organiza tus actividades y programa sesiones para tus cursos.
          </p>
        </div>

        <button
          type="button"
          className="da-button-primary"
          onClick={abrirFormularioCrear}
        >
          + Programar actividad
        </button>
      </header>

      {/* MENSAJES */}

      {mensaje && (
        <div className="da-alerta da-alerta-success">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="da-alerta da-alerta-error">
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}

      {/* ESTADÍSTICAS */}

      <section className="da-estadisticas">

        <article className="da-stat-card">
          <span>Total de actividades</span>
          <strong>{horarios.length}</strong>
          <small>Registradas en tu agenda</small>
        </article>

        <article className="da-stat-card">
          <span>Actividades activas</span>
          <strong>{totalActivos}</strong>
          <small>Programadas o pendientes</small>
        </article>

        <article className="da-stat-card">
          <span>Actividades canceladas</span>
          <strong>{totalCancelados}</strong>
          <small>Conservadas en el historial</small>
        </article>

        <article className="da-stat-card">
          <span>Mis cursos</span>
          <strong>{cursos.length}</strong>
          <small>Cursos disponibles para programar</small>
        </article>

      </section>

      {/* FORMULARIO */}

      {mostrarFormulario && (
        <section className="da-formulario">

          <div className="da-formulario-header">
            <div>
              <span>GESTIÓN DE ACTIVIDADES</span>

              <h2>
                {horarioEditando
                  ? "Editar actividad"
                  : "Programar nueva actividad"}
              </h2>
            </div>

            <button
              type="button"
              className="da-cerrar-formulario"
              onClick={cerrarFormulario}
              disabled={guardando}
            >
              ×
            </button>
          </div>

          <form onSubmit={manejarEnvio}>

            {!horarioEditando && (
              <label>
                Curso asociado

                <select
                  name="cursoID"
                  value={formulario.cursoID}
                  onChange={manejarCambio}
                  required
                >
                  {cursos.map((curso) => (
                    <option
                      key={curso.CursoID}
                      value={curso.CursoID}
                    >
                      {curso.Nombre}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {horarioEditando && (
              <div className="da-curso-bloqueado">
                <span>Curso asociado</span>

                <strong>
                  {horarioEditando.nombreCurso}
                </strong>

                <small>
                  El curso no se puede cambiar al editar una actividad.
                </small>
              </div>
            )}

            <label>
              Título de la actividad

              <input
                type="text"
                name="titulo"
                value={formulario.titulo}
                onChange={manejarCambio}
                maxLength={180}
                placeholder="Ej. Sesión de programación en Java"
                required
              />
            </label>

            <label>
              Descripción

              <textarea
                name="descripcion"
                value={formulario.descripcion}
                onChange={manejarCambio}
                maxLength={1000}
                rows={3}
                placeholder="Describe los detalles de la actividad..."
              />
            </label>

            <div className="da-fechas-grid">

              <label>
                Fecha y hora de inicio

                <input
                  type="datetime-local"
                  name="fechaInicio"
                  value={formulario.fechaInicio}
                  onChange={manejarCambio}
                  required
                />
              </label>

              <label>
                Fecha y hora de finalización

                <input
                  type="datetime-local"
                  name="fechaFin"
                  value={formulario.fechaFin}
                  onChange={manejarCambio}
                  min={formulario.fechaInicio || undefined}
                  required
                />
              </label>

            </div>

            <div className="da-formulario-acciones">

              <button
                type="submit"
                className="da-button-primary"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando..."
                  : horarioEditando
                    ? "Guardar cambios"
                    : "Programar actividad"}
              </button>

              <button
                type="button"
                className="da-button-secondary"
                onClick={cerrarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>

            </div>

          </form>
        </section>
      )}

      {/* CALENDARIO Y PRÓXIMAS ACTIVIDADES */}

      <section className="da-contenido">

        <div className="da-calendario-panel">

          <div className="da-panel-header">
            <div>
              <span>PLANIFICACIÓN</span>
              <h2>Calendario</h2>
            </div>

            <div className="da-navegacion-mes">

              <button
                type="button"
                onClick={() => cambiarMes(-1)}
                aria-label="Mes anterior"
              >
                ‹
              </button>

              <strong>
                {nombresMeses[fechaCalendario.getMonth()]}{" "}
                {fechaCalendario.getFullYear()}
              </strong>

              <button
                type="button"
                onClick={() => cambiarMes(1)}
                aria-label="Mes siguiente"
              >
                ›
              </button>

            </div>
          </div>

          <div className="da-dias-semana">
            {diasSemana.map((dia) => (
              <span key={dia}>{dia}</span>
            ))}
          </div>

          <div className="da-calendario-grid">

            {diasCalendario.map((celda) => {
              const actividadesDia = horarios.filter(
                (horario) =>
                  fechaClave(horario.fechaInicio) === celda.clave &&
                  horario.estado === "ACTIVO"
              );

              const esHoy =
                celda.clave === fechaClave(new Date());

              const seleccionada =
                celda.clave === fechaSeleccionada;

              return (
                <button
                  type="button"
                  key={celda.clave}
                  className={[
                    "da-dia",
                    !celda.perteneceMes ? "da-dia-otro-mes" : "",
                    esHoy ? "da-dia-hoy" : "",
                    seleccionada ? "da-dia-seleccionado" : ""
                  ].join(" ")}
                  onClick={() => seleccionarFecha(celda.clave)}
                >
                  <span>{celda.dia}</span>

                  {actividadesDia.length > 0 && (
                    <span className="da-dia-indicador">
                      {actividadesDia.length > 3
                        ? "3+"
                        : actividadesDia.length}
                    </span>
                  )}
                </button>
              );
            })}

          </div>

          <div className="da-leyenda">

            <span>
              <i className="da-punto-hoy"></i>
              Hoy
            </span>

            <span>
              <i className="da-punto-actividad"></i>
              Actividad programada
            </span>

          </div>

        </div>

        {/* PRÓXIMAS ACTIVIDADES */}

        <aside className="da-proximas-panel">

          <div className="da-panel-header">
            <div>
              <span>PLANIFICACIÓN</span>
              <h2>Próximas actividades</h2>
            </div>
          </div>

          {proximasActividades.length === 0 ? (
            <div className="da-vacio-pequeno">
              <span>▦</span>
              <p>No tienes actividades próximas.</p>
            </div>
          ) : (
            <div className="da-proximas-lista">

              {proximasActividades.map((actividad) => {
                const fecha = interpretarFecha(actividad.fechaInicio);

                return (
                  <article
                    className="da-proxima-item"
                    key={actividad.horarioID}
                  >
                    <div className="da-proxima-fecha">

                      <strong>
                        {fecha?.getDate()}
                      </strong>

                      <span>
                        {fecha?.toLocaleDateString("es-PE", {
                          month: "short"
                        })}
                      </span>

                    </div>

                    <div className="da-proxima-info">

                      <strong>{actividad.titulo}</strong>

                      <span>{actividad.nombreCurso}</span>

                      <small>
                        {formatearHora(actividad.fechaInicio)}
                      </small>

                    </div>
                  </article>
                );
              })}

            </div>
          )}

        </aside>

      </section>

      {/* ADMINISTRACIÓN DE ACTIVIDADES */}

      <section className="da-actividades-panel">

        <div className="da-actividades-header">

          <div>
            <span>ADMINISTRACIÓN</span>

            <h2>Actividades programadas</h2>

            <p>
              Consulta y administra las actividades de tus cursos.
            </p>
          </div>

          <div className="da-filtros">

            <button
              type="button"
              className={filtro === "TODOS" ? "activo" : ""}
              onClick={() => setFiltro("TODOS")}
            >
              Todas
            </button>

            <button
              type="button"
              className={filtro === "ACTIVOS" ? "activo" : ""}
              onClick={() => setFiltro("ACTIVOS")}
            >
              Activas
            </button>

            <button
              type="button"
              className={filtro === "CANCELADOS" ? "activo" : ""}
              onClick={() => setFiltro("CANCELADOS")}
            >
              Canceladas
            </button>

          </div>

        </div>

        <div className="da-seleccion-fecha">

          <strong>
            Actividades del{" "}
            {formatearFecha(`${fechaSeleccionada}T12:00:00`)}
          </strong>

          <button
            type="button"
            onClick={irAHoy}
          >
            Ir a hoy
          </button>

        </div>

        {/* LISTA DE ACTIVIDADES */}

        {actividadesSeleccionadas.length > 0 && (
          <div className="da-lista-actividades">

            {actividadesSeleccionadas.map((horario) => (
              <article
                className="da-actividad-card"
                key={horario.horarioID}
              >

                <div className="da-actividad-hora">

                  <strong>
                    {formatearHora(horario.fechaInicio)}
                  </strong>

                  <span>
                    {formatearHora(horario.fechaFin)}
                  </span>

                </div>

                <div className="da-actividad-detalle">

                  <div className="da-actividad-titulo">

                    <h3>{horario.titulo}</h3>

                    <span
                      className={
                        horario.estado === "ACTIVO"
                          ? "da-estado-activo"
                          : "da-estado-cancelado"
                      }
                    >
                      {horario.estado}
                    </span>

                  </div>

                  <p className="da-actividad-curso">
                    {horario.nombreCurso}
                  </p>

                  <p className="da-actividad-descripcion">
                    {horario.descripcion ||
                      "Sin descripción adicional."}
                  </p>

                  <small>
                    Finaliza: {formatearFecha(horario.fechaFin)}
                  </small>

                </div>

                <div className="da-actividad-acciones">

                  <button
                    type="button"
                    className="da-editar"
                    onClick={() => abrirFormularioEditar(horario)}
                  >
                    Editar
                  </button>

                  {horario.estado === "ACTIVO" ? (

                    <button
                      type="button"
                      className="da-cancelar"
                      disabled={
                        cambiandoEstado === horario.horarioID
                      }
                      onClick={() =>
                        manejarEstado(horario, "CANCELADO")
                      }
                    >
                      {cambiandoEstado === horario.horarioID
                        ? "Procesando..."
                        : "Cancelar"}
                    </button>

                  ) : (

                    <button
                      type="button"
                      className="da-reactivar"
                      disabled={
                        cambiandoEstado === horario.horarioID
                      }
                      onClick={() =>
                        manejarEstado(horario, "ACTIVO")
                      }
                    >
                      {cambiandoEstado === horario.horarioID
                        ? "Procesando..."
                        : "Reactivar"}
                    </button>

                  )}

                </div>

              </article>
            ))}

          </div>
        )}

        {/* ESTADO VACÍO */}

        {actividadesSeleccionadas.length === 0 && (
          <div className="da-vacio">

            <span>▦</span>

            <h3>No hay actividades para esta fecha</h3>

            <p>
              Selecciona otro día o programa una nueva actividad.
            </p>

            <button
              type="button"
              className="da-button-primary"
              onClick={abrirFormularioCrear}
            >
              + Programar actividad
            </button>

          </div>
        )}

      </section>

    </main>
  );
}
