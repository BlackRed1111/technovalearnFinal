
import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/DocenteLayout.css";

const opcionesMenu = [
    {
        nombre: "Panel docente",
        ruta: "/docente",
        icono: "⌂",
        exacta: true
    },
    {
        nombre: "Mis cursos",
        ruta: "/docente/cursos",
        icono: "▤"
    },
    {
        nombre: "Evaluaciones",
        ruta: "/docente/evaluaciones",
        icono: "▣"
    },
    {
        nombre: "Mis estudiantes",
        ruta: "/docente/estudiantes",
        icono: "♧"
    },
    {
        nombre: "Seguimiento académico",
        ruta: "/docente/seguimiento",
        icono: "▥"
    },
    {
        nombre: "Agenda docente",
        ruta: "/docente/agenda",
        icono: "▦"
    },
    {
        nombre: "Mentorías en vivo",
        ruta: "/docente/mentorias",
        icono: "◉"
    },
    {
        nombre: "Ajustes",
        ruta: "/docente/ajustes",
        icono: "⚙"
    }
];

export default function DocenteLayout() {
    const [menuAbierto, setMenuAbierto] = useState(false);
    const { usuario, logout } = useAuth();
    const location = useLocation();

    const nombre = usuario?.Nombre || usuario?.nombre || "Docente";

    function cerrarMenu() {
        setMenuAbierto(false);
    }

    function cerrarSesion() {
        logout();
        cerrarMenu();
    }

    const opcionActual = [...opcionesMenu]
        .sort((a, b) => b.ruta.length - a.ruta.length)
        .find((opcion) => {
            if (opcion.exacta) {
                return location.pathname === opcion.ruta;
            }

            return (
                location.pathname === opcion.ruta ||
                location.pathname.startsWith(`${opcion.ruta}/`)
            );
        });

    return (
        <div className="docente-layout">

            {menuAbierto && (
                <div
                    className="docente-overlay"
                    onClick={cerrarMenu}
                />
            )}

            <aside className={`docente-sidebar ${menuAbierto ? "abierto" : ""}`}>

                <div className="docente-sidebar-header">
                    <div className="docente-logo">
                        <span className="docente-logo-icon">T</span>
                        <div>
                            <strong>TECHNOVA</strong>
                            <small>LEARN PLATFORM</small>
                        </div>
                    </div>

                    <button
                        className="docente-cerrar-menu"
                        onClick={cerrarMenu}
                        aria-label="Cerrar menú"
                    >
                        ×
                    </button>
                </div>

                <div className="docente-perfil">
                    <div className="docente-avatar">
                        {nombre.charAt(0).toUpperCase()}
                    </div>

                    <div className="docente-perfil-info">
                        <strong>{nombre}</strong>
                        <span>DOCENTE</span>
                    </div>
                </div>

                <nav className="docente-navegacion">
                    <span className="docente-menu-titulo">
                        ESPACIO DOCENTE
                    </span>

                    {opcionesMenu.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.exacta || false}
                            onClick={cerrarMenu}
                            className={({ isActive }) =>
                                `docente-menu-item ${isActive ? "activo" : ""}`
                            }
                        >
                            <span className="docente-menu-icono">
                                {opcion.icono}
                            </span>

                            <span>{opcion.nombre}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="docente-sidebar-footer">
                    <button
                        className="docente-logout"
                        onClick={cerrarSesion}
                    >
                        <span>↪</span>
                        Cerrar sesión
                    </button>

                    <small>TECHNOVA LEARN · 2026</small>
                </div>
            </aside>

            <main className="docente-main">

                <header className="docente-topbar">
                    <button
                        className="docente-menu-toggle"
                        onClick={() => setMenuAbierto(true)}
                        aria-label="Abrir menú"
                    >
                        ☰
                    </button>

                    <div className="docente-topbar-titulo">
                        <span>TECHNOVA LEARN</span>

                        <strong>
                            {opcionActual?.nombre || "Espacio docente"}
                        </strong>
                    </div>

                    <div className="docente-topbar-usuario">
                        <span>{nombre}</span>

                        <div className="docente-avatar pequeno">
                            {nombre.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                <section className="docente-contenido">
                    <Outlet />
                </section>

            </main>
        </div>
    );
}
