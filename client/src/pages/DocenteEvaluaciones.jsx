
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  obtenerEvaluacionesDocente,
  crearEvaluacion,
  actualizarEvaluacion,
  cambiarEstadoEvaluacion
} from "../services/evaluacionService";

import "../styles/DocenteEvaluaciones.css";

const preguntaInicial = {
  enunciado: "",
  opciones: ["", "", "", ""],
  correcta: 0
};

function obtenerFechaHoraLocal() {
  const fecha = new Date();
  const desplazamiento = fecha.getTimezoneOffset() * 60000;

  return new Date(fecha.getTime() - desplazamiento)
    .toISOString()
    .slice(0, 16);
}

function crearFormularioInicial() {
  return {
    titulo: "",
    descripcion: "",
    tiempoLimiteMinutos: "",
    puntajeMaximo: "20",
    notaMinima: "11",
    fechaInicio: obtenerFechaHoraLocal(),
    fechaFin: ""
  };
}

export default function DocenteEvaluaciones() {
  const { cursoId } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [evaluaciones, setEvaluaciones] = useState([]);
  const [formulario, setFormulario] = useState(crearFormularioInicial());
  const [preguntas, setPreguntas] = useState([
    { ...preguntaInicial, opciones: [...preguntaInicial.opciones] }
  ]);

  const [evaluacionEditando, setEvaluacionEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [cambiandoEstado, setCambiandoEstado] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    cargarEvaluaciones();
  }, [cursoId, usuario?.UsuarioID]);

  async function cargarEvaluaciones() {
    if (!usuario?.UsuarioID) {
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const resultado = await obtenerEvaluacionesDocente(
        cursoId,
        usuario.UsuarioID
      );

      setEvaluaciones(resultado.evaluaciones || []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar las evaluaciones.");
    } finally {
      setCargando(false);
    }
  }

  function cambiarCampo(e) {
    const { name, value } = e.target;

    setFormulario((actual) => {
      if (name === "fechaInicio") {
        return {
          ...actual,
          fechaInicio: value,
          fechaFin:
            actual.fechaFin && actual.fechaFin < value
              ? ""
              : actual.fechaFin
        };
      }

      return {
        ...actual,
        [name]: value
      };
    });
  }

  function abrirNuevaEvaluacion() {
    setFormulario(crearFormularioInicial());
    setPreguntas([
      { ...preguntaInicial, opciones: [...preguntaInicial.opciones] }
    ]);
    setEvaluacionEditando(null);
    setMostrarFormulario(true);
    setMensaje("");
    setError("");
  }

  function cancelarFormulario() {
    setMostrarFormulario(false);
    setEvaluacionEditando(null);
    setFormulario(crearFormularioInicial());
    setPreguntas([
      { ...preguntaInicial, opciones: [...preguntaInicial.opciones] }
    ]);
  }

  function agregarPregunta() {
    setPreguntas((actuales) => [
      ...actuales,
      {
        ...preguntaInicial,
        opciones: [...preguntaInicial.opciones]
      }
    ]);
  }

  function eliminarPregunta(indice) {
    if (preguntas.length === 1) {
      setError("La evaluación debe tener al menos una pregunta.");
      return;
    }

    setPreguntas((actuales) =>
      actuales.filter((_, index) => index !== indice)
    );

    setError("");
  }

  function cambiarEnunciado(indice, valor) {
    setPreguntas((actuales) =>
      actuales.map((pregunta, index) =>
        index === indice
          ? { ...pregunta, enunciado: valor }
          : pregunta
      )
    );
  }

  function cambiarOpcion(indicePregunta, indiceOpcion, valor) {
    setPreguntas((actuales) =>
      actuales.map((pregunta, index) => {
        if (index !== indicePregunta) return pregunta;

        const opciones = [...pregunta.opciones];
        opciones[indiceOpcion] = valor;

        return { ...pregunta, opciones };
      })
    );
  }

  function cambiarRespuestaCorrecta(indicePregunta, indiceOpcion) {
    setPreguntas((actuales) =>
      actuales.map((pregunta, index) =>
        index === indicePregunta
          ? { ...pregunta, correcta: indiceOpcion }
          : pregunta
      )
    );
  }

  function cargarDatosEvaluacion(evaluacion) {
    const contenido = JSON.parse(
      evaluacion.ContenidoJSON || evaluacion.contenidoJSON || "{}"
    );

    const respuestas = JSON.parse(
      evaluacion.RespuestasJSON || evaluacion.respuestasJSON || "{}"
    );

    const listaPreguntas = (contenido.preguntas || []).map(
      (pregunta, index) => ({
        enunciado: pregunta.enunciado || "",
        opciones: pregunta.opciones || ["", "", "", ""],
        correcta:
          respuestas.respuestas?.find(
            (respuesta) => respuesta.pregunta === index
          )?.opcionCorrecta ?? 0
      })
    );

    setFormulario({
      titulo: evaluacion.Titulo || evaluacion.titulo || "",
      descripcion: evaluacion.Descripcion || evaluacion.descripcion || "",
      tiempoLimiteMinutos:
        evaluacion.TiempoLimiteMinutos ??
        evaluacion.tiempoLimiteMinutos ??
        "",
      puntajeMaximo:
        evaluacion.PuntajeMaximo ??
        evaluacion.puntajeMaximo ??
        "20",
      notaMinima:
        evaluacion.NotaMinima ??
        evaluacion.notaMinima ??
        "11",
      fechaInicio: (evaluacion.FechaInicio || evaluacion.fechaInicio || "")
        .toString()
        .slice(0, 16),
      fechaFin: (evaluacion.FechaFin || evaluacion.fechaFin || "")
        .toString()
        .slice(0, 16)
    });

    setPreguntas(
      listaPreguntas.length > 0
        ? listaPreguntas
        : [
            {
              ...preguntaInicial,
              opciones: [...preguntaInicial.opciones]
            }
          ]
    );

    setEvaluacionEditando(
      evaluacion.EvaluacionID || evaluacion.evaluacionID
    );

    setMostrarFormulario(true);
    setMensaje("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function editarEvaluacion(evaluacion) {
    const estado = obtenerValor(evaluacion, "Estado", "estado");

    const id = obtenerValor(
      evaluacion,
      "EvaluacionID",
      "evaluacionID"
    );

    if (estado === "FINALIZADA") {
      setError("No se puede editar una evaluación finalizada.");
      return;
    }

    if (estado === "PUBLICADA") {
      const confirmar = window.confirm(
        "Esta evaluación está publicada.\n\n" +
        "Para editarla, primero será retirada de publicación y dejará de estar disponible para los estudiantes.\n\n" +
        "Después podrás modificarla y volver a publicarla.\n\n" +
        "¿Deseas continuar?"
      );

      if (!confirmar) {
        return;
      }

      try {
        setCambiandoEstado(id);
        setError("");
        setMensaje("");

        const resultado = await cambiarEstadoEvaluacion(
          cursoId,
          usuario.UsuarioID,
          id,
          "RETIRADA"
        );

        await cargarEvaluaciones();

        setMensaje(
          resultado.mensaje ||
          "La evaluación fue retirada. Ahora puedes modificarla."
        );

        cargarDatosEvaluacion(evaluacion);
      } catch (err) {
        setError(
          err.message ||
          "No se pudo retirar la evaluación para editarla."
        );
      } finally {
        setCambiandoEstado(null);
      }

      return;
    }

    try {
      cargarDatosEvaluacion(evaluacion);
    } catch {
      setError("No se pudo interpretar el contenido de esta evaluación.");
    }
  }

  async function guardarEvaluacion(e) {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (!formulario.titulo.trim()) {
      setError("Escribe el título de la evaluación.");
      return;
    }

    if (
      formulario.fechaInicio &&
      formulario.fechaInicio < obtenerFechaHoraLocal()
    ) {
      setError(
        "La fecha de inicio no puede ser anterior a la fecha y hora actuales."
      );
      return;
    }

    if (
      formulario.fechaFin &&
      formulario.fechaInicio &&
      formulario.fechaFin < formulario.fechaInicio
    ) {
      setError(
        "La fecha de finalización no puede ser anterior a la fecha de inicio."
      );
      return;
    }

    if (preguntas.length === 0) {
      setError("Agrega al menos una pregunta.");
      return;
    }

    for (let i = 0; i < preguntas.length; i++) {
      const pregunta = preguntas[i];

      if (!pregunta.enunciado.trim()) {
        setError(`Completa el enunciado de la pregunta ${i + 1}.`);
        return;
      }

      if (pregunta.opciones.some((opcion) => !opcion.trim())) {
        setError(`Completa las cuatro alternativas de la pregunta ${i + 1}.`);
        return;
      }
    }

    const estabaEditando = Boolean(evaluacionEditando);

    const datos = {
      titulo: formulario.titulo.trim(),
      descripcion: formulario.descripcion.trim(),
      tiempoLimiteMinutos: formulario.tiempoLimiteMinutos
        ? Number(formulario.tiempoLimiteMinutos)
        : null,
      puntajeMaximo: formulario.puntajeMaximo
        ? Number(formulario.puntajeMaximo)
        : null,
      notaMinima: formulario.notaMinima
        ? Number(formulario.notaMinima)
        : null,
      fechaInicio: formulario.fechaInicio || null,
      fechaFin: formulario.fechaFin || null,

      contenidoJSON: JSON.stringify({
        preguntas: preguntas.map((pregunta) => ({
          enunciado: pregunta.enunciado.trim(),
          opciones: pregunta.opciones.map((opcion) => opcion.trim())
        }))
      }),

      respuestasJSON: JSON.stringify({
        respuestas: preguntas.map((pregunta, index) => ({
          pregunta: index,
          opcionCorrecta: pregunta.correcta
        }))
      })
    };

    try {
      setGuardando(true);

      if (estabaEditando) {
        await actualizarEvaluacion(
          cursoId,
          usuario.UsuarioID,
          evaluacionEditando,
          datos
        );
      } else {
        await crearEvaluacion(cursoId, usuario.UsuarioID, datos);
      }

      cancelarFormulario();
      await cargarEvaluaciones();

      setMensaje(
        estabaEditando
          ? "La evaluación se actualizó correctamente."
          : "La evaluación se creó correctamente y quedó guardada como borrador."
      );
    } catch (err) {
      setError(err.message || "No se pudo guardar la evaluación.");
    } finally {
      setGuardando(false);
    }
  }

  function obtenerValor(evaluacion, mayuscula, minuscula) {
    return evaluacion[mayuscula] ?? evaluacion[minuscula];
  }

  async function gestionarEstado(evaluacion) {
    const id = obtenerValor(
      evaluacion,
      "EvaluacionID",
      "evaluacionID"
    );

    const estadoActual = obtenerValor(
      evaluacion,
      "Estado",
      "estado"
    );

    const nuevoEstado =
      estadoActual === "PUBLICADA" ? "RETIRADA" : "PUBLICADA";

    const accion =
      nuevoEstado === "PUBLICADA" ? "publicar" : "retirar";

    const confirmacion =
      nuevoEstado === "PUBLICADA"
        ? "¿Estás seguro de publicar esta evaluación? Podrá estar disponible para los estudiantes cuando se habilite su acceso."
        : "¿Estás seguro de retirar esta evaluación? Dejará de estar disponible para nuevos intentos.";

    if (!window.confirm(confirmacion)) {
      return;
    }

    try {
      setCambiandoEstado(id);
      setError("");
      setMensaje("");

      const resultado = await cambiarEstadoEvaluacion(
        cursoId,
        usuario.UsuarioID,
        id,
        nuevoEstado
      );

      await cargarEvaluaciones();

      setMensaje(
        resultado.mensaje ||
        `La evaluación se ${accion === "publicar" ? "publicó" : "retiró"} correctamente.`
      );
    } catch (err) {
      setError(err.message || "No se pudo cambiar el estado de la evaluación.");
    } finally {
      setCambiandoEstado(null);
    }
  }

  function obtenerClaseEstado(estado) {
    switch (estado) {
      case "PUBLICADA":
        return "de-estado-publicada";
      case "RETIRADA":
        return "de-estado-retirada";
      case "FINALIZADA":
        return "de-estado-finalizada";
      case "EN_CURSO":
        return "de-estado-en-curso";
      default:
        return "de-estado-borrador";
    }
  }

  return (
    <main className="de-page">
      <header className="de-header">
        <div>
          <span className="de-breadcrumb">
            GESTIÓN ACADÉMICA / EVALUACIONES
          </span>

          <h1>Evaluaciones del curso</h1>

          <p>
            Crea, organiza y administra las evaluaciones de tus estudiantes.
          </p>
        </div>

        <button
          type="button"
          className="de-volver-button"
          onClick={() => navigate("/docente/evaluaciones")}
        >
          Volver a mis cursos
        </button>
      </header>

      {mensaje && <div className="de-mensaje">{mensaje}</div>}
      {error && <div className="de-error">{error}</div>}

      <section className="de-resumen">
        <div className="de-resumen-card">
          <span className="de-resumen-icono">▤</span>
          <div>
            <strong>{evaluaciones.length}</strong>
            <span>Evaluaciones registradas</span>
          </div>
        </div>

        <div className="de-resumen-card">
          <span className="de-resumen-icono">◷</span>
          <div>
            <strong>
              {
                evaluaciones.filter(
                  (evaluacion) =>
                    obtenerValor(evaluacion, "Estado", "estado") ===
                    "BORRADOR"
                ).length
              }
            </strong>
            <span>En borrador</span>
          </div>
        </div>

        <div className="de-resumen-card">
          <span className="de-resumen-icono">✓</span>
          <div>
            <strong>
              {
                evaluaciones.filter(
                  (evaluacion) =>
                    obtenerValor(evaluacion, "Estado", "estado") ===
                    "PUBLICADA"
                ).length
              }
            </strong>
            <span>Publicadas</span>
          </div>
        </div>
      </section>

      {mostrarFormulario && (
        <section className="de-formulario-panel">
          <div className="de-panel-heading">
            <div>
              <span className="de-seccion-etiqueta">
                CONFIGURACIÓN DE EVALUACIÓN
              </span>
              <h2>
                {evaluacionEditando
                  ? "Editar evaluación"
                  : "Crear nueva evaluación"}
              </h2>
              <p>
                Completa los datos generales y configura las preguntas.
              </p>
            </div>
          </div>

          <form onSubmit={guardarEvaluacion}>
            <div className="de-form-grid">
              <label className="de-campo de-campo-completo">
                Título de la evaluación
                <input
                  type="text"
                  name="titulo"
                  value={formulario.titulo}
                  onChange={cambiarCampo}
                  maxLength={180}
                  placeholder="Ej. Evaluación de fundamentos de programación"
                  required
                />
              </label>

              <label className="de-campo de-campo-completo">
                Descripción e instrucciones
                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={cambiarCampo}
                  placeholder="Indica las instrucciones que deben seguir los estudiantes..."
                  rows={3}
                />
              </label>

              <label className="de-campo">
                Tiempo límite (minutos)
                <input
                  type="number"
                  name="tiempoLimiteMinutos"
                  value={formulario.tiempoLimiteMinutos}
                  onChange={cambiarCampo}
                  min="1"
                  placeholder="Ej. 30"
                />
              </label>

              <label className="de-campo">
                Puntaje máximo
                <input
                  type="number"
                  name="puntajeMaximo"
                  value={formulario.puntajeMaximo}
                  onChange={cambiarCampo}
                  min="0"
                  step="0.01"
                />
              </label>

              <label className="de-campo">
                Nota mínima aprobatoria
                <input
                  type="number"
                  name="notaMinima"
                  value={formulario.notaMinima}
                  onChange={cambiarCampo}
                  min="0"
                  step="0.01"
                />
              </label>

              <label className="de-campo">
                Fecha de inicio
                <input
                  type="datetime-local"
                  name="fechaInicio"
                  value={formulario.fechaInicio}
                  onChange={cambiarCampo}
                  min={obtenerFechaHoraLocal()}
                  required
                />
              </label>

              <label className="de-campo">
                Fecha de finalización
                <input
                  type="datetime-local"
                  name="fechaFin"
                  value={formulario.fechaFin}
                  onChange={cambiarCampo}
                  min={formulario.fechaInicio || obtenerFechaHoraLocal()}
                />
              </label>
            </div>

            <div className="de-preguntas-heading">
              <div>
                <span className="de-seccion-etiqueta">CONTENIDO</span>
                <h3>Preguntas de la evaluación</h3>
                <p>
                  Agrega preguntas de opción múltiple y marca la respuesta
                  correcta.
                </p>
              </div>

              <button
                type="button"
                className="de-agregar-button"
                onClick={agregarPregunta}
              >
                + Agregar pregunta
              </button>
            </div>

            <div className="de-preguntas-lista">
              {preguntas.map((pregunta, indice) => (
                <article className="de-pregunta-card" key={indice}>
                  <div className="de-pregunta-top">
                    <div>
                      <span className="de-numero-pregunta">
                        PREGUNTA {String(indice + 1).padStart(2, "0")}
                      </span>
                      <h4>Opción múltiple</h4>
                    </div>

                    <button
                      type="button"
                      className="de-eliminar-button"
                      onClick={() => eliminarPregunta(indice)}
                    >
                      Eliminar
                    </button>
                  </div>

                  <label className="de-campo">
                    Enunciado de la pregunta
                    <textarea
                      value={pregunta.enunciado}
                      onChange={(e) =>
                        cambiarEnunciado(indice, e.target.value)
                      }
                      placeholder="Escribe aquí la pregunta..."
                      rows={2}
                    />
                  </label>

                  <div className="de-opciones-grid">
                    {pregunta.opciones.map((opcion, indiceOpcion) => (
                      <label
                        className={`de-opcion ${
                          pregunta.correcta === indiceOpcion
                            ? "de-opcion-correcta"
                            : ""
                        }`}
                        key={indiceOpcion}
                      >
                        <input
                          type="radio"
                          name={`correcta-${indice}`}
                          checked={pregunta.correcta === indiceOpcion}
                          onChange={() =>
                            cambiarRespuestaCorrecta(indice, indiceOpcion)
                          }
                        />

                        <span className="de-letra-opcion">
                          {String.fromCharCode(65 + indiceOpcion)}
                        </span>

                        <input
                          type="text"
                          value={opcion}
                          onChange={(e) =>
                            cambiarOpcion(
                              indice,
                              indiceOpcion,
                              e.target.value
                            )
                          }
                          placeholder={`Alternativa ${indiceOpcion + 1}`}
                        />
                      </label>
                    ))}
                  </div>

                  <p className="de-ayuda-correcta">
                    Selecciona el círculo de la alternativa correcta.
                  </p>
                </article>
              ))}
            </div>

            <div className="de-formulario-acciones">
              <button
                type="submit"
                className="de-guardar-button"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando..."
                  : evaluacionEditando
                    ? "Guardar cambios"
                    : "Guardar como borrador"}
              </button>

              <button
                type="button"
                className="de-cancelar-button"
                onClick={cancelarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="de-listado">
        <div className="de-listado-heading">
          <div>
            <span className="de-seccion-etiqueta">ADMINISTRACIÓN</span>
            <h2>Listado de evaluaciones</h2>
            <p>Consulta y modifica las evaluaciones de este curso.</p>
          </div>

          {!mostrarFormulario && (
            <button
              type="button"
              className="de-crear-button"
              onClick={abrirNuevaEvaluacion}
            >
              + Nueva evaluación
            </button>
          )}
        </div>

        {cargando ? (
          <div className="de-estado">
            <span className="de-spinner"></span>
            <p>Cargando evaluaciones...</p>
          </div>
        ) : evaluaciones.length === 0 ? (
          <div className="de-vacio">
            <div className="de-vacio-icono">▤</div>
            <h3>Aún no hay evaluaciones</h3>
            <p>
              Crea la primera evaluación para comenzar a medir el aprendizaje
              de tus estudiantes.
            </p>

            {!mostrarFormulario && (
              <button
                type="button"
                className="de-crear-button"
                onClick={abrirNuevaEvaluacion}
              >
                Crear primera evaluación
              </button>
            )}
          </div>
        ) : (
          <div className="de-evaluaciones-grid">
            {evaluaciones.map((evaluacion) => {
              const id = obtenerValor(
                evaluacion,
                "EvaluacionID",
                "evaluacionID"
              );

              const titulo = obtenerValor(
                evaluacion,
                "Titulo",
                "titulo"
              );

              const estado = obtenerValor(
                evaluacion,
                "Estado",
                "estado"
              );

              let cantidadPreguntas = 0;

              try {
                const contenido = JSON.parse(
                  obtenerValor(
                    evaluacion,
                    "ContenidoJSON",
                    "contenidoJSON"
                  ) || "{}"
                );

                cantidadPreguntas = contenido.preguntas?.length || 0;
              } catch {
                cantidadPreguntas = 0;
              }

              const puedePublicar =
                estado === "BORRADOR" || estado === "RETIRADA";

              const puedeRetirar = estado === "PUBLICADA";

              return (
                <article className="de-evaluacion-card" key={id}>
                  <div className="de-card-top">
                    <span className="de-card-icono">▤</span>
                    <span
                      className={`de-estado-badge ${obtenerClaseEstado(estado)}`}
                    >
                      {estado || "BORRADOR"}
                    </span>
                  </div>

                  <h3>{titulo}</h3>

                  <p className="de-card-descripcion">
                    {obtenerValor(
                      evaluacion,
                      "Descripcion",
                      "descripcion"
                    ) || "Sin descripción registrada."}
                  </p>

                  <div className="de-card-datos">
                    <span>
                      <strong>{cantidadPreguntas}</strong> preguntas
                    </span>

                    <span>
                      <strong>
                        {obtenerValor(
                          evaluacion,
                          "TiempoLimiteMinutos",
                          "tiempoLimiteMinutos"
                        ) || "—"}
                      </strong>{" "}
                      min
                    </span>
                  </div>

                  <button
                    type="button"
                    className="de-editar-button"
                    onClick={() => editarEvaluacion(evaluacion)}
                    disabled={
                      estado === "FINALIZADA" ||
                      cambiandoEstado === id
                    }
                  >
                    {cambiandoEstado === id
                      ? "Procesando..."
                      : "Editar evaluación"}
                  </button>

                  {(puedePublicar || puedeRetirar) && (
                    <button
                      type="button"
                      className={`de-estado-button ${
                        puedePublicar
                          ? "de-publicar-button"
                          : "de-retirar-button"
                      }`}
                      onClick={() => gestionarEstado(evaluacion)}
                      disabled={cambiandoEstado === id}
                    >
                      {cambiandoEstado === id
                        ? "Procesando..."
                        : puedePublicar
                          ? "Publicar evaluación"
                          : "Retirar evaluación"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
