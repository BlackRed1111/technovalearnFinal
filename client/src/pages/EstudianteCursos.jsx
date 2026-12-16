
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";

import {
  obtenerCursosDisponiblesEstudiante,
  inscribirseEnCursoEstudiante
} from "../services/estudianteService";

import "../styles/EstudianteCursos.css";

function sanitizarDescripcion(html) {
  if (!html) return "";

  return DOMPurify.sanitize(String(html), {
    USE_PROFILES: { html: true }
  });
}

export default function EstudianteCursos() {
  const navigate = useNavigate();

  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("TODAS");
  const [vista, setVista] = useState("mis-cursos");
  const [inscribiendo, setInscribiendo] = useState(null);
  const [mensaje, setMensaje] = useState("");

  async function cargarCursos() {
    try {
      setError("");
      setCargando(true);

      const resultado = await obtenerCursosDisponiblesEstudiante();
      setCursos(resultado.cursos || []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los cursos.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarCursos();
  }, []);

  const categorias = useMemo(() => {
    const valores = cursos
      .map((curso) => curso.Categoria)
      .filter(Boolean);

    return [...new Set(valores)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [cursos]);

  const misCursos = useMemo(
    () =>
      cursos.filter((curso) =>
        ["ACTIVA", "FINALIZADA"].includes(
          String(curso.EstadoInscripcion || "").toUpperCase()
        )
      ),
    [cursos]
  );

  const cursosDisponibles = useMemo(
    () =>
      cursos.filter((curso) => {
        const estado = String(
          curso.EstadoInscripcion || ""
        ).toUpperCase();

        return !["ACTIVA", "FINALIZADA"].includes(estado);
      }),
    [cursos]
  );

  const cursosEnProgreso = misCursos.filter(
    (curso) =>
      String(curso.EstadoInscripcion || "").toUpperCase() === "ACTIVA"
  );

  const cursosFinalizados = misCursos.filter(
    (curso) =>
      String(curso.EstadoInscripcion || "").toUpperCase() === "FINALIZADA"
  );

  const cursosBase =
    vista === "mis-cursos" ? misCursos : cursosDisponibles;

  const cursosFiltrados = cursosBase.filter((curso) => {
    const nombre = String(curso.NombreCurso || "").toLowerCase();
    const descripcion = String(curso.Descripcion || "").toLowerCase();
    const texto = busqueda.trim().toLowerCase();

    const coincideBusqueda =
      nombre.includes(texto) || descripcion.includes(texto);

    const coincideCategoria =
      categoria === "TODAS" || curso.Categoria === categoria;

    return coincideBusqueda && coincideCategoria;
  });

  async function manejarInscripcion(cursoID) {
    try {
      setInscribiendo(cursoID);
      setMensaje("");
      setError("");

      const resultado =
        await inscribirseEnCursoEstudiante(cursoID);

      setMensaje(
        resultado.message ||
          "Tu inscripción se realizó correctamente."
      );

      await cargarCursos();

      setVista("mis-cursos");
      setBusqueda("");
      setCategoria("TODAS");
    } catch (err) {
      setError(
        err.message || "No se pudo completar la inscripción."
      );
    } finally {
      setInscribiendo(null);
    }
  }

  function cambiarVista(nuevaVista) {
    setVista(nuevaVista);
    setMensaje("");
    setError("");
    setBusqueda("");
    setCategoria("TODAS");
  }

  function obtenerPorcentaje(curso) {
    return Math.min(
      100,
      Math.max(0, Number(curso.PorcentajeAvance || 0))
    );
  }

  function obtenerInicial(nombre) {
    return String(nombre || "D").trim().charAt(0).toUpperCase();
  }

  return (
    <div className="estudiante-cursos">
      <main className="cursos-contenido">

        {/* ENCABEZADO */}
        <section className="cursos-encabezado">
          <div className="cursos-encabezado-texto">
            <div className="cursos-microtitulo">
              <span className="cursos-microtitulo-punto" />
              TU ESPACIO DE APRENDIZAJE
            </div>

            <h1>
              Mis <span>cursos</span>
            </h1>

            <p>
              Continúa desarrollando tus habilidades, descubre nuevos
              conocimientos y avanza a tu propio ritmo.
            </p>

            <div className="cursos-encabezado-detalle">
              <span>
                <i className="cursos-detalle-icono">✦</i>
                Formación continua
              </span>
              <span>
                <i className="cursos-detalle-icono">◈</i>
                Aprende a tu ritmo
              </span>
            </div>
          </div>

          <div className="cursos-encabezado-visual">
            <div className="cursos-visual-circulo cursos-visual-circulo-uno" />
            <div className="cursos-visual-circulo cursos-visual-circulo-dos" />

            <div className="cursos-visual-icono">
              <span>▤</span>
              <div className="cursos-visual-brillo" />
            </div>

            <div className="cursos-visual-etiqueta">
              <span>✦</span>
              TU SIGUIENTE META
            </div>
          </div>
        </section>

        {/* ESTADÍSTICAS */}
        <section className="cursos-resumen">
          <article className="cursos-resumen-card">
            <div className="resumen-icono resumen-icono-morado">
              <span>▤</span>
            </div>

            <div className="resumen-informacion">
              <span className="resumen-etiqueta">Mis cursos</span>
              <strong>{misCursos.length}</strong>
              <small>Cursos en tu biblioteca</small>
            </div>

            <div className="resumen-decoracion">01</div>
          </article>

          <article className="cursos-resumen-card">
            <div className="resumen-icono resumen-icono-azul">
              <span>◷</span>
            </div>

            <div className="resumen-informacion">
              <span className="resumen-etiqueta">En progreso</span>
              <strong>{cursosEnProgreso.length}</strong>
              <small>Continúa aprendiendo</small>
            </div>

            <div className="resumen-decoracion">02</div>
          </article>

          <article className="cursos-resumen-card">
            <div className="resumen-icono resumen-icono-verde">
              <span>✓</span>
            </div>

            <div className="resumen-informacion">
              <span className="resumen-etiqueta">Finalizados</span>
              <strong>{cursosFinalizados.length}</strong>
              <small>Metas completadas</small>
            </div>

            <div className="resumen-decoracion">03</div>
          </article>
        </section>

        {/* CATÁLOGO */}
        <section className="cursos-catalogo">

          <div className="cursos-seccion-titulo">
            <div>
              <span className="cursos-seccion-etiqueta">
                BIBLIOTECA ACADÉMICA
              </span>

              <h2>Tu camino de aprendizaje</h2>

              <p>
                Administra tus inscripciones o encuentra nuevas
                oportunidades para aprender.
              </p>
            </div>

            <div className="cursos-total">
              <span className="cursos-total-icono">✧</span>
              <div>
                <strong>{cursos.length}</strong>
                <small>Cursos registrados</small>
              </div>
            </div>
          </div>

          {/* PESTAÑAS Y FILTROS */}
          <div className="cursos-controles">
            <div className="cursos-tabs">
              <button
                type="button"
                className={
                  vista === "mis-cursos" ? "tab-activo" : ""
                }
                onClick={() => cambiarVista("mis-cursos")}
              >
                <span className="tab-icono">▤</span>
                Mis cursos
                <span className="tab-contador">
                  {misCursos.length}
                </span>
              </button>

              <button
                type="button"
                className={
                  vista === "explorar" ? "tab-activo" : ""
                }
                onClick={() => cambiarVista("explorar")}
              >
                <span className="tab-icono">⌕</span>
                Explorar
                <span className="tab-contador">
                  {cursosDisponibles.length}
                </span>
              </button>
            </div>

            <div className="cursos-filtros">
              <label className="cursos-buscador">
                <span className="buscador-icono">⌕</span>

                <input
                  type="search"
                  placeholder="Buscar cursos..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  aria-label="Buscar cursos"
                />

                {busqueda && (
                  <button
                    type="button"
                    className="buscador-limpiar"
                    onClick={() => setBusqueda("")}
                    aria-label="Limpiar búsqueda"
                  >
                    ×
                  </button>
                )}
              </label>

              <div className="cursos-select-contenedor">
                <span>☷</span>

                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  aria-label="Filtrar por categoría"
                >
                  <option value="TODAS">Todas las categorías</option>

                  {categorias.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* MENSAJES */}
          {mensaje && (
            <div className="cursos-mensaje cursos-mensaje-exito">
              <span className="mensaje-icono">✓</span>
              <p>{mensaje}</p>

              <button
                type="button"
                onClick={() => setMensaje("")}
                aria-label="Cerrar mensaje"
              >
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="cursos-mensaje cursos-mensaje-error">
              <span className="mensaje-icono">!</span>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Cerrar mensaje"
              >
                ×
              </button>
            </div>
          )}

          {/* RESULTADOS */}
          <div className="cursos-resultados">
            <span>
              {vista === "mis-cursos"
                ? "TUS INSCRIPCIONES"
                : "CATÁLOGO DE FORMACIÓN"}
            </span>

            <small>
              {cargando
                ? "Actualizando cursos..."
                : `${cursosFiltrados.length} ${
                    cursosFiltrados.length === 1
                      ? "resultado"
                      : "resultados"
                  }`}
            </small>
          </div>

          {cargando ? (
            <div className="cursos-estado">
              <div className="cursos-spinner" />
              <h3>Preparando tu biblioteca</h3>
              <p>Estamos cargando tus cursos. Un momento, por favor.</p>
            </div>
          ) : cursosFiltrados.length === 0 ? (
            <div className="cursos-vacio">
              <div className="cursos-vacio-icono">
                {vista === "mis-cursos" ? "▤" : "⌕"}
              </div>

              <span className="cursos-vacio-etiqueta">
                {vista === "mis-cursos"
                  ? "TU BIBLIOTECA"
                  : "BÚSQUEDA DE CURSOS"}
              </span>

              <h3>
                {vista === "mis-cursos"
                  ? "Todavía no tienes cursos inscritos"
                  : "No encontramos cursos disponibles"}
              </h3>

              <p>
                {vista === "mis-cursos"
                  ? "Explora nuestro catálogo y encuentra un curso para comenzar tu aprendizaje."
                  : "Prueba con otra búsqueda o categoría. También puedes volver más tarde."}
              </p>

              {vista === "mis-cursos" ? (
                <button
                  type="button"
                  onClick={() => cambiarVista("explorar")}
                >
                  <span>Explorar cursos</span>
                  <span>→</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda("");
                    setCategoria("TODAS");
                  }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="cursos-grid">
              {cursosFiltrados.map((curso) => {
                const estado = String(
                  curso.EstadoInscripcion || ""
                ).toUpperCase();

                const inscrito = [
                  "ACTIVA",
                  "FINALIZADA"
                ].includes(estado);

                const finalizado = estado === "FINALIZADA";
                const porcentaje = obtenerPorcentaje(curso);

                return (
                  <article
                    className="curso-card"
                    key={curso.CursoID}
                  >
                    {/* PORTADA */}
                    <div className="curso-card-imagen">
                      {curso.ImagenURL ? (
                        <img
                          src={curso.ImagenURL}
                          alt={curso.NombreCurso}
                          loading="lazy"
                        />
                      ) : (
                        <div className="curso-card-placeholder">
                          <div className="placeholder-orbe" />
                          <span className="placeholder-marca">
                            TECHNOVA LEARN
                          </span>

                          <strong>
                            {curso.Categoria || "FORMACIÓN"}
                          </strong>

                          <span className="placeholder-simbolo">✧</span>
                        </div>
                      )}

                      {curso.Categoria && (
                        <span className="curso-card-categoria">
                          {curso.Categoria}
                        </span>
                      )}

                      {inscrito && (
                        <span
                          className={`curso-card-badge ${
                            finalizado
                              ? "badge-finalizado"
                              : "badge-progreso"
                          }`}
                        >
                          {finalizado ? "✓ Finalizado" : "● Inscrito"}
                        </span>
                      )}
                    </div>

                    {/* INFORMACIÓN */}
                    <div className="curso-card-cuerpo">
                      <div className="curso-card-docente">
                        <span className="docente-avatar">
                          {obtenerInicial(curso.NombreDocente)}
                        </span>

                        <span>
                          {curso.NombreDocente || "Equipo académico"}
                        </span>
                      </div>

                      <h3>{curso.NombreCurso}</h3>

                      <div className="curso-card-descripcion">
                        {curso.Descripcion ? (
                          <div
                            dangerouslySetInnerHTML={{
                              __html: sanitizarDescripcion(curso.Descripcion)
                            }}
                          />
                        ) : (
                          "Desarrolla nuevas habilidades con este programa de aprendizaje."
                        )}
                      </div>

                      {/* PROGRESO */}
                      {inscrito && (
                        <div className="curso-card-progreso">
                          <div className="curso-card-progreso-info">
                            <span>Progreso del curso</span>
                            <strong>
                              {Math.round(porcentaje)}%
                            </strong>
                          </div>

                          <div
                            className="curso-card-progreso-barra"
                            role="progressbar"
                            aria-valuenow={Math.round(porcentaje)}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-label="Progreso del curso"
                          >
                            <div
                              className={`curso-card-progreso-valor ${
                                finalizado ? "progreso-completo" : ""
                              }`}
                              style={{
                                width: `${porcentaje}%`
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* PIE DE TARJETA */}
                      <div className="curso-card-pie">
                        {inscrito ? (
                          <>
                            <span
                              className={`curso-estado ${
                                finalizado
                                  ? "curso-finalizado"
                                  : "curso-inscrito"
                              }`}
                            >
                              <span className="estado-punto" />
                              {finalizado
                                ? "Completado"
                                : "En progreso"}
                            </span>

                            <button
                              type="button"
                              className="curso-boton"
                              onClick={() =>
                                navigate(
                                  `/estudiante/cursos/${curso.CursoID}/contenido`
                                )
                              }
                            >
                              {finalizado ? "Ver curso" : "Continuar"}
                              <span>→</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="curso-boton curso-boton-inscripcion"
                            disabled={inscribiendo === curso.CursoID}
                            onClick={() =>
                              manejarInscripcion(curso.CursoID)
                            }
                          >
                            {inscribiendo === curso.CursoID
                              ? "Inscribiendo..."
                              : "Inscribirme"}

                            <span>
                              {inscribiendo === curso.CursoID
                                ? "..."
                                : "→"}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* PIE */}
        <footer className="cursos-footer">
          <div>
            <strong>TECHNOVA LEARN</strong>
            <span>Tu aprendizaje, tu futuro.</span>
          </div>

          <span className="cursos-footer-frase">
            APRENDE. CREA. TRASCIENDE.
          </span>
        </footer>
      </main>
    </div>
  );
}
