
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";

import {
  obtenerContenidosCursoEstudiante,
  descargarArchivoCursoEstudiante,
  obtenerEvaluacionesEstudiante,
  obtenerEvaluacionEstudiante,
  iniciarEvaluacionEstudiante,
  enviarEvaluacionEstudiante,
  marcarContenidoCompletadoEstudiante
} from "../services/estudianteService";

import "../styles/EstudianteContenido.css";

// =====================================================
// UTILIDADES
// =====================================================

function renderizarHTMLSeguro(contenido) {
  if (contenido === null || contenido === undefined || contenido === "") {
    return "";
  }

  return {
    __html: DOMPurify.sanitize(String(contenido))
  };
}

function obtenerUrlEmbed(enlace) {
  if (!enlace) return null;

  try {
    const url = new URL(enlace);

    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();

    if (
      host === "youtube.com" ||
      host === "www.youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com" ||
      host === "www.youtube-nocookie.com"
    ) {
      const videoID =
        url.searchParams.get("v") ||
        url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];

      if (videoID && /^[a-zA-Z0-9_-]{11}$/.test(videoID)) {
        return `https://www.youtube-nocookie.com/embed/${videoID}`;
      }
    }

    if (host === "youtu.be") {
      const videoID = url.pathname.split("/").filter(Boolean)[0];

      if (videoID && /^[a-zA-Z0-9_-]{11}$/.test(videoID)) {
        return `https://www.youtube-nocookie.com/embed/${videoID}`;
      }
    }

    if (
      host === "vimeo.com" ||
      host === "www.vimeo.com" ||
      host === "player.vimeo.com"
    ) {
      const videoID = url.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];

      if (videoID) {
        return `https://player.vimeo.com/video/${videoID}`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function obtenerCampo(objeto, ...nombres) {
  if (!objeto) return undefined;

  for (const nombre of nombres) {
    if (objeto[nombre] !== undefined && objeto[nombre] !== null) {
      return objeto[nombre];
    }
  }

  return undefined;
}

function obtenerIDEvaluacion(evaluacion) {
  return obtenerCampo(
    evaluacion,
    "EvaluacionID",
    "evaluacionID",
    "evaluacionId"
  );
}

function formatearTiempo(segundos) {
  if (segundos === null || segundos === undefined) return "--:--";

  const total = Math.max(0, segundos);
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const segundosRestantes = total % 60;

  const formato = (valor) => String(valor).padStart(2, "0");

  if (horas > 0) {
    return `${formato(horas)}:${formato(minutos)}:${formato(segundosRestantes)}`;
  }

  return `${formato(minutos)}:${formato(segundosRestantes)}`;
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function EstudianteContenido() {
  const { cursoId } = useParams();
  const navigate = useNavigate();

  const [curso, setCurso] = useState(null);
  const [contenidos, setContenidos] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);
  const [modulosAbiertos, setModulosAbiertos] = useState({});
  const [cargando, setCargando] = useState(true);
  const [descargando, setDescargando] = useState(null);
  const [error, setError] = useState("");

  // Seguimiento del progreso
  const [marcandoCompletado, setMarcandoCompletado] = useState(null);

  // Evaluaciones
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [cargandoEvaluaciones, setCargandoEvaluaciones] = useState(true);
  const [evaluacionActual, setEvaluacionActual] = useState(null);
  const [intentoID, setIntentoID] = useState(null);
  const [preguntas, setPreguntas] = useState([]);
  const [respuestasSeleccionadas, setRespuestasSeleccionadas] = useState({});
  const [segundosRestantes, setSegundosRestantes] = useState(null);
  const [cargandoEvaluacion, setCargandoEvaluacion] = useState(false);
  const [enviandoEvaluacion, setEnviandoEvaluacion] = useState(false);
  const [resultadoEvaluacion, setResultadoEvaluacion] = useState(null);
  const [errorEvaluacion, setErrorEvaluacion] = useState("");

  // Evita envíos duplicados.
  const entregaIniciadaRef = useRef(false);

  // =====================================================
  // CARGAR CONTENIDO DEL CURSO
  // =====================================================

  useEffect(() => {
    async function cargarContenido() {
      try {
        setCargando(true);
        setError("");

        const resultado =
          await obtenerContenidosCursoEstudiante(cursoId);

        const lista = resultado.contenidos || [];

        setCurso(resultado.curso || null);
        setContenidos(lista);

        const listaModulos = lista.filter(
          (item) =>
            String(item.TipoContenido || "").toUpperCase() === "MODULO"
        );

        const primeraLeccion = lista.find(
          (item) =>
            String(item.TipoContenido || "").toUpperCase() === "LECCION"
        );

        setModulosAbiertos(
          Object.fromEntries(
            listaModulos.map((modulo) => [modulo.ContenidoID, true])
          )
        );

        setSeleccionado(primeraLeccion || listaModulos[0] || null);
      } catch (err) {
        setError(
          err.message || "No se pudo cargar el contenido del curso."
        );
      } finally {
        setCargando(false);
      }
    }

    cargarContenido();
  }, [cursoId]);

  // =====================================================
  // CARGAR EVALUACIONES
  // =====================================================

  useEffect(() => {
    async function cargarEvaluaciones() {
      try {
        setCargandoEvaluaciones(true);
        setErrorEvaluacion("");

        const resultado = await obtenerEvaluacionesEstudiante(cursoId);

        const lista = Array.isArray(resultado)
          ? resultado
          : resultado.evaluaciones || resultado.contenidos || [];

        setEvaluaciones(lista);
      } catch (err) {
        setErrorEvaluacion(
          err.message || "No se pudieron cargar las evaluaciones."
        );
      } finally {
        setCargandoEvaluaciones(false);
      }
    }

    cargarEvaluaciones();
  }, [cursoId]);

  const modulos = useMemo(() => {
    return contenidos
      .filter(
        (item) =>
          String(item.TipoContenido || "").toUpperCase() === "MODULO"
      )
      .sort((a, b) => (a.Orden || 0) - (b.Orden || 0));
  }, [contenidos]);

  function obtenerHijos(contenidoID, tipo) {
    return contenidos
      .filter(
        (item) =>
          Number(item.ContenidoPadreID) === Number(contenidoID) &&
          String(item.TipoContenido || "").toUpperCase() === tipo
      )
      .sort((a, b) => (a.Orden || 0) - (b.Orden || 0));
  }

  // =====================================================
  // ESTADO DE COMPLETADO
  // =====================================================

  function contenidoCompletado(contenido) {
    return (
      contenido?.Completado === true ||
      contenido?.completado === true ||
      String(contenido?.Completado || "").toLowerCase() === "true" ||
      String(contenido?.completado || "").toLowerCase() === "true"
    );
  }

  async function actualizarContenidoCurso() {
    const resultado = await obtenerContenidosCursoEstudiante(cursoId);

    setCurso(resultado.curso || null);
    setContenidos(resultado.contenidos || []);
  }

  async function marcarComoCompletado(contenido) {
    if (!contenido?.ContenidoID || marcandoCompletado) return;

    if (contenidoCompletado(contenido)) return;

    try {
      setMarcandoCompletado(contenido.ContenidoID);
      setError("");

      await marcarContenidoCompletadoEstudiante(
        cursoId,
        contenido.ContenidoID
      );

      await actualizarContenidoCurso();
    } catch (err) {
      setError(
        err.message || "No se pudo actualizar el progreso del contenido."
      );
    } finally {
      setMarcandoCompletado(null);
    }
  }

  function alternarModulo(moduloID) {
    setModulosAbiertos((actuales) => ({
      ...actuales,
      [moduloID]: !actuales[moduloID]
    }));
  }

  // =====================================================
  // DESCARGAR ARCHIVOS
  // =====================================================

  async function manejarDescarga(archivo) {
    try {
      setDescargando(archivo.ContenidoID);
      setError("");

      const blob = await descargarArchivoCursoEstudiante(
        cursoId,
        archivo.ContenidoID
      );

      const url = window.URL.createObjectURL(blob);
      const enlace = document.createElement("a");

      enlace.href = url;
      enlace.download =
        archivo.NombreArchivo || archivo.Titulo || "material";

      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "No se pudo descargar el archivo.");
    } finally {
      setDescargando(null);
    }
  }

  // =====================================================
  // ABRIR EVALUACIÓN E INICIAR O RECUPERAR INTENTO
  // =====================================================

  async function abrirEvaluacion(evaluacion) {
    const evaluacionID = obtenerIDEvaluacion(evaluacion);

    if (!evaluacionID) {
      setErrorEvaluacion("No se pudo identificar la evaluación.");
      return;
    }

    try {
      setCargandoEvaluacion(true);
      setErrorEvaluacion("");
      setResultadoEvaluacion(null);
      setRespuestasSeleccionadas({});
      setPreguntas([]);
      setEvaluacionActual(null);
      setIntentoID(null);
      setSegundosRestantes(null);

      entregaIniciadaRef.current = false;
      setSeleccionado(null);

      const inicio = await iniciarEvaluacionEstudiante(
        cursoId,
        evaluacionID
      );

      if (!inicio.intentoID) {
        throw new Error(
          "El servidor no devolvió el identificador del intento."
        );
      }

      setIntentoID(inicio.intentoID);

      setSegundosRestantes(
        inicio.segundosRestantes === null ||
        inicio.segundosRestantes === undefined
          ? null
          : Number(inicio.segundosRestantes)
      );

      const resultado = await obtenerEvaluacionEstudiante(
        cursoId,
        evaluacionID
      );

      const datos = resultado.evaluacion || resultado;

      setEvaluacionActual({
        ...datos,
        EvaluacionID: evaluacionID
      });

      setPreguntas(datos.preguntas || datos.Preguntas || []);
    } catch (err) {
      setErrorEvaluacion(
        err.message || "No se pudo iniciar la evaluación."
      );

      setIntentoID(null);
      setSegundosRestantes(null);
    } finally {
      setCargandoEvaluacion(false);
    }
  }

  function seleccionarRespuesta(indicePregunta, indiceOpcion) {
    if (enviandoEvaluacion || entregaIniciadaRef.current) return;

    setRespuestasSeleccionadas((actuales) => ({
      ...actuales,
      [indicePregunta]: indiceOpcion
    }));
  }

  // =====================================================
  // ENTREGAR EVALUACIÓN
  // =====================================================

  async function entregarEvaluacion(automatico = false) {
    if (!evaluacionActual || !intentoID) return;

    if (entregaIniciadaRef.current || enviandoEvaluacion) return;

    const cantidadRespondidas = Object.keys(
      respuestasSeleccionadas
    ).length;

    if (
      !automatico &&
      cantidadRespondidas < preguntas.length &&
      !window.confirm(
        `Has respondido ${cantidadRespondidas} de ${preguntas.length} preguntas. Las preguntas sin responder tendrán cero puntos. ¿Deseas entregar la evaluación?`
      )
    ) {
      return;
    }

    const respuestas = preguntas
      .map((_, indice) => {
        const opcion = respuestasSeleccionadas[indice];

        if (opcion === undefined || opcion === null) {
          return null;
        }

        return {
          pregunta: indice,
          opcionSeleccionada: opcion
        };
      })
      .filter(Boolean);

    entregaIniciadaRef.current = true;

    try {
      setEnviandoEvaluacion(true);
      setErrorEvaluacion("");

      const resultado = await enviarEvaluacionEstudiante(
        cursoId,
        evaluacionActual.EvaluacionID,
        intentoID,
        respuestas
      );

      setResultadoEvaluacion(resultado);
      setEvaluacionActual(null);
      setPreguntas([]);
      setRespuestasSeleccionadas({});
      setIntentoID(null);
      setSegundosRestantes(null);

      const listaActualizada =
        await obtenerEvaluacionesEstudiante(cursoId);

      setEvaluaciones(
        Array.isArray(listaActualizada)
          ? listaActualizada
          : listaActualizada.evaluaciones ||
              listaActualizada.contenidos ||
              []
      );

      // Actualizar el porcentaje del curso después de la evaluación.
      await actualizarContenidoCurso();
    } catch (err) {
      setErrorEvaluacion(
        err.message ||
          "No se pudo enviar la evaluación. Puedes volver a intentar el envío."
      );
    } finally {
      setEnviandoEvaluacion(false);
    }
  }

  // =====================================================
  // TEMPORIZADOR Y ENVÍO AUTOMÁTICO
  // =====================================================

  useEffect(() => {
    if (
      !evaluacionActual ||
      segundosRestantes === null ||
      segundosRestantes === undefined ||
      resultadoEvaluacion ||
      enviandoEvaluacion
    ) {
      return undefined;
    }

    if (segundosRestantes <= 0) {
      if (!entregaIniciadaRef.current) {
        entregarEvaluacion(true);
      }

      return undefined;
    }

    const intervalo = window.setInterval(() => {
      setSegundosRestantes((actual) => {
        if (actual === null || actual === undefined) return actual;
        return Math.max(0, actual - 1);
      });
    }, 1000);

    return () => window.clearInterval(intervalo);
  }, [
    segundosRestantes,
    evaluacionActual,
    resultadoEvaluacion,
    enviandoEvaluacion
  ]);

  // =====================================================
  // VOLVER A CONTENIDOS
  // =====================================================

  function volverAContenidos() {
    if (evaluacionActual && intentoID && !resultadoEvaluacion) {
      const confirmar = window.confirm(
        "Si sales de la evaluación, el tiempo seguirá avanzando. Podrás recuperar el intento al volver a abrirla. ¿Deseas continuar?"
      );

      if (!confirmar) return false;
    }

    setEvaluacionActual(null);
    setPreguntas([]);
    setRespuestasSeleccionadas({});
    setResultadoEvaluacion(null);
    setErrorEvaluacion("");
    setIntentoID(null);
    setSegundosRestantes(null);

    entregaIniciadaRef.current = false;

    return true;
  }

  // =====================================================
  // BOTÓN PARA MARCAR ELEMENTO COMPLETADO
  // =====================================================

  function renderizarEstadoCompletado(contenido, etiqueta) {
    const completado = contenidoCompletado(contenido);
    const guardando =
      marcandoCompletado === contenido?.ContenidoID;

    return (
      <div className="aprendizaje-completar">
        {completado ? (
          <span className="aprendizaje-completado">
            ✓ {etiqueta} completada
          </span>
        ) : (
          <button
            type="button"
            disabled={guardando || marcandoCompletado !== null}
            onClick={() => marcarComoCompletado(contenido)}
          >
            {guardando
              ? "Guardando progreso..."
              : `Marcar ${etiqueta.toLowerCase()} como completada`}
          </button>
        )}
      </div>
    );
  }

  // =====================================================
  // ARCHIVOS Y VIDEOS
  // =====================================================

  function renderizarArchivo(archivo) {
    const esVideo =
      String(archivo.TipoArchivo || "").toUpperCase() === "VIDEO_URL";

    if (esVideo) {
      const urlEmbed = obtenerUrlEmbed(archivo.ArchivoURL);

      return (
        <div
          className="aprendizaje-video"
          key={archivo.ContenidoID}
        >
          <div className="aprendizaje-video-titulo">
            <span>▶</span>

            <div>
              <strong>{archivo.Titulo}</strong>
              <small>Clase pregrabada</small>
            </div>
          </div>

          {urlEmbed ? (
            <div className="aprendizaje-video-reproductor">
              <iframe
                src={urlEmbed}
                title={archivo.Titulo || "Clase pregrabada"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <p className="aprendizaje-video-error">
              El enlace de este video no es válido o no pertenece a
              YouTube o Vimeo.
            </p>
          )}

          {renderizarEstadoCompletado(archivo, "Video")}
        </div>
      );
    }

    return (
      <div
        className="aprendizaje-archivo"
        key={archivo.ContenidoID}
      >
        <div className="aprendizaje-archivo-info">
          <span className="aprendizaje-archivo-icono">▤</span>

          <div>
            <strong>
              {archivo.NombreArchivo || archivo.Titulo}
            </strong>

            <small>
              {archivo.TipoArchivo || "Archivo adjunto"}
              {archivo.TamanoArchivo
                ? ` · ${(archivo.TamanoArchivo / (1024 * 1024)).toFixed(2)} MB`
                : ""}
            </small>
          </div>
        </div>

        <button
          type="button"
          disabled={descargando === archivo.ContenidoID}
          onClick={() => manejarDescarga(archivo)}
        >
          {descargando === archivo.ContenidoID
            ? "Descargando..."
            : "Descargar"}

          <span>↓</span>
        </button>

        {renderizarEstadoCompletado(archivo, "Material")}
      </div>
    );
  }

  function renderizarArchivos(contenidoID) {
    const archivos = obtenerHijos(contenidoID, "ARCHIVO");

    if (archivos.length === 0) return null;

    return (
      <div className="aprendizaje-archivos">
        <h3>Material educativo</h3>

        {archivos.map((archivo) => renderizarArchivo(archivo))}
      </div>
    );
  }

  // =====================================================
  // MÓDULOS Y LECCIONES
  // =====================================================

  function renderizarModulo(modulo) {
    const lecciones = obtenerHijos(modulo.ContenidoID, "LECCION");
    const archivosModulo = obtenerHijos(modulo.ContenidoID, "ARCHIVO");
    const abierto = Boolean(modulosAbiertos[modulo.ContenidoID]);

    return (
      <div className="aprendizaje-modulo" key={modulo.ContenidoID}>
        <button
          type="button"
          className={`aprendizaje-modulo-boton ${
            seleccionado?.ContenidoID === modulo.ContenidoID
              ? "aprendizaje-seleccionado"
              : ""
          }`}
          onClick={() => {
            if (!volverAContenidos()) return;

            alternarModulo(modulo.ContenidoID);
            setSeleccionado(modulo);
          }}
        >
          <span className="aprendizaje-modulo-icono">▤</span>

          <span className="aprendizaje-modulo-titulo">
            {modulo.Titulo}
            <small>{lecciones.length} lecciones</small>
          </span>

          <span className="aprendizaje-flecha">
            {abierto ? "⌄" : "›"}
          </span>
        </button>

        {abierto && (
          <div className="aprendizaje-lecciones">
            {lecciones.map((leccion) => (
              <button
                type="button"
                key={leccion.ContenidoID}
                className={`aprendizaje-leccion ${
                  seleccionado?.ContenidoID === leccion.ContenidoID
                    ? "aprendizaje-leccion-activa"
                    : ""
                }`}
                onClick={() => {
                  if (!volverAContenidos()) return;
                  setSeleccionado(leccion);
                }}
              >
                <span>
                  {contenidoCompletado(leccion) ? "✓" : "▹"}
                </span>

                <span className="aprendizaje-leccion-texto">
                  {leccion.Titulo}
                </span>

                {contenidoCompletado(leccion) && (
                  <small className="aprendizaje-estado-completado">
                    Completada
                  </small>
                )}
              </button>
            ))}

            {archivosModulo.length > 0 && (
              <div className="aprendizaje-archivos-modulo">
                {archivosModulo.map((archivo) => {
                  const esVideo =
                    String(archivo.TipoArchivo || "").toUpperCase() ===
                    "VIDEO_URL";

                  return (
                    <button
                      type="button"
                      className="aprendizaje-leccion aprendizaje-archivo-enlace"
                      key={archivo.ContenidoID}
                      onClick={() => {
                        if (!volverAContenidos()) return;

                        if (esVideo) {
                          setSeleccionado(modulo);
                        } else {
                          manejarDescarga(archivo);
                        }
                      }}
                      disabled={
                        !esVideo &&
                        descargando === archivo.ContenidoID
                      }
                    >
                      <span>
                        {contenidoCompletado(archivo)
                          ? "✓"
                          : esVideo
                            ? "▶"
                            : "↓"}
                      </span>

                      {descargando === archivo.ContenidoID
                        ? "Descargando..."
                        : archivo.NombreArchivo || archivo.Titulo}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =====================================================
  // LISTADO DE EVALUACIONES - INTENTOS ILIMITADOS
  // =====================================================

  function renderizarListaEvaluaciones() {
    if (cargandoEvaluaciones) {
      return (
        <p className="evaluacion-mensaje">
          Cargando evaluaciones...
        </p>
      );
    }

    if (evaluaciones.length === 0) {
      return (
        <p className="evaluacion-mensaje">
          Este curso todavía no tiene evaluaciones publicadas.
        </p>
      );
    }

    return evaluaciones.map((evaluacion) => {
      const id = obtenerIDEvaluacion(evaluacion);

      const titulo =
        obtenerCampo(evaluacion, "Titulo", "titulo") ||
        "Evaluación sin título";

      const disponible = obtenerCampo(
        evaluacion,
        "disponible",
        "Disponible"
      );

      const estado = obtenerCampo(
        evaluacion,
        "estadoDisponibilidad",
        "EstadoDisponibilidad"
      );

      const puedeAbrir =
        disponible !== false &&
        String(disponible).toLowerCase() !== "false" &&
        estado !== "FUERA_DE_FECHA";

      const ultimoPuntaje = obtenerCampo(
        evaluacion,
        "UltimoPuntaje",
        "ultimoPuntaje"
      );

      return (
        <div className="evaluacion-tarjeta" key={id}>
          <div className="evaluacion-tarjeta-icono">✓</div>

          <div className="evaluacion-tarjeta-info">
            <strong>{titulo}</strong>

            <small>Intentos ilimitados</small>

            {evaluacion.TiempoLimiteMinutos && (
              <small>
                Tiempo límite: {evaluacion.TiempoLimiteMinutos} minutos
              </small>
            )}

            {ultimoPuntaje !== undefined && ultimoPuntaje !== null && (
              <small>Último puntaje: {ultimoPuntaje}</small>
            )}

            {estado === "FUERA_DE_FECHA" && (
              <small className="evaluacion-no-disponible">
                Fuera del periodo disponible
              </small>
            )}
          </div>

          <button
            type="button"
            disabled={!puedeAbrir}
            onClick={() => abrirEvaluacion(evaluacion)}
          >
            {puedeAbrir ? "Resolver" : "No disponible"}
          </button>
        </div>
      );
    });
  }

  // =====================================================
  // PANTALLA DE EVALUACIÓN Y RESULTADOS
  // =====================================================

  function renderizarEvaluacion() {
    if (cargandoEvaluacion) {
      return (
        <div className="evaluacion-cargando">
          <div className="aprendizaje-spinner" />
          <p>Preparando evaluación...</p>
        </div>
      );
    }

    if (resultadoEvaluacion) {
      const puntaje = obtenerCampo(
        resultadoEvaluacion,
        "puntajeObtenido",
        "PuntajeObtenido"
      );

      const maximo = obtenerCampo(
        resultadoEvaluacion,
        "puntajeMaximo",
        "PuntajeMaximo"
      );

      const aprobado = obtenerCampo(
        resultadoEvaluacion,
        "aprobado",
        "Aprobado"
      );

      const mensaje = obtenerCampo(
        resultadoEvaluacion,
        "mensaje",
        "Mensaje"
      );

      const tiempoAgotado = obtenerCampo(
        resultadoEvaluacion,
        "tiempoAgotado",
        "TiempoAgotado"
      );

      return (
        <div className="evaluacion-resultado">
          <div className="evaluacion-resultado-icono">
            {aprobado === true ? "✓" : aprobado === false ? "!" : "★"}
          </div>

          <span>RESULTADO DE LA EVALUACIÓN</span>
          <h2>{mensaje || "Evaluación finalizada"}</h2>

          {tiempoAgotado && (
            <p className="evaluacion-desaprobado">
              El tiempo límite terminó y se cerró tu intento.
            </p>
          )}

          <div className="evaluacion-puntaje">
            <strong>{puntaje ?? "—"}</strong>
            <span>/ {maximo ?? "—"} puntos</span>
          </div>

          {aprobado === true && (
            <p className="evaluacion-aprobado">
              ¡Felicidades! Has aprobado la evaluación.
            </p>
          )}

          {aprobado === false && (
            <p className="evaluacion-desaprobado">
              No alcanzaste la nota mínima de aprobación.
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setResultadoEvaluacion(null);
              setErrorEvaluacion("");
            }}
          >
            Volver a las evaluaciones
          </button>
        </div>
      );
    }

    if (evaluacionActual) {
      const cantidadRespondidas = Object.keys(
        respuestasSeleccionadas
      ).length;

      const tiempoLimitado =
        segundosRestantes !== null &&
        segundosRestantes !== undefined;

      const tiempoCritico =
        tiempoLimitado && segundosRestantes <= 60;

      return (
        <div className="evaluacion-resolver">
          <button
            type="button"
            className="evaluacion-volver"
            onClick={volverAContenidos}
          >
            ← Volver a evaluaciones
          </button>

          <div className="evaluacion-resolver-cabecera">
            <span>EVALUACIÓN DEL CURSO</span>

            <h2>
              {obtenerCampo(
                evaluacionActual,
                "titulo",
                "Titulo",
                "Título"
              ) || "Evaluación"}
            </h2>

            <p>
              {obtenerCampo(
                evaluacionActual,
                "descripcion",
                "Descripcion",
                "Descripción"
              )}
            </p>

            {evaluacionActual.tiempoLimiteMinutos && (
              <small>
                Tiempo límite: {evaluacionActual.tiempoLimiteMinutos} minutos
              </small>
            )}
          </div>

          {tiempoLimitado && (
            <div
              className={`evaluacion-temporizador ${
                tiempoCritico ? "evaluacion-temporizador-critico" : ""
              }`}
            >
              <div>
                <span className="evaluacion-temporizador-icono">◷</span>

                <div>
                  <small>TIEMPO RESTANTE</small>
                  <strong>{formatearTiempo(segundosRestantes)}</strong>
                </div>
              </div>

              {tiempoCritico && (
                <span className="evaluacion-tiempo-aviso">
                  ¡Queda poco tiempo!
                </span>
              )}
            </div>
          )}

          {errorEvaluacion && (
            <div className="evaluacion-error">
              {errorEvaluacion}

              {entregaIniciadaRef.current && (
                <button
                  type="button"
                  onClick={() => {
                    entregaIniciadaRef.current = false;
                    entregarEvaluacion(true);
                  }}
                >
                  Reintentar envío
                </button>
              )}
            </div>
          )}

          {preguntas.length === 0 ? (
            <p className="evaluacion-mensaje">
              Esta evaluación no contiene preguntas.
            </p>
          ) : (
            <>
              {preguntas.map((pregunta, indice) => {
                const opciones =
                  pregunta.opciones || pregunta.Opciones || [];

                return (
                  <div
                    className="evaluacion-pregunta"
                    key={indice}
                  >
                    <h3>
                      Pregunta {indice + 1} de {preguntas.length}
                    </h3>

                    <p>
                      {pregunta.enunciado ||
                        pregunta.Enunciado ||
                        `Pregunta ${indice + 1}`}
                    </p>

                    <div className="evaluacion-opciones">
                      {opciones.map((opcion, indiceOpcion) => (
                        <label
                          key={indiceOpcion}
                          className={`evaluacion-opcion ${
                            respuestasSeleccionadas[indice] === indiceOpcion
                              ? "evaluacion-opcion-seleccionada"
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name={`pregunta-${indice}`}
                            checked={
                              respuestasSeleccionadas[indice] ===
                              indiceOpcion
                            }
                            disabled={
                              enviandoEvaluacion ||
                              entregaIniciadaRef.current
                            }
                            onChange={() =>
                              seleccionarRespuesta(indice, indiceOpcion)
                            }
                          />

                          <span>{opcion}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="evaluacion-entrega">
                <p>
                  Respondidas: {cantidadRespondidas} de {preguntas.length}
                </p>

                <button
                  type="button"
                  disabled={
                    enviandoEvaluacion ||
                    entregaIniciadaRef.current
                  }
                  onClick={() => entregarEvaluacion(false)}
                >
                  {enviandoEvaluacion
                    ? "Enviando respuestas..."
                    : "Entregar evaluación"}
                </button>
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className="evaluacion-listado">
        <div className="evaluacion-listado-cabecera">
          <span>EVALUACIONES DEL CURSO</span>
          <h2>Evaluaciones</h2>
          <p>
            Resuelve las evaluaciones que tu docente ha publicado.
            Puedes repetirlas las veces que necesites.
          </p>
        </div>

        {errorEvaluacion && (
          <div className="evaluacion-error">
            {errorEvaluacion}

            <button
              type="button"
              onClick={() => setErrorEvaluacion("")}
            >
              ×
            </button>
          </div>
        )}

        {renderizarListaEvaluaciones()}
      </div>
    );
  }

  // =====================================================
  // RENDERIZADO PRINCIPAL
  // =====================================================

  const porcentajeProgreso = Math.min(
    100,
    Math.max(0, Number(curso?.PorcentajeAvance || 0))
  );

  return (
    <div className="aprendizaje-layout">
      {cargando ? (
        <div className="aprendizaje-estado">
          <div className="aprendizaje-spinner" />
          <p>Cargando contenido del curso...</p>
        </div>
      ) : error && !curso ? (
        <div className="aprendizaje-error-principal">
          <h2>No se pudo abrir el curso</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => navigate("/estudiante/cursos")}
          >
            Volver a mis cursos
          </button>
        </div>
      ) : (
        <>
          <section className="aprendizaje-encabezado">
            <span>MI ESPACIO DE APRENDIZAJE</span>

            <h1>{curso?.NombreCurso || "Contenido del curso"}</h1>

            {curso?.Descripcion ? (
              <div
                className="aprendizaje-descripcion-rich"
                dangerouslySetInnerHTML={renderizarHTMLSeguro(
                  curso.Descripcion
                )}
              />
            ) : (
              <p>
                Explora los módulos y continúa con tu aprendizaje.
              </p>
            )}

            <div className="aprendizaje-progreso">
              <div className="aprendizaje-progreso-info">
                <span>PROGRESO DEL CURSO</span>
                <strong>{Math.round(porcentajeProgreso)}%</strong>
              </div>

              <div className="aprendizaje-progreso-barra">
                <div
                  className="aprendizaje-progreso-valor"
                  style={{
                    width: `${porcentajeProgreso}%`
                  }}
                />
              </div>
            </div>
          </section>

          {error && (
            <div className="aprendizaje-alerta">
              {error}

              <button
                type="button"
                onClick={() => setError("")}
              >
                ×
              </button>
            </div>
          )}

          <main className="aprendizaje-contenido">
            <aside className="aprendizaje-sidebar">
              <div className="aprendizaje-sidebar-titulo">
                <div>
                  <span>CONTENIDO DEL CURSO</span>
                  <h2>Temario</h2>
                </div>

                <span className="aprendizaje-contador">
                  {modulos.length}
                </span>
              </div>

              {modulos.length === 0 ? (
                <div className="aprendizaje-sin-modulos">
                  <span>▤</span>

                  <p>
                    Este curso todavía no tiene módulos publicados.
                  </p>
                </div>
              ) : (
                <div className="aprendizaje-lista-modulos">
                  {modulos.map(renderizarModulo)}
                </div>
              )}

              <div className="evaluacion-sidebar">
                <div className="evaluacion-sidebar-titulo">
                  <span>✓</span>

                  <div>
                    <strong>Evaluaciones</strong>
                    <small>{evaluaciones.length} disponibles</small>
                  </div>
                </div>

                <button
                  type="button"
                  className={`evaluacion-sidebar-boton ${
                    !seleccionado && !evaluacionActual
                      ? "evaluacion-sidebar-activa"
                      : ""
                  }`}
                  onClick={() => {
                    if (!volverAContenidos()) return;
                    setSeleccionado(null);
                  }}
                >
                  Ver evaluaciones
                  <span>›</span>
                </button>
              </div>
            </aside>

            <section className="aprendizaje-panel">
              {evaluacionActual ||
              resultadoEvaluacion ||
              cargandoEvaluacion ||
              !seleccionado ? (
                renderizarEvaluacion()
              ) : (
                <>
                  <div className="aprendizaje-panel-cabecera">
                    <span>
                      {String(seleccionado.TipoContenido).toUpperCase() ===
                      "MODULO"
                        ? "MÓDULO"
                        : "LECCIÓN"}
                    </span>

                    <h2>{seleccionado.Titulo}</h2>

                    {seleccionado.Descripcion && (
                      <div
                        className="aprendizaje-descripcion-rich"
                        dangerouslySetInnerHTML={renderizarHTMLSeguro(
                          seleccionado.Descripcion
                        )}
                      />
                    )}
                  </div>

                  {String(seleccionado.TipoContenido).toUpperCase() ===
                    "LECCION" && (
                    <>
                      <div className="aprendizaje-texto">
                        {seleccionado.TextoContenido ? (
                          <div
                            className="aprendizaje-texto-contenido"
                            dangerouslySetInnerHTML={renderizarHTMLSeguro(
                              seleccionado.TextoContenido
                            )}
                          />
                        ) : (
                          <div className="aprendizaje-sin-texto">
                            Esta lección no tiene texto educativo.
                          </div>
                        )}
                      </div>

                      {renderizarEstadoCompletado(
                        seleccionado,
                        "Lección"
                      )}
                    </>
                  )}

                  {renderizarArchivos(seleccionado.ContenidoID)}
                </>
              )}
            </section>
          </main>
        </>
      )}
    </div>
  );
}
