import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Inicio.css";

const API_URL = "https://technova2.onrender.com/api";

export default function Inicio() {
    const [cursos, setCursos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarCursos() {
            try {
                setCargando(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/cursos/publicos`
                );

                const resultado = await response.json();

                if (!response.ok) {
                    throw new Error(
                        resultado.message ||
                        "No se pudieron cargar los cursos."
                    );
                }

                if (activo) {
                    setCursos(
                        Array.isArray(resultado.cursos)
                            ? resultado.cursos
                            : []
                    );
                }

            } catch (err) {
                if (activo) {
                    setError(err.message);
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarCursos();

        return () => {
            activo = false;
        };
    }, []);

    const totalCursos = cursos.length;

    return (
        <div className="inicio-publico">

            {/* ========================================= */}
            {/* NAVEGACIÓN */}
            {/* ========================================= */}

            <header className="inicio-header">
                <div className="inicio-container inicio-navbar">

                    <Link to="/" className="inicio-logo">
                        <span className="inicio-logo-icon">
                            T
                        </span>

                        <span>
                            TechNova <strong>Learn</strong>
                        </span>
                    </Link>

                    <div className="inicio-nav-buttons">

                        <Link
                            to="/verificar-certificado"
                            className="inicio-btn inicio-btn-outline inicio-btn-verificar"
                        >
                            <span>✓</span>
                            Verificar certificado
                        </Link>

                        <Link
                            to="/login"
                            className="inicio-btn inicio-btn-outline"
                        >
                            Iniciar sesión
                        </Link>

                        <Link
                            to="/registro"
                            className="inicio-btn inicio-btn-primary"
                        >
                            Registrarse
                            <span>→</span>
                        </Link>

                    </div>

                </div>
            </header>


            {/* ========================================= */}
            {/* PRESENTACIÓN PRINCIPAL */}
            {/* ========================================= */}

            <section className="inicio-hero">
                <div className="inicio-hero-orbit inicio-hero-orbit-one"></div>
                <div className="inicio-hero-orbit inicio-hero-orbit-two"></div>

                <div className="inicio-container inicio-hero-content">

                    {/* MASCOTA: PINGÜINO TECHNOVA */}
                    <div className="inicio-mascot-area">
                        <div className="inicio-mascot-glow"></div>

                        <div className="inicio-mascot-bubble">
                            ¡Hola! Aprende conmigo
                        </div>

                        <div className="inicio-penguin">
                            <svg
                                viewBox="0 0 300 340"
                                xmlns="http://www.w3.org/2000/svg"
                                role="img"
                                aria-label="Pingüino tecnológico de TechNova Learn"
                            >
                                <defs>
                                    <linearGradient id="penguinBody" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#514078" />
                                        <stop offset="100%" stopColor="#171326" />
                                    </linearGradient>

                                    <linearGradient id="penguinPurple" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#c5a3ff" />
                                        <stop offset="100%" stopColor="#8251e9" />
                                    </linearGradient>

                                    <linearGradient id="penguinBelly" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#ffffff" />
                                        <stop offset="100%" stopColor="#ded6f3" />
                                    </linearGradient>

                                    <filter id="penguinShadow">
                                        <feGaussianBlur stdDeviation="9" />
                                    </filter>
                                </defs>

                                {/* Sombra */}
                                <ellipse
                                    cx="150"
                                    cy="315"
                                    rx="82"
                                    ry="12"
                                    fill="#000000"
                                    opacity=".35"
                                    filter="url(#penguinShadow)"
                                />

                                {/* Mochila */}
                                <path
                                    d="M83 158 Q48 174 62 235 Q69 258 98 245 L112 185Z"
                                    fill="#7545c9"
                                    stroke="#b18aff"
                                    strokeWidth="4"
                                />

                                <rect
                                    x="67"
                                    y="190"
                                    width="30"
                                    height="43"
                                    rx="10"
                                    fill="#a77aff"
                                />

                                {/* Cuerpo */}
                                <path
                                    d="M78 135 C78 77 109 43 151 43 C193 43 224 77 224 135 L230 251 C232 289 197 309 151 309 C105 309 70 289 72 251Z"
                                    fill="url(#penguinBody)"
                                    stroke="#a98aff"
                                    strokeWidth="4"
                                />

                                {/* Barriguita */}
                                <path
                                    d="M105 159 C105 120 124 105 151 105 C178 105 197 120 197 159 L202 250 C203 278 180 289 151 289 C122 289 99 278 100 250Z"
                                    fill="url(#penguinBelly)"
                                />

                                {/* Alas */}
                                <path
                                    d="M79 157 Q48 168 53 215 Q57 244 87 252 L104 211Z"
                                    fill="#29213e"
                                    stroke="#9270d6"
                                    strokeWidth="3"
                                />

                                <path
                                    d="M221 157 Q252 168 247 215 Q243 244 213 252 L198 211Z"
                                    fill="#29213e"
                                    stroke="#9270d6"
                                    strokeWidth="3"
                                />

                                {/* Ojos */}
                                <ellipse cx="128" cy="120" rx="10" ry="13" fill="#211a32" />
                                <ellipse cx="174" cy="120" rx="10" ry="13" fill="#211a32" />

                                <circle cx="131" cy="116" r="3.5" fill="white" />
                                <circle cx="177" cy="116" r="3.5" fill="white" />

                                {/* Pico */}
                                <path
                                    d="M137 139 Q151 129 165 139 L151 153Z"
                                    fill="#ffbd70"
                                />

                                {/* Mejillas */}
                                <ellipse cx="111" cy="143" rx="10" ry="5" fill="#e8a6c8" opacity=".65" />
                                <ellipse cx="191" cy="143" rx="10" ry="5" fill="#e8a6c8" opacity=".65" />

                                {/* Auriculares */}
                                <path
                                    d="M88 105 Q88 56 151 56 Q214 56 214 105"
                                    fill="none"
                                    stroke="#a77aff"
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                />

                                <rect x="78" y="98" width="20" height="38" rx="9" fill="#a77aff" />
                                <rect x="204" y="98" width="20" height="38" rx="9" fill="#a77aff" />

                                {/* Insignia TechNova */}
                                <circle cx="151" cy="226" r="23" fill="url(#penguinPurple)" />
                                <text
                                    x="151"
                                    y="234"
                                    textAnchor="middle"
                                    fontSize="22"
                                    fontWeight="bold"
                                    fill="white"
                                >
                                    T
                                </text>

                                {/* Patitas */}
                                <path
                                    d="M112 300 Q91 301 89 317 Q112 329 140 317 L142 307Z"
                                    fill="#ffb96e"
                                />

                                <path
                                    d="M160 307 L162 317 Q190 329 213 317 Q211 301 190 300Z"
                                    fill="#ffb96e"
                                />

                                {/* Detalles tecnológicos */}
                                <circle cx="47" cy="90" r="5" fill="#b995ff" />
                                <circle cx="255" cy="145" r="6" fill="#b995ff" />
                                <path d="M238 58 L245 70 L259 73 L245 78 L238 91 L232 78 L218 73 L232 70Z" fill="#b995ff" />
                                <path d="M48 265 L53 274 L63 277 L53 281 L48 291 L44 281 L34 277 L44 274Z" fill="#8d60e8" />
                            </svg>
                        </div>

                        <div className="inicio-mascot-caption">
                            <span className="inicio-mascot-status"></span>
                            Tu compañero de aprendizaje
                        </div>

                        <div className="inicio-mascot-code">
                            <span>&lt;</span> Learn <span>/&gt;</span>
                        </div>
                    </div>

                    {/* TEXTO CENTRAL */}
                    <div className="inicio-hero-text">

                        <span className="inicio-label">
                            <span className="inicio-label-dot"></span>
                            PLATAFORMA DE APRENDIZAJE ONLINE
                        </span>

                        <h1>
                            Aprende nuevas habilidades,
                            <span> construye tu futuro.</span>
                        </h1>

                        <p className="inicio-hero-description">
                            Descubre nuevas oportunidades de aprendizaje
                            con TechNova Learn. Accede a cursos, desarrolla
                            tus conocimientos, realiza evaluaciones y
                            alcanza tus objetivos.
                        </p>

                        <div className="inicio-hero-buttons">
                            <Link
                                to="/registro"
                                className="inicio-btn inicio-btn-primary inicio-btn-large"
                            >
                                Comenzar ahora <span>→</span>
                            </Link>

                            <a
                                href="#cursos"
                                className="inicio-btn inicio-btn-secondary inicio-btn-large"
                            >
                                Explorar cursos
                            </a>
                        </div>

                        <div className="inicio-hero-note">
                            <span>✦</span>
                            Aprende a tu propio ritmo, desde cualquier lugar.
                        </div>

                        <div className="inicio-hero-trust">
                            <span>✓</span> Cursos organizados
                            <span>✓</span> Seguimiento académico
                        </div>
                    </div>

                    {/* PANEL VISUAL DERECHO */}
                    <div className="inicio-hero-visual">

                        <div className="inicio-visual-glow"></div>

                        <div className="inicio-visual-card">

                            <div className="inicio-visual-top">
                                <div className="inicio-visual-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                                <span>TECHNOVA LEARN</span>
                            </div>

                            <div className="inicio-visual-image">
                                <img
                                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000"
                                    alt="Aprendizaje y tecnología"
                                />
                            </div>

                            <div className="inicio-visual-info">
                                <div>
                                    <span className="inicio-visual-tag">
                                        LEARNING PLATFORM
                                    </span>

                                    <h3>
                                        Tu siguiente nivel
                                        comienza aquí.
                                    </h3>
                                </div>

                                <div className="inicio-visual-symbol">
                                    &lt;/&gt;
                                </div>
                            </div>

                            <div className="inicio-visual-progress">
                                <span></span>
                            </div>
                        </div>

                        {/* Tarjeta flotante superior */}
                        <div className="inicio-floating-card inicio-floating-top">
                            <span className="inicio-floating-icon">✦</span>
                            <div>
                                <strong>Aprendizaje continuo</strong>
                                <small>Desarrolla tu potencial</small>
                            </div>
                        </div>

                        {/* Tarjeta flotante inferior */}
                        <div className="inicio-floating-card inicio-floating-bottom">
                            <span className="inicio-floating-icon">✓</span>
                            <div>
                                <strong>Tu progreso importa</strong>
                                <small>Avanza paso a paso</small>
                            </div>
                        </div>

                        <div className="inicio-visual-decoration">
                            <span>01</span>
                            <span>02</span>
                            <span>03</span>
                        </div>
                    </div>

                </div>
            </section>


            {/* ========================================= */}
            {/* ESTADÍSTICAS */}
            {/* ========================================= */}

            <section className="inicio-stats">
                <div className="inicio-container inicio-stats-grid">

                    <div className="inicio-stat">
                        <div className="inicio-stat-icon">▤</div>

                        <div>
                            <h2>
                                {cargando ? "..." : `+${totalCursos}`}
                            </h2>
                            <p>Cursos disponibles</p>
                        </div>
                    </div>

                    <div className="inicio-stat">
                        <div className="inicio-stat-icon">⌘</div>

                        <div>
                            <h2>Online</h2>
                            <p>Aprendizaje digital</p>
                        </div>
                    </div>

                    <div className="inicio-stat">
                        <div className="inicio-stat-icon">◷</div>

                        <div>
                            <h2>24/7</h2>
                            <p>Aprende a tu ritmo</p>
                        </div>
                    </div>

                    <div className="inicio-stat">
                        <div className="inicio-stat-icon">✧</div>

                        <div>
                            <h2>100%</h2>
                            <p>Enfoque en tu aprendizaje</p>
                        </div>
                    </div>

                </div>
            </section>


            {/* ========================================= */}
            {/* CURSOS DESTACADOS */}
            {/* ========================================= */}

            <section className="inicio-section" id="cursos">

                <div className="inicio-container">

                    <div className="inicio-section-heading">

                        <div>
                            <span className="inicio-section-label">
                                APRENDE ALGO NUEVO
                            </span>

                            <h2>
                                Explora nuestros <span>cursos.</span>
                            </h2>

                            <p>
                                Descubre contenidos diseñados para desarrollar
                                tus conocimientos y habilidades.
                            </p>
                        </div>

                        <Link
                            to="/registro"
                            className="inicio-view-all"
                        >
                            Comenzar a aprender →
                        </Link>

                    </div>


                    {cargando && (
                        <div className="inicio-message">
                            <div className="inicio-loader"></div>
                            <p>Cargando cursos disponibles...</p>
                        </div>
                    )}

                    {!cargando && error && (
                        <div className="inicio-message inicio-message-error">
                            <span>!</span>
                            <p>{error}</p>
                        </div>
                    )}

                    {!cargando && !error && cursos.length === 0 && (
                        <div className="inicio-empty">
                            <div className="inicio-empty-icon">▤</div>

                            <h3>Próximamente nuevos cursos</h3>

                            <p>
                                Estamos preparando contenidos para que
                                puedas comenzar tu aprendizaje.
                            </p>

                            <Link
                                to="/registro"
                                className="inicio-btn inicio-btn-primary"
                            >
                                Crear una cuenta
                            </Link>
                        </div>
                    )}

                    {!cargando && !error && cursos.length > 0 && (

                        <div className="inicio-course-grid">

                            {cursos.slice(0, 6).map((curso) => {

                                const id = curso.CursoID;
                                const nombre = curso.Nombre || "Curso sin nombre";
                                const categoria = curso.Categoria || "General";
                                const descripcion =
                                    curso.Descripcion ||
                                    "Descubre los contenidos y desarrolla nuevas habilidades.";

                                return (
                                    <article
                                        className="inicio-course-card"
                                        key={id}
                                    >

                                        <div className="inicio-course-image">

                                            {curso.ImagenURL ? (
                                                <img
                                                    src={curso.ImagenURL}
                                                    alt={nombre}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="inicio-course-placeholder">
                                                    <span>&lt;/&gt;</span>
                                                </div>
                                            )}

                                            <span className="inicio-course-category">
                                                {categoria}
                                            </span>

                                        </div>

                                        <div className="inicio-course-body">

                                            <div className="inicio-course-meta">
                                                <span>
                                                    <i>✦</i> TechNova Learn
                                                </span>

                                                <span>
                                                    {Number(curso.totalEstudiantes ?? 0)} estudiantes
                                                </span>
                                            </div>

                                            <h3>{nombre}</h3>

                                            <p>{descripcion}</p>

                                            <div className="inicio-course-footer">

                                                <span>
                                                    Curso disponible
                                                </span>

                                                <Link to="/login">
                                                    Ver curso →
                                                </Link>

                                            </div>

                                        </div>

                                    </article>
                                );
                            })}

                        </div>

                    )}

                    {!cargando && cursos.length > 6 && (
                        <div className="inicio-more-courses">
                            <p>
                                Mostrando 6 de {totalCursos} cursos disponibles.
                            </p>
                        </div>
                    )}

                </div>

            </section>


            {/* ========================================= */}
            {/* BENEFICIOS */}
            {/* ========================================= */}

            <section className="inicio-benefits">

                <div className="inicio-container">

                    <div className="inicio-section-heading inicio-heading-center">

                        <div>
                            <span className="inicio-section-label">
                                UNA NUEVA FORMA DE APRENDER
                            </span>

                            <h2>
                                Todo lo que necesitas para
                                <span> avanzar.</span>
                            </h2>

                            <p>
                                Una plataforma que reúne herramientas
                                para acompañarte durante tu aprendizaje.
                            </p>
                        </div>

                    </div>


                    <div className="inicio-benefit-grid">

                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ◷
                            </div>

                            <h3>Aprende a tu ritmo</h3>

                            <p>
                                Accede a tus contenidos y organiza
                                tu aprendizaje según tu disponibilidad.
                            </p>
                        </article>


                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ▤
                            </div>

                            <h3>Contenido organizado</h3>

                            <p>
                                Encuentra lecciones, videos, documentos
                                y actividades en un mismo lugar.
                            </p>
                        </article>


                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ◈
                            </div>

                            <h3>Evalúa tu progreso</h3>

                            <p>
                                Realiza evaluaciones y revisa tus resultados
                                para seguir desarrollando tus conocimientos.
                            </p>
                        </article>


                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ◎
                            </div>

                            <h3>Mentorías en vivo</h3>

                            <p>
                                Participa en sesiones de aprendizaje
                                y aprovecha las mentorías disponibles.
                            </p>
                        </article>


                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ✧
                            </div>

                            <h3>Certificaciones</h3>

                            <p>
                                Obtén certificados cuando cumplas
                                los requisitos de finalización de tus cursos.
                            </p>
                        </article>


                        <article className="inicio-benefit-card">
                            <div className="inicio-benefit-icon">
                                ⌘
                            </div>

                            <h3>Seguimiento académico</h3>

                            <p>
                                Consulta tu avance y continúa trabajando
                                para alcanzar tus objetivos.
                            </p>
                        </article>

                    </div>

                </div>

            </section>


            {/* ========================================= */}
            {/* PRESENTACIÓN DE LA PLATAFORMA */}
            {/* ========================================= */}

            <section className="inicio-about">

                <div className="inicio-container inicio-about-content">

                    <div className="inicio-about-visual">
                        <div className="inicio-about-decoration"></div>

                        <div className="inicio-about-code">
                            <span className="code-purple">const</span>{" "}
                            learning = {"{"}
                            <br />

                            &nbsp;&nbsp;future:{" "}
                            <span className="code-green">
                                "technology"
                            </span>,
                            <br />

                            &nbsp;&nbsp;growth:{" "}
                            <span className="code-green">
                                "continuous"
                            </span>,
                            <br />

                            &nbsp;&nbsp;success:{" "}
                            <span className="code-green">
                                true
                            </span>
                            <br />

                            {"}"};
                        </div>

                        <div className="inicio-about-caption">
                            <span>✦</span>
                            Aprende. Practica. Avanza.
                        </div>
                    </div>


                    <div className="inicio-about-text">

                        <span className="inicio-section-label">
                            CONOCE TECHNOVA LEARN
                        </span>

                        <h2>
                            La tecnología y el aprendizaje
                            <span> en un solo lugar.</span>
                        </h2>

                        <p>
                            TechNova Learn es una plataforma de aprendizaje
                            virtual diseñada para conectar a estudiantes
                            y docentes mediante cursos, contenidos educativos,
                            evaluaciones y herramientas de seguimiento académico.
                        </p>

                        <p>
                            Nuestro objetivo es ofrecer un espacio digital
                            donde puedas desarrollar habilidades, aprender
                            nuevos conocimientos y avanzar en tu formación.
                        </p>

                        <Link
                            to="/registro"
                            className="inicio-btn inicio-btn-primary"
                        >
                            Forma parte de TechNova
                            <span>→</span>
                        </Link>

                    </div>

                </div>

            </section>


            {/* ========================================= */}
            {/* LLAMADO A LA ACCIÓN */}
            {/* ========================================= */}

            <section className="inicio-cta-section">

                <div className="inicio-container">

                    <div className="inicio-cta">

                        <div className="inicio-cta-glow"></div>

                        <span className="inicio-cta-label">
                            TU FUTURO COMIENZA HOY
                        </span>

                        <h2>
                            Es momento de llevar tus
                            <br />
                            conocimientos al siguiente nivel.
                        </h2>

                        <p>
                            Únete a TechNova Learn y comienza
                            a construir nuevas oportunidades.
                        </p>

                        <Link
                            to="/registro"
                            className="inicio-btn inicio-cta-button"
                        >
                            Comenzar ahora
                            <span>→</span>
                        </Link>

                    </div>

                </div>

            </section>


            {/* ========================================= */}
            {/* FOOTER */}
            {/* ========================================= */}

            <footer className="inicio-footer">

                <div className="inicio-container">

                    <div className="inicio-footer-grid">

                        <div className="inicio-footer-brand">

                            <Link to="/" className="inicio-logo">
                                <span className="inicio-logo-icon">
                                    T
                                </span>

                                <span>
                                    TechNova <strong>Learn</strong>
                                </span>
                            </Link>

                            <p>
                                Una plataforma de aprendizaje virtual
                                para descubrir, aprender y desarrollar
                                nuevas habilidades.
                            </p>

                        </div>


                        <div className="inicio-footer-column">

                            <h4>Plataforma</h4>

                            <Link to="/">Inicio</Link>
                            <Link to="/verificar-certificado">Verificar certificado</Link>
                            <Link to="/login">Iniciar sesión</Link>
                            <Link to="/registro">Registrarse</Link>

                        </div>


                        <div className="inicio-footer-column">

                            <h4>Aprendizaje</h4>

                            <a href="#cursos">Cursos disponibles</a>
                            <a href="#cursos">Explorar cursos</a>
                            <Link to="/registro">Comenzar a aprender</Link>

                        </div>

                    </div>


                    <div className="inicio-copyright">
                        © {new Date().getFullYear()} TechNova Learn.
                        Todos los derechos reservados.
                    </div>

                </div>

            </footer>

        </div>
    );
}