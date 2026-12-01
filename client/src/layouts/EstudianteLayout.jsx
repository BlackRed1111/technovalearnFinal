import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/EstudianteLayout.css";

const opcionesMenu = [
    { nombre: "Dashboard", icono: "▦", ruta: "/estudiante", exacta: true },
    { nombre: "Mis cursos", icono: "▤", ruta: "/estudiante/cursos" },
    { nombre: "Agenda de aprendizaje", icono: "▦", ruta: "/estudiante/agenda" },
    { nombre: "Puntos de aprendizaje", icono: "✧", ruta: "/estudiante/puntos" },
    { nombre: "Mentorías en vivo", icono: "◉", ruta: "/estudiante/mentorias" },
    { nombre: "Certificaciones", icono: "♜", ruta: "/estudiante/certificaciones" },
    { nombre: "Ajustes", icono: "⚙", ruta: "/estudiante/ajustes" }
];

export default function EstudianteLayout() {
    const [menuAbierto, setMenuAbierto] = useState(true);
    const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    let titulo = "Dashboard";

    if (
        location.pathname.includes("/cursos/") &&
        location.pathname.includes("/contenido")
    ) {
        titulo = "Contenido del curso";
    } else if (location.pathname.startsWith("/estudiante/cursos")) {
        titulo = "Mis cursos";
    } else if (location.pathname.startsWith("/estudiante/agenda")) {
        titulo = "Agenda de aprendizaje";
    } else if (location.pathname.startsWith("/estudiante/puntos")) {
        titulo = "Puntos de aprendizaje";
    } else if (location.pathname.startsWith("/estudiante/mentorias")) {
        titulo = "Mentorías en vivo";
    } else if (location.pathname.startsWith("/estudiante/certificaciones")) {
        titulo = "Certificaciones";
    } else if (location.pathname.startsWith("/estudiante/ajustes")) {
        titulo = "Ajustes";
    }

    function cerrarSesion() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div
            className={`estudiante-app ${
                menuAbierto ? "" : "estudiante-app-colapsado"
            }`}
        >
            {menuMovilAbierto && (
                <button
                    className="estudiante-overlay"
                    type="button"
                    aria-label="Cerrar menú"
                    onClick={() => setMenuMovilAbierto(false)}
                />
            )}

            <aside
                className={`estudiante-app-sidebar ${
                    menuMovilAbierto ? "sidebar-movil-abierto" : ""
                }`}
            >
                <div className="estudiante-app-marca">
                    <div className="estudiante-app-logo">T</div>

                    {menuAbierto && (
                        <div className="estudiante-app-marca-texto">
                            <strong>TECHNOVA</strong>
                            <span>LEARN</span>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="estudiante-app-toggle"
                    onClick={() => setMenuAbierto((actual) => !actual)}
                    aria-label={
                        menuAbierto
                            ? "Contraer menú"
                            : "Expandir menú"
                    }
                    title={menuAbierto ? "Contraer menú" : "Expandir menú"}
                >
                    <span>☰</span>
                    {menuAbierto && <span>MENÚ</span>}
                </button>

                <div className="estudiante-app-separador" />

                <nav
                    className="estudiante-app-nav"
                    aria-label="Navegación del estudiante"
                >
                    {opcionesMenu.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.exacta}
                            onClick={() => setMenuMovilAbierto(false)}
                            className={({ isActive }) =>
                                `estudiante-app-opcion ${
                                    isActive ? "opcion-activa" : ""
                                }`
                            }
                            title={!menuAbierto ? opcion.nombre : undefined}
                        >
                            <span className="estudiante-app-icono">
                                {opcion.icono}
                            </span>

                            {menuAbierto && (
                                <span className="estudiante-app-opcion-texto">
                                    {opcion.nombre}
                                </span>
                            )}

                            {menuAbierto && (
                                <span className="estudiante-app-indicador" />
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="estudiante-app-pie">
                    <div className="estudiante-app-perfil">
                        <div className="estudiante-app-avatar">E</div>

                        {menuAbierto && (
                            <div className="estudiante-app-perfil-texto">
                                <strong>Estudiante</strong>
                                <span>Mi cuenta</span>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="estudiante-app-logout"
                        onClick={cerrarSesion}
                        title="Cerrar sesión"
                    >
                        <span>↪</span>
                        {menuAbierto && <span>Cerrar sesión</span>}
                    </button>
                </div>
            </aside>

            <div className="estudiante-app-area">
                <header className="estudiante-app-topbar">
                    <div className="estudiante-app-topbar-izquierda">
                        <button
                            type="button"
                            className="estudiante-app-movil-toggle"
                            onClick={() => setMenuMovilAbierto(true)}
                            aria-label="Abrir menú"
                        >
                            ☰
                        </button>

                        <div>
                            <span className="estudiante-app-etiqueta">
                                ÁREA DE APRENDIZAJE
                            </span>
                            <h1>{titulo}</h1>
                        </div>
                    </div>

                    <div className="estudiante-app-estado">
                        <span />
                        Plataforma activa
                    </div>
                </header>

                <main className="estudiante-app-contenido">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}