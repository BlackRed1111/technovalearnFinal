import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

import {
  obtenerMentoriasAdministrador,
  crearMentoria,
  actualizarMentoria,
  cambiarEstadoMentoria
} from "../services/mentoriaService";

import "../styles/AdminMentorias.css";

const formularioInicial = {
  titulo: "",
  descripcion: "",
  enlaceYouTube: "",
  fechaInicio: ""
};

function formatearFecha(fecha) {
  if (!fecha) return "Sin fecha";

  const fechaValida = new Date(fecha);

  if (Number.isNaN(fechaValida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaValida.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function AdminMentorias() {
  const { usuario } = useAuth();

  const administradorID = usuario?.UsuarioID;

  const [mentorias, setMentorias] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [mentoriaEditando, setMentoriaEditando] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [actualizandoEstado, setActualizandoEstado] = useState(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarMentorias = useCallback(async () => {
    if (!administradorID) {
      setError("No se pudo identificar al administrador.");
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const respuesta =
        await obtenerMentoriasAdministrador(administradorID);

      setMentorias(respuesta?.data?.mentorias ?? []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las mentorías.");
    } finally {
      setCargando(false);
    }
  }, [administradorID]);

  useEffect(() => {
    cargarMentorias();
  }, [cargarMentorias]);

  function manejarCambio(e) {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }));
  }

  function limpiarFormulario() {
    setFormulario({ ...formularioInicial });
    setMentoriaEditando(null);
    setError("");
  }

  function prepararEdicion(mentoria) {
    if (mentoria.Estado !== "PROGRAMADA") return;

    const fecha = mentoria.FechaInicio
      ? new Date(mentoria.FechaInicio)
      : null;

    const fechaLocal =
      fecha && !Number.isNaN(fecha.getTime())
        ? new Date(
            fecha.getTime() - fecha.getTimezoneOffset() * 60000
          )
            .toISOString()
            .slice(0, 16)
        : "";

    setFormulario({
      titulo: mentoria.Titulo || "",
      descripcion: mentoria.Descripcion || "",
      enlaceYouTube: mentoria.EnlaceYouTube || "",
      fechaInicio: fechaLocal
    });

    setMentoriaEditando(mentoria.MentoriaID);
    setError("");
    setMensaje("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (!administradorID) {
      setError("No se pudo identificar al administrador.");
      return;
    }

    if (!formulario.fechaInicio) {
      setError("Debes indicar la fecha y hora de inicio.");
      return;
    }

    const datos = {
      titulo: formulario.titulo.trim(),
      descripcion: formulario.descripcion.trim(),
      enlaceYouTube: formulario.enlaceYouTube.trim(),
      fechaInicio: formulario.fechaInicio
    };

    try {
      setGuardando(true);

      if (mentoriaEditando) {
        await actualizarMentoria(
          mentoriaEditando,
          administradorID,
          datos
        );

        setMensaje("Mentoría actualizada correctamente.");
      } else {
        await crearMentoria(administradorID, datos);

        setMensaje("Mentoría creada correctamente.");
      }

      limpiarFormulario();
      await cargarMentorias();

      setMensaje(
        mentoriaEditando
          ? "Mentoría actualizada correctamente."
          : "Mentoría creada correctamente."
      );
    } catch (err) {
      setError(err.message || "No se pudo guardar la mentoría.");
    } finally {
      setGuardando(false);
    }
  }

  async function manejarEstado(mentoria, nuevoEstado) {
    const confirmaciones = {
      EN_VIVO: "¿Deseas iniciar esta transmisión?",
      FINALIZADA: "¿Confirmas que la transmisión ha finalizado?",
      CANCELADA: "¿Deseas cancelar esta mentoría?"
    };

    if (!window.confirm(confirmaciones[nuevoEstado])) return;

    setError("");
    setMensaje("");

    try {
      setActualizandoEstado(mentoria.MentoriaID);

      await cambiarEstadoMentoria(
        mentoria.MentoriaID,
        administradorID,
        nuevoEstado
      );

      const mensajes = {
        EN_VIVO: "La transmisión ahora aparece en En vivo.",
        FINALIZADA: "La transmisión pasó a Anteriores.",
        CANCELADA: "La mentoría fue cancelada."
      };

      setMensaje(mensajes[nuevoEstado]);

      await cargarMentorias();
    } catch (err) {
      setError(err.message || "No se pudo cambiar el estado.");
    } finally {
      setActualizandoEstado(null);
    }
  }

  function obtenerClaseEstado(estado) {
    return estado?.toLowerCase().replace("_", "-") || "";
  }

  const totalMentorias = mentorias.length;

  const mentoriasProgramadas = mentorias.filter(
    (mentoria) => mentoria.Estado === "PROGRAMADA"
  ).length;

  const mentoriasEnVivo = mentorias.filter(
    (mentoria) => mentoria.Estado === "EN_VIVO"
  ).length;

  const mentoriasFinalizadas = mentorias.filter(
    (mentoria) => mentoria.Estado === "FINALIZADA"
  ).length;

  return (
    <main className="admin-mentorias">
      {/* ENCABEZADO */}

      <header className="admin-mentorias-header">
        <div className="admin-mentorias-encabezado-texto">
          <span className="admin-mentorias-etiqueta">
            GESTIÓN ACADÉMICA
          </span>

          <h1>Mentorías en vivo</h1>

          <p>
            Organiza y administra las transmisiones académicas
            disponibles para los estudiantes de TechNova Learn.
          </p>
        </div>

        <div className="admin-mentorias-header-icono">
          <span>◉</span>
        </div>
      </header>

      {/* ALERTAS */}

      {error && (
        <div className="admin-mentorias-alerta admin-mentorias-error">
          <span className="admin-mentorias-alerta-icono">!</span>
          <p>{error}</p>
        </div>
      )}

      {mensaje && (
        <div className="admin-mentorias-alerta admin-mentorias-exito">
          <span className="admin-mentorias-alerta-icono">✓</span>
          <p>{mensaje}</p>
        </div>
      )}

      {/* ESTADÍSTICAS */}

      <section className="admin-mentorias-estadisticas">
        <article className="admin-mentorias-stat">
          <div className="admin-mentorias-stat-icono violeta">
            <span>▤</span>
          </div>

          <div>
            <span className="admin-mentorias-stat-label">
              Total de mentorías
            </span>

            <strong>{totalMentorias}</strong>

            <small>Transmisiones registradas</small>
          </div>
        </article>

        <article className="admin-mentorias-stat">
          <div className="admin-mentorias-stat-icono azul">
            <span>◷</span>
          </div>

          <div>
            <span className="admin-mentorias-stat-label">
              Programadas
            </span>

            <strong>{mentoriasProgramadas}</strong>

            <small>Pendientes de iniciar</small>
          </div>
        </article>

        <article className="admin-mentorias-stat">
          <div className="admin-mentorias-stat-icono verde">
            <span>●</span>
          </div>

          <div>
            <span className="admin-mentorias-stat-label">
              En transmisión
            </span>

            <strong>{mentoriasEnVivo}</strong>

            <small>Actualmente en vivo</small>
          </div>
        </article>

        <article className="admin-mentorias-stat">
          <div className="admin-mentorias-stat-icono gris">
            <span>✓</span>
          </div>

          <div>
            <span className="admin-mentorias-stat-label">
              Finalizadas
            </span>

            <strong>{mentoriasFinalizadas}</strong>

            <small>Transmisiones concluidas</small>
          </div>
        </article>
      </section>

      {/* FORMULARIO */}

      <section className="admin-mentorias-panel">
        <div className="admin-mentorias-seccion-header">
          <div>
            <span className="admin-mentorias-seccion-etiqueta">
              {mentoriaEditando ? "MODIFICAR" : "NUEVA TRANSMISIÓN"}
            </span>

            <h2>
              {mentoriaEditando
                ? "Editar mentoría"
                : "Publicar una mentoría"}
            </h2>

            <p>
              Completa los datos para programar una transmisión
              académica.
            </p>
          </div>

          <div className="admin-mentorias-seccion-icono">
            {mentoriaEditando ? "✎" : "+"}
          </div>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="admin-mentorias-formulario"
        >
          <div className="admin-mentorias-campo">
            <label htmlFor="titulo">
              Título de la transmisión
              <span>*</span>
            </label>

            <input
              id="titulo"
              name="titulo"
              type="text"
              maxLength="180"
              value={formulario.titulo}
              onChange={manejarCambio}
              placeholder="Ej. Introducción a la inteligencia artificial"
              required
            />

            <small>
              Escribe un título claro para identificar la mentoría.
            </small>
          </div>

          <div className="admin-mentorias-campo">
            <label htmlFor="descripcion">
              Descripción
            </label>

            <textarea
              id="descripcion"
              name="descripcion"
              rows="3"
              value={formulario.descripcion}
              onChange={manejarCambio}
              placeholder="Describe brevemente el contenido de la transmisión..."
            />

            <small>
              Puedes explicar los temas que se desarrollarán.
            </small>
          </div>

          <div className="admin-mentorias-formulario-grid">
            <div className="admin-mentorias-campo">
              <label htmlFor="enlaceYouTube">
                Enlace de YouTube
                <span>*</span>
              </label>

              <input
                id="enlaceYouTube"
                name="enlaceYouTube"
                type="url"
                value={formulario.enlaceYouTube}
                onChange={manejarCambio}
                placeholder="https://www.youtube.com/watch?v=..."
                required
              />

              <small>
                Ingresa el enlace de la transmisión.
              </small>
            </div>

            <div className="admin-mentorias-campo">
              <label htmlFor="fechaInicio">
                Fecha y hora de inicio
                <span>*</span>
              </label>

              <input
                id="fechaInicio"
                name="fechaInicio"
                type="datetime-local"
                value={formulario.fechaInicio}
                onChange={manejarCambio}
                required
              />

              <small>
                Establece cuándo comenzará la mentoría.
              </small>
            </div>
          </div>

          <div className="admin-mentorias-formulario-acciones">
            <button
              type="submit"
              className="admin-mentorias-boton-guardar"
              disabled={guardando}
            >
              {guardando
                ? "Guardando..."
                : mentoriaEditando
                  ? "Guardar cambios"
                  : "Publicar mentoría"}
            </button>

            {mentoriaEditando && (
              <button
                type="button"
                className="admin-mentorias-boton-cancelar"
                onClick={limpiarFormulario}
                disabled={guardando}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      {/* LISTADO */}

      <section className="admin-mentorias-panel admin-mentorias-listado">
        <div className="admin-mentorias-seccion-header admin-mentorias-listado-header">
          <div>
            <span className="admin-mentorias-seccion-etiqueta">
              ADMINISTRACIÓN
            </span>

            <h2>Transmisiones registradas</h2>

            <p>
              Consulta y administra el estado de cada mentoría.
            </p>
          </div>

          <button
            type="button"
            className="admin-mentorias-boton-recargar"
            onClick={cargarMentorias}
            disabled={cargando}
          >
            <span>↻</span>
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        {cargando ? (
          <div className="admin-mentorias-estado-vacio">
            <div className="admin-mentorias-loader"></div>
            <p>Cargando mentorías...</p>
          </div>
        ) : mentorias.length === 0 ? (
          <div className="admin-mentorias-estado-vacio">
            <div className="admin-mentorias-vacio-icono">
              ◉
            </div>

            <h3>No hay mentorías registradas</h3>

            <p>
              Cuando publiques una nueva mentoría, aparecerá
              en esta sección.
            </p>
          </div>
        ) : (
          <div className="admin-mentorias-lista">
            {mentorias.map((mentoria) => {
              const procesando =
                actualizandoEstado === mentoria.MentoriaID;

              return (
                <article
                  className="admin-mentorias-card"
                  key={mentoria.MentoriaID}
                >
                  <div className="admin-mentorias-card-principal">
                    <div className="admin-mentorias-card-icono">
                      <span>▶</span>
                    </div>

                    <div className="admin-mentorias-card-info">
                      <div className="admin-mentorias-card-titulo">
                        <h3>{mentoria.Titulo}</h3>

                        <span
                          className={`admin-mentorias-estado ${obtenerClaseEstado(
                            mentoria.Estado
                          )}`}
                        >
                          {mentoria.Estado?.replace("_", " ")}
                        </span>
                      </div>

                      <div className="admin-mentorias-card-fecha">
                        <span>◷</span>
                        {formatearFecha(mentoria.FechaInicio)}
                      </div>
                    </div>
                  </div>

                  {mentoria.Descripcion && (
                    <p className="admin-mentorias-descripcion">
                      {mentoria.Descripcion}
                    </p>
                  )}

                  <a
                    className="admin-mentorias-enlace"
                    href={mentoria.EnlaceYouTube}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>↗</span>
                    Ver enlace de YouTube
                  </a>

                  <div className="admin-mentorias-card-footer">
                    <div className="admin-mentorias-admin-acciones">
                      {mentoria.Estado === "PROGRAMADA" && (
                        <>
                          <button
                            type="button"
                            className="admin-mentorias-accion-editar"
                            onClick={() => prepararEdicion(mentoria)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="admin-mentorias-accion-vivo"
                            onClick={() =>
                              manejarEstado(mentoria, "EN_VIVO")
                            }
                            disabled={procesando}
                          >
                            Iniciar transmisión
                          </button>

                          <button
                            type="button"
                            className="admin-mentorias-accion-peligro"
                            onClick={() =>
                              manejarEstado(mentoria, "CANCELADA")
                            }
                            disabled={procesando}
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {mentoria.Estado === "EN_VIVO" && (
                        <>
                          <a
                            className="admin-mentorias-accion-youtube"
                            href={mentoria.EnlaceYouTube}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Abrir transmisión
                          </a>

                          <button
                            type="button"
                            className="admin-mentorias-accion-finalizar"
                            onClick={() =>
                              manejarEstado(mentoria, "FINALIZADA")
                            }
                            disabled={procesando}
                          >
                            Finalizar transmisión
                          </button>

                          <button
                            type="button"
                            className="admin-mentorias-accion-peligro"
                            onClick={() =>
                              manejarEstado(mentoria, "CANCELADA")
                            }
                            disabled={procesando}
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {mentoria.Estado === "FINALIZADA" && (
                        <span className="admin-mentorias-finalizada-texto">
                          ✓ Transmisión finalizada
                        </span>
                      )}

                      {mentoria.Estado === "CANCELADA" && (
                        <span className="admin-mentorias-cancelada-texto">
                          × Mentoría cancelada
                        </span>
                      )}
                    </div>

                    {procesando && (
                      <span className="admin-mentorias-procesando">
                        Actualizando estado...
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminMentorias;