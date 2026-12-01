
import { useCallback, useEffect, useState } from "react";

import {
  obtenerMentoriasEstudiante
} from "../services/mentoriaService";

import "../styles/Mentorias.css";

function obtenerVideoYouTube(enlace) {
  if (!enlace) return null;

  try {
    const url = new URL(enlace);
    const host = url.hostname.replace(/^www\./, "");

    let videoID = null;

    if (host === "youtu.be") {
      videoID = url.pathname.split("/").filter(Boolean)[0];
    } else if (
      host === "youtube.com" ||
      host.endsWith(".youtube.com")
    ) {
      if (url.pathname === "/watch") {
        videoID = url.searchParams.get("v");
      } else {
        const partes = url.pathname.split("/").filter(Boolean);

        if (["live", "embed", "shorts"].includes(partes[0])) {
          videoID = partes[1];
        }
      }
    }

    if (!videoID || !/^[a-zA-Z0-9_-]{6,}$/.test(videoID)) {
      return null;
    }

    return `https://www.youtube.com/embed/${videoID}`;
  } catch {
    return null;
  }
}

function formatearFecha(fecha) {
  if (!fecha) return "Fecha no disponible";

  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return "Fecha no disponible";
  }

  return fechaConvertida.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function TarjetaMentoria({ mentoria, enVivo }) {
  const video = obtenerVideoYouTube(mentoria.EnlaceYouTube);

  return (
    <article className="mentorias-estudiante-card">
      <div className="mentorias-video">
        {video ? (
          <iframe
            src={video}
            title={mentoria.Titulo || "Mentoría en vivo"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <div className="mentorias-video-error">
            <span>No se pudo cargar el reproductor.</span>

            <a
              href={mentoria.EnlaceYouTube}
              target="_blank"
              rel="noreferrer"
            >
              Abrir en YouTube
            </a>
          </div>
        )}
      </div>

      <div className="mentorias-estudiante-info">
        <div className="mentorias-estudiante-cabecera">
          <span
            className={
              enVivo
                ? "mentorias-estado en-vivo"
                : "mentorias-estado finalizada"
            }
          >
            {enVivo ? "EN VIVO" : "ANTERIOR"}
          </span>

          <span className="mentorias-fecha">
            {formatearFecha(
              enVivo
                ? mentoria.FechaInicio
                : mentoria.FechaFinalizacion || mentoria.FechaInicio
            )}
          </span>
        </div>

        <h3>{mentoria.Titulo}</h3>

        {mentoria.Descripcion && (
          <p>{mentoria.Descripcion}</p>
        )}

        <a
          className="mentorias-enlace"
          href={mentoria.EnlaceYouTube}
          target="_blank"
          rel="noreferrer"
        >
          <span>Ver directamente en YouTube</span>
        </a>
      </div>
    </article>
  );
}

export default function DocenteMentorias() {
  const [enVivo, setEnVivo] = useState([]);
  const [anteriores, setAnteriores] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState("");

  const cargarMentorias = useCallback(async (mostrarCarga = false) => {
    try {
      if (mostrarCarga) {
        setActualizando(true);
      }

      setError("");

      const respuesta = await obtenerMentoriasEstudiante();

      setEnVivo(respuesta.data?.enVivo || []);
      setAnteriores(respuesta.data?.anteriores || []);
    } catch (err) {
      setError(
        err.message || "No se pudieron cargar las mentorías."
      );
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useEffect(() => {
    cargarMentorias();

    const intervalo = window.setInterval(() => {
      cargarMentorias();
    }, 60000);

    return () => window.clearInterval(intervalo);
  }, [cargarMentorias]);

  return (
    <main className="mentorias-estudiante">
      <header className="mentorias-estudiante-header">
        <span className="mentorias-etiqueta">
          ESPACIO DOCENTE
        </span>

        <h1>Mentorías en vivo</h1>

        <p>
          Accede a las transmisiones de aprendizaje y consulta
          las grabaciones de mentorías anteriores.
        </p>

        <button
          type="button"
          className="mentorias-recargar"
          onClick={() => cargarMentorias(true)}
          disabled={actualizando}
        >
          {actualizando
            ? "Actualizando..."
            : "Actualizar transmisiones"}
        </button>
      </header>

      {error && (
        <div className="mentorias-alerta error">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="mentorias-vacio">
          Cargando transmisiones...
        </p>
      ) : (
        <>
          <section className="mentorias-estudiante-seccion">
            <div className="mentorias-seccion-titulo">
              <div>
                <h2>
                  <span className="mentorias-punto-vivo" />
                  En vivo
                </h2>

                <p>
                  Transmisiones que se encuentran activas.
                </p>
              </div>

              <span className="mentorias-contador">
                {enVivo.length}
              </span>
            </div>

            {enVivo.length === 0 ? (
              <div className="mentorias-vacio-card">
                <h3>No hay transmisiones en vivo</h3>

                <p>
                  Cuando el administrador inicie una mentoría,
                  aparecerá aquí.
                </p>
              </div>
            ) : (
              <div className="mentorias-estudiante-grid">
                {enVivo.map((mentoria) => (
                  <TarjetaMentoria
                    key={mentoria.MentoriaID}
                    mentoria={mentoria}
                    enVivo
                  />
                ))}
              </div>
            )}
          </section>

          <section className="mentorias-estudiante-seccion">
            <div className="mentorias-seccion-titulo">
              <div>
                <h2>Anteriores</h2>

                <p>
                  Consulta las grabaciones de transmisiones finalizadas.
                </p>
              </div>

              <span className="mentorias-contador">
                {anteriores.length}
              </span>
            </div>

            {anteriores.length === 0 ? (
              <div className="mentorias-vacio-card">
                <h3>Todavía no hay mentorías anteriores</h3>

                <p>
                  Las transmisiones finalizadas aparecerán aquí
                  para que puedas volver a consultarlas.
                </p>
              </div>
            ) : (
              <div className="mentorias-estudiante-grid">
                {anteriores.map((mentoria) => (
                  <TarjetaMentoria
                    key={mentoria.MentoriaID}
                    mentoria={mentoria}
                    enVivo={false}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
