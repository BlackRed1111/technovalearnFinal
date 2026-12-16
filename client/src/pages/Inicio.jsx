import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Inicio.css";

const API_URL = "https://technova2.onrender.com/api";

const BENEFICIOS = [
    ["◷", "Aprende a tu ritmo", "Accede a tus contenidos y organiza tu aprendizaje según tu disponibilidad."],
    ["▤", "Contenido organizado", "Encuentra lecciones, videos, documentos y actividades en un mismo lugar."],
    ["◈", "Evalúa tu progreso", "Realiza evaluaciones y revisa tus resultados para seguir desarrollando tus conocimientos."],
    ["◎", "Mentorías en vivo", "Participa en sesiones de aprendizaje y aprovecha las mentorías disponibles."],
    ["✧", "Certificaciones", "Obtén certificados cuando cumplas los requisitos de finalización de tus cursos."],
    ["⌘", "Seguimiento académico", "Consulta tu avance y continúa trabajando para alcanzar tus objetivos."],
];

const Logo = () => (
    <Link to="/" className="inicio-logo">
        <span className="inicio-logo-icon">T</span>
        <span>TechNova <strong>Learn</strong></span>
    </Link>
);

function Pinguino() {
    return (
        <svg viewBox="0 0 300 330" role="img" aria-label="Pingüino tecnológico de TechNova Learn">
            <ellipse cx="150" cy="315" rx="80" ry="10" fill="#000" opacity=".3" />
            <path d="M75 140C75 75 108 42 150 42s75 33 75 98l5 112c2 38-34 55-80 55s-82-17-80-55z" fill="#24385c" stroke="#5eead4" strokeWidth="4" />
            <path d="M103 162c0-40 20-56 47-56s47 16 47 56l5 88c1 27-23 38-52 38s-53-11-52-38z" fill="#eef6ff" />
            <path d="M78 160q-32 14-24 62 6 30 34 30l16-42zM222 160q32 14 24 62-6 30-34 30l-16-42z" fill="#1a2a47" />
            <g fill="#101a2e"><ellipse cx="127" cy="120" rx="10" ry="13" /><ellipse cx="173" cy="120" rx="10" ry="13" /></g>
            <g fill="#fff"><circle cx="130" cy="116" r="4" /><circle cx="176" cy="116" r="4" /></g>
            <path d="M135 139q15-11 30 0l-15 15z" fill="#fbbf65" />
            <path d="M87 108q0-53 63-53t63 53" fill="none" stroke="#2dd4bf" strokeWidth="10" strokeLinecap="round" />
            <g fill="#2dd4bf"><rect x="76" y="98" width="21" height="40" rx="10" /><rect x="203" y="98" width="21" height="40" rx="10" /></g>
            <circle cx="150" cy="224" r="23" fill="#4f7cff" />
            <text x="150" y="232" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#fff">T</text>
            <path d="M112 300q-23 1-23 17 25 12 51 0v-10zM188 300q23 1 23 17-25 12-51 0v-10z" fill="#fbbf65" />
        </svg>
    );
}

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

                const response = await fetch(`${API_URL}/cursos/publicos`);
                const resultado = await response.json();

                if (!response.ok) {
                    throw new Error(resultado.message || "No se pudieron cargar los cursos.");
                }

                if (activo) {
                    setCursos(Array.isArray(resultado.cursos) ? resultado.cursos : []);
                }
            } catch (err) {
                if (activo) setError(err.message);
            } finally {
                if (activo) setCargando(false);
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
            <header className="inicio-header">
                <div className="inicio-container inicio-navbar">
                    <Logo />
                    <nav className="inicio-nav-buttons">
                        <Link to="/verificar-certificado" className="inicio-btn inicio-btn-ghost">✓ Verificar certificado</Link>
                        <Link to="/login" className="inicio-btn inicio-btn-ghost">Iniciar sesión</Link>
                        <Link to="/registro" className="inicio-btn inicio-btn-primary">Registrarse</Link>
                    </nav>
                </div>
            </header>

            <section className="inicio-hero">
                <div className="inicio-container inicio-hero-content">
                    <div>
                        <h1>Aprende nuevas habilidades, <span>construye tu futuro.</span></h1>
                        <p>
                            Descubre nuevas oportunidades de aprendizaje con TechNova Learn.
                            Accede a cursos, desarrolla tus conocimientos, realiza evaluaciones
                            y alcanza tus objetivos.
                        </p>
                        <div className="inicio-hero-buttons">
                            <Link to="/registro" className="inicio-btn inicio-btn-primary inicio-btn-large">Comenzar ahora</Link>
                            <a href="#cursos" className="inicio-btn inicio-btn-ghost inicio-btn-large">Explorar cursos</a>
                        </div>
                        <ul className="inicio-trust">
                            <li>Cursos organizados</li>
                            <li>Seguimiento académico</li>
                            <li>A tu propio ritmo</li>
                        </ul>
                    </div>

                    <div className="inicio-mascot">
                        <div className="inicio-bubble">¡Hola! Aprende conmigo</div>
                        <div className="inicio-penguin"><Pinguino /></div>
                        <div className="inicio-terminal">
                            <span>&gt;</span> tu_compañero_de_aprendizaje<i />
                        </div>
                    </div>
                </div>
            </section>

            <section className="inicio-container inicio-stats">
                {[
                    [cargando ? "..." : `+${totalCursos}`, "Cursos disponibles"],
                    ["Online", "Aprendizaje digital"],
                    ["24/7", "Aprende a tu ritmo"],
                    ["100%", "Enfoque en tu aprendizaje"],
                ].map(([valor, texto]) => (
                    <div key={texto}>
                        <h2>{valor}</h2>
                        <p>{texto}</p>
                    </div>
                ))}
            </section>

            <section className="inicio-section" id="cursos">
                <div className="inicio-container">
                    <div className="inicio-heading">
                        <div>
                            <h2>Explora nuestros cursos</h2>
                            <p>Descubre contenidos diseñados para desarrollar tus conocimientos y habilidades.</p>
                        </div>
                        <Link to="/registro" className="inicio-link">Comenzar a aprender</Link>
                    </div>

                    {cargando && (
                        <div className="inicio-message">
                            <div className="inicio-loader" />
                            <p>Cargando cursos disponibles...</p>
                        </div>
                    )}

                    {!cargando && error && (
                        <div className="inicio-message inicio-message-error"><p>{error}</p></div>
                    )}

                    {!cargando && !error && cursos.length === 0 && (
                        <div className="inicio-message">
                            <h3>Próximamente nuevos cursos</h3>
                            <p>Estamos preparando contenidos para que puedas comenzar tu aprendizaje.</p>
                            <Link to="/registro" className="inicio-btn inicio-btn-primary">Crear una cuenta</Link>
                        </div>
                    )}

                    {!cargando && !error && cursos.length > 0 && (
                        <div className="inicio-grid">
                            {cursos.slice(0, 6).map((curso) => {
                                const nombre = curso.Nombre || "Curso sin nombre";

                                return (
                                    <article className="inicio-card inicio-course" key={curso.CursoID}>
                                        <div className="inicio-course-image">
                                            {curso.ImagenURL ? (
                                                <img src={curso.ImagenURL} alt={nombre} loading="lazy" />
                                            ) : (
                                                <span className="inicio-placeholder">&lt;/&gt;</span>
                                            )}
                                            <span className="inicio-category">{curso.Categoria || "General"}</span>
                                        </div>
                                        <div className="inicio-course-body">
                                            <small>{Number(curso.totalEstudiantes ?? 0)} estudiantes</small>
                                            <h3>{nombre}</h3>
                                            <p>{curso.Descripcion || "Descubre los contenidos y desarrolla nuevas habilidades."}</p>
                                            <Link to="/login" className="inicio-link">Ver curso</Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {!cargando && cursos.length > 6 && (
                        <p className="inicio-more">Mostrando 6 de {totalCursos} cursos disponibles.</p>
                    )}
                </div>
            </section>

            <section className="inicio-section inicio-section-alt">
                <div className="inicio-container">
                    <div className="inicio-heading">
                        <div>
                            <h2>Todo lo que necesitas para avanzar</h2>
                            <p>Una plataforma que reúne herramientas para acompañarte durante tu aprendizaje.</p>
                        </div>
                    </div>
                    <div className="inicio-grid">
                        {BENEFICIOS.map(([icono, titulo, texto]) => (
                            <article className="inicio-card inicio-benefit" key={titulo}>
                                <span>{icono}</span>
                                <h3>{titulo}</h3>
                                <p>{texto}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="inicio-section">
                <div className="inicio-container inicio-about">
                    <pre className="inicio-code">
                        <b>const</b> learning = {"{"}{"\n"}
                        {"  "}future: <em>"technology"</em>,{"\n"}
                        {"  "}growth: <em>"continuous"</em>,{"\n"}
                        {"  "}success: <em>true</em>{"\n"}
                        {"};"}
                    </pre>
                    <div>
                        <h2>La tecnología y el aprendizaje en un solo lugar</h2>
                        <p>
                            TechNova Learn es una plataforma de aprendizaje virtual diseñada para
                            conectar a estudiantes y docentes mediante cursos, contenidos educativos,
                            evaluaciones y herramientas de seguimiento académico.
                        </p>
                        <p>
                            Nuestro objetivo es ofrecer un espacio digital donde puedas desarrollar
                            habilidades, aprender nuevos conocimientos y avanzar en tu formación.
                        </p>
                        <Link to="/registro" className="inicio-btn inicio-btn-primary">Forma parte de TechNova</Link>
                    </div>
                </div>
            </section>

            <section className="inicio-container inicio-cta">
                <h2>Es momento de llevar tus conocimientos al siguiente nivel.</h2>
                <p>Únete a TechNova Learn y comienza a construir nuevas oportunidades.</p>
                <Link to="/registro" className="inicio-btn inicio-btn-primary inicio-btn-large">Comenzar ahora</Link>
            </section>

            <footer className="inicio-footer">
                <div className="inicio-container inicio-footer-grid">
                    <div>
                        <Logo />
                        <p>Una plataforma de aprendizaje virtual para descubrir, aprender y desarrollar nuevas habilidades.</p>
                    </div>
                    <div>
                        <h4>Plataforma</h4>
                        <Link to="/">Inicio</Link>
                        <Link to="/verificar-certificado">Verificar certificado</Link>
                        <Link to="/login">Iniciar sesión</Link>
                        <Link to="/registro">Registrarse</Link>
                    </div>
                    <div>
                        <h4>Aprendizaje</h4>
                        <a href="#cursos">Cursos disponibles</a>
                        <a href="#cursos">Explorar cursos</a>
                        <Link to="/registro">Comenzar a aprender</Link>
                    </div>
                </div>
                <div className="inicio-container inicio-copyright">
                    © {new Date().getFullYear()} TechNova Learn. Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
}
