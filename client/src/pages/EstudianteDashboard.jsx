
import { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { obtenerDashboardEstudiante } from "../services/estudianteService";
import "../styles/EstudianteDashboard.css";

function sanitizarDescripcion(html) {
    if (!html) return "";

    return DOMPurify.sanitize(String(html), {
        USE_PROFILES: { html: true }
    });
}

function Icono({ children, className = "" }) {
    return (
        <span className={`dashboard-icono ${className}`} aria-hidden="true">
            {children}
        </span>
    );
}

function EstudianteDashboard() {
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    async function cargarDashboard() {
        try {
            setCargando(true);
            setError("");

            const resultado = await obtenerDashboardEstudiante();
            setDatos(resultado);
        } catch (err) {
            setError(err.message || "No se pudo cargar tu información.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarDashboard();
    }, []);

    const resumen = datos?.resumen || {};
    const cursos = datos?.cursos || [];

    const avancePromedio = Number(resumen.avancePromedio || 0);
    const cursosActivos = Number(resumen.cursosActivos || 0);
    const cursosFinalizados = Number(resumen.cursosFinalizados || 0);
    const totalCursos = Number(resumen.totalCursos ?? cursos.length);

    const avanceSeguro = Math.min(100, Math.max(0, avancePromedio));

    if (cargando) {
        return (
            <div className="estudiante-dashboard">
                <div className="dashboard-estado-carga">
                    <div className="dashboard-spinner" />
                    <h2>Preparando tu espacio de aprendizaje</h2>
                    <p>Estamos organizando tu información y tus cursos.</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="estudiante-dashboard">
                <section className="dashboard-error">
                    <div className="dashboard-error-icono">!</div>
                    <span className="dashboard-eyebrow">ALGO SALIÓ MAL</span>
                    <h2>No pudimos cargar tu información</h2>
                    <p>{error}</p>
                    <button type="button" onClick={cargarDashboard}>
                        <span>↻</span>
                        Intentar nuevamente
                    </button>
                </section>
            </div>
        );
    }

    return (
        <div className="estudiante-dashboard">

            {/* BIENVENIDA */}
            <section className="dashboard-hero">
                <div className="dashboard-hero-contenido">
                    <div className="dashboard-hero-etiqueta">
                        <span className="dashboard-punto-vivo" />
                        TU ESPACIO DE APRENDIZAJE
                    </div>

                    <h2>
                        ¡Bienvenido a tu
                        <span> espacio de aprendizaje!</span>
                    </h2>

                    <p>
                        Cada curso que completas te acerca a nuevas
                        oportunidades. Continúa aprendiendo y construye
                        tu próximo logro.
                    </p>

                    <div className="dashboard-hero-detalles">
                        <div>
                            <Icono>▤</Icono>
                            <span>{totalCursos} cursos inscritos</span>
                        </div>
                        <div>
                            <Icono>✧</Icono>
                            <span>{cursosActivos} en progreso</span>
                        </div>
                    </div>
                </div>

                <div className="dashboard-hero-visual" aria-hidden="true">
                    <div className="hero-orbita hero-orbita-uno" />
                    <div className="hero-orbita hero-orbita-dos" />
                    <div className="hero-resplandor" />
                    <div className="hero-cubo">
                        <span>✦</span>
                        <strong>T</strong>
                    </div>
                    <span className="hero-estrella hero-estrella-uno">✦</span>
                    <span className="hero-estrella hero-estrella-dos">✧</span>
                    <span className="hero-estrella hero-estrella-tres">·</span>
                </div>

                <div className="dashboard-hero-decoracion" />
            </section>

            {/* ESTADÍSTICAS */}
            <section className="dashboard-estadisticas">
                <article className="dashboard-stat-card">
                    <div className="dashboard-stat-superior">
                        <div className="dashboard-stat-icono stat-morado">
                            <Icono>▤</Icono>
                        </div>
                        <span className="dashboard-stat-tag">FORMACIÓN</span>
                    </div>

                    <span className="dashboard-stat-label">Cursos inscritos</span>
                    <strong className="dashboard-stat-numero">{totalCursos}</strong>
                    <span className="dashboard-stat-descripcion">
                        Tu biblioteca de aprendizaje
                    </span>
                </article>

                <article className="dashboard-stat-card">
                    <div className="dashboard-stat-superior">
                        <div className="dashboard-stat-icono stat-azul">
                            <Icono>◷</Icono>
                        </div>
                        <span className="dashboard-stat-tag">DEDICACIÓN</span>
                    </div>

                    <span className="dashboard-stat-label">Horas de estudio</span>
                    <strong className="dashboard-stat-texto">Por registrar</strong>
                    <span className="dashboard-stat-descripcion">
                        Se calcularán con tus sesiones
                    </span>
                </article>

                <article className="dashboard-stat-card">
                    <div className="dashboard-stat-superior">
                        <div className="dashboard-stat-icono stat-verde">
                            <Icono>✓</Icono>
                        </div>
                        <span className="dashboard-stat-tag">LOGROS</span>
                    </div>

                    <span className="dashboard-stat-label">Cursos finalizados</span>
                    <strong className="dashboard-stat-numero">
                        {cursosFinalizados}
                    </strong>
                    <span className="dashboard-stat-descripcion">
                        Aprendizajes completados
                    </span>
                </article>

                <article className="dashboard-stat-card">
                    <div className="dashboard-stat-superior">
                        <div className="dashboard-stat-icono stat-naranja">
                            <Icono>✧</Icono>
                        </div>
                        <span className="dashboard-stat-tag">RECOMPENSAS</span>
                    </div>

                    <span className="dashboard-stat-label">
                        Puntos de aprendizaje
                    </span>
                    <strong className="dashboard-stat-texto">Por habilitar</strong>
                    <span className="dashboard-stat-descripcion">
                        Sistema de recompensas
                    </span>
                </article>
            </section>

            {/* PROGRESO GENERAL */}
            <section className="dashboard-panel dashboard-progreso">
                <div className="dashboard-seccion-cabecera">
                    <div>
                        <span className="dashboard-eyebrow">TU RENDIMIENTO</span>
                        <h2>Progreso general</h2>
                        <p>Un vistazo a tu avance en la plataforma.</p>
                    </div>

                    <div className="dashboard-progreso-circulo">
                        <div>
                            <strong>{avanceSeguro.toFixed(1)}%</strong>
                            <span>Completado</span>
                        </div>
                    </div>
                </div>

                <div className="dashboard-barra-fondo">
                    <div
                        className="dashboard-barra-valor"
                        style={{ width: `${avanceSeguro}%` }}
                    />
                </div>

                <div className="dashboard-progreso-pie">
                    <span>
                        <i className="dashboard-leyenda-punto" />
                        Avance promedio de tus cursos
                    </span>
                    <strong>
                        {cursosActivos} {cursosActivos === 1 ? "curso activo" : "cursos activos"}
                    </strong>
                </div>
            </section>

            {/* CURSOS */}
            <section className="dashboard-seccion-cursos">
                <div className="dashboard-seccion-cabecera cursos-cabecera">
                    <div>
                        <span className="dashboard-eyebrow">SIGUE CRECIENDO</span>
                        <h2>Continúa aprendiendo</h2>
                        <p>Retoma tus cursos y sigue avanzando hacia tus objetivos.</p>
                    </div>

                    <span className="dashboard-conteo-cursos">
                        {cursos.length} {cursos.length === 1 ? "curso" : "cursos"}
                    </span>
                </div>

                {cursos.length === 0 ? (
                    <div className="dashboard-vacio">
                        <div className="dashboard-vacio-icono">
                            <Icono>▤</Icono>
                        </div>
                        <h3>Aún no tienes cursos inscritos</h3>
                        <p>
                            Cuando te inscribas en un curso, podrás consultar
                            aquí su contenido y tu progreso de aprendizaje.
                        </p>
                    </div>
                ) : (
                    <div className="dashboard-cursos-grid">
                        {cursos.map((curso) => {
                            const avance = Math.min(
                                100,
                                Math.max(0, Number(curso.PorcentajeAvance || 0))
                            );

                            const finalizado =
                                curso.EstadoInscripcion === "FINALIZADA";

                            return (
                                <article
                                    className="dashboard-curso-card"
                                    key={curso.InscripcionID}
                                >
                                    <div className="dashboard-curso-portada">
                                        {curso.ImagenURL ? (
                                            <img
                                                src={curso.ImagenURL}
                                                alt={curso.NombreCurso || "Imagen del curso"}
                                                className="dashboard-curso-imagen"
                                            />
                                        ) : (
                                            <div className="dashboard-curso-placeholder">
                                                <span className="curso-placeholder-logo">T</span>
                                                <span className="curso-placeholder-marca">
                                                    TECHNOVA LEARN
                                                </span>
                                                <strong>
                                                    {curso.Categoria || "CURSO"}
                                                </strong>
                                            </div>
                                        )}

                                        <span
                                            className={`dashboard-curso-badge ${
                                                finalizado ? "curso-badge-finalizado" : ""
                                            }`}
                                        >
                                            <i />
                                            {finalizado ? "Finalizado" : "En progreso"}
                                        </span>
                                    </div>

                                    <div className="dashboard-curso-cuerpo">
                                        <span className="dashboard-curso-categoria">
                                            {curso.Categoria || "Formación general"}
                                        </span>

                                        <h3>{curso.NombreCurso}</h3>

                                        <div className="dashboard-curso-descripcion">
                                            {curso.Descripcion ? (
                                                <div
                                                    dangerouslySetInnerHTML={{
                                                        __html: sanitizarDescripcion(curso.Descripcion)
                                                    }}
                                                />
                                            ) : (
                                                "Continúa desarrollando tus conocimientos y habilidades."
                                            )}
                                        </div>

                                        <div className="dashboard-curso-progreso-info">
                                            <span>Tu progreso</span>
                                            <strong>{avance.toFixed(1)}%</strong>
                                        </div>

                                        <div className="dashboard-curso-barra">
                                            <div
                                                className="dashboard-curso-barra-valor"
                                                style={{ width: `${avance}%` }}
                                            />
                                        </div>

                                        <div className="dashboard-curso-pie">
                                            <span>
                                                {finalizado
                                                    ? "Curso completado"
                                                    : "Sigue avanzando"}
                                            </span>
                                            <span>{avance.toFixed(0)} / 100</span>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* ACTIVIDAD Y OBJETIVOS */}
            <section className="dashboard-inferior">
                <article className="dashboard-panel dashboard-actividad">
                    <div className="dashboard-seccion-cabecera">
                        <div>
                            <span className="dashboard-eyebrow">TU CONSTANCIA</span>
                            <h2>Actividad de aprendizaje</h2>
                            <p>Tu actividad y dedicación en la plataforma.</p>
                        </div>

                        <div className="dashboard-panel-icono">
                            <Icono>◷</Icono>
                        </div>
                    </div>

                    <div className="dashboard-actividad-vacia">
                        <div className="actividad-grafico">
                            <span />
                            <span />
                            <span />
                            <span />
                            <span />
                            <span />
                            <span />
                        </div>

                        <strong>Tu actividad aparecerá aquí</strong>
                        <p>
                            Cuando registremos tus sesiones de estudio,
                            podrás consultar tus horas y actividad semanal.
                        </p>
                    </div>
                </article>

                <article className="dashboard-panel dashboard-objetivos">
                    <span className="dashboard-eyebrow">SIGUIENTE ETAPA</span>
                    <h2>Tu próximo nivel</h2>

                    <div className="dashboard-objetivo-icono">
                        <span>✧</span>
                    </div>

                    <strong>Próximamente</strong>
                    <p>
                        Estamos preparando un sistema de puntos, niveles
                        y reconocimientos para destacar tus avances.
                    </p>

                    <div className="dashboard-objetivo-linea" />
                </article>
            </section>

            <footer className="dashboard-footer">
                <strong>TECHNOVA <span>LEARN</span></strong>
                <span>Aprende. Crea. Trasciende.</span>
            </footer>
        </div>
    );
}

export default EstudianteDashboard;
