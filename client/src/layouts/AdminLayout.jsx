
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/AdminLayout.css";

const opcionesMenu = [
    {
        nombre: "Panel principal",
        ruta: "/administrador",
        icono: "⌂",
        exacta: true
    },
    {
        nombre: "Gestión de usuarios",
        ruta: "/administrador/usuarios",
        icono: "♧"
    },
    {
        nombre: "Gestión de cursos",
        ruta: "/administrador/cursos",
        icono: "▣"
    },
    {
        nombre: "Supervisión académica",
        ruta: "/administrador/supervision",
        icono: "▤"
    },
    {
        nombre: "Mentorías en vivo",
        ruta: "/administrador/mentorias",
        icono: "◉"
    },
    {
        nombre: "Ajustes",
        ruta: "/administrador/ajustes",
        icono: "⚙"
    }
];

export default function AdminLayout() {
    const [menuAbierto, setMenuAbierto] = useState(false);

    const { usuario, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const nombre = usuario?.Nombre || usuario?.nombre || "Administrador";
    const inicial = nombre.trim().charAt(0).toUpperCase() || "A";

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

    function cerrarMenu() {
        setMenuAbierto(false);
    }

    async function cerrarSesion() {
        try {
            await logout();
            cerrarMenu();
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    }

    return (
        <div className="admin-layout">

            {menuAbierto && (
                <button
                    type="button"
                    className="admin-overlay"
                    onClick={cerrarMenu}
                    aria-label="Cerrar menú"
                />
            )}

            <aside
                className={`admin-sidebar ${menuAbierto ? "abierto" : ""}`}
            >
                <div className="admin-sidebar-header">

                    <div className="admin-logo">
                        <span className="admin-logo-icon">T</span>

                        <div className="admin-logo-texto">
                            <strong>TECHNOVA</strong>
                            <small>LEARN PLATFORM</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="admin-cerrar-menu"
                        onClick={cerrarMenu}
                        aria-label="Cerrar menú"
                    >
                        ×
                    </button>
                </div>

                <div className="admin-perfil">
                    <div className="admin-avatar">
                        {inicial}
                    </div>

                    <div className="admin-perfil-info">
                        <strong title={nombre}>{nombre}</strong>
                        <span>
                            <i />
                            ADMINISTRADOR
                        </span>
                    </div>
                </div>

                <nav className="admin-navegacion">
                    <span className="admin-menu-titulo">
                        ADMINISTRACIÓN
                    </span>

                    {opcionesMenu.map((opcion) => (
                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            end={opcion.exacta || false}
                            onClick={cerrarMenu}
                            className={({ isActive }) =>
                                `admin-menu-item ${isActive ? "activo" : ""}`
                            }
                        >
                            <span className="admin-menu-icono">
                                {opcion.icono}
                            </span>

                            <span className="admin-menu-texto">
                                {opcion.nombre}
                            </span>

                            <span className="admin-menu-indicador" />
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">

                    <div className="admin-footer-plataforma">
                        <span className="admin-footer-punto" />
                        Plataforma activa
                    </div>

                    <button
                        type="button"
                        className="admin-logout"
                        onClick={cerrarSesion}
                    >
                        <span className="admin-logout-icono">↪</span>
                        Cerrar sesión
                    </button>

                    <small>TECHNOVA LEARN · 2026</small>
                </div>
            </aside>

            <main className="admin-main">

                <header className="admin-topbar">

                    <div className="admin-topbar-izquierda">
                        <button
                            type="button"
                            className="admin-menu-toggle"
                            onClick={() => setMenuAbierto(true)}
                            aria-label="Abrir menú"
                        >
                            ☰
                        </button>

                        <div className="admin-topbar-titulo">
                            <span>TECHNOVA LEARN / ADMINISTRACIÓN</span>

                            <strong>
                                {opcionActual?.nombre || "Administración"}
                            </strong>
                        </div>
                    </div>

                    <div className="admin-topbar-usuario">
                        <div className="admin-topbar-datos">
                            <strong>{nombre}</strong>
                            <span>Administrador</span>
                        </div>

                        <div className="admin-avatar pequeno">
                            {inicial}
                        </div>
                    </div>

                </header>

                <section className="admin-contenido">
                    <Outlet />
                </section>

            </main>
        </div>
    );
}
