import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

export default function Dashboard() {
    const { usuario } = useAuth();

    const nombre = usuario?.Nombre || usuario?.nombre || "Administrador";
    const correo = usuario?.Correo || usuario?.correo || "No disponible";
    const rol = usuario?.Rol || usuario?.rol || "ADMINISTRADOR";
    const estado = usuario?.Estado || usuario?.estado || "No disponible";

    const accesos = [
        {
            titulo: "Gestión de usuarios",
            descripcion:
                "Administra las cuentas de estudiantes y docentes de la plataforma.",
            icono: "♧",
            ruta: "/administrador/usuarios",
            etiqueta: "Administrar usuarios",
            color: "violeta"
        },
        {
            titulo: "Mentorías en vivo",
            descripcion:
                "Organiza, programa y administra las transmisiones de mentorías.",
            icono: "◉",
            ruta: "/administrador/mentorias",
            etiqueta: "Gestionar mentorías",
            color: "azul"
        },
        {
            titulo: "Ajustes de cuenta",
            descripcion:
                "Consulta la configuración y la información de tu cuenta administrativa.",
            icono: "⚙",
            ruta: "/administrador/ajustes",
            etiqueta: "Ver ajustes",
            color: "verde"
        }
    ];

    return (
        <div className="admin-dashboard">

            {/* BIENVENIDA */}

            <section className="admin-dashboard-bienvenida">

                <div className="admin-dashboard-bienvenida-contenido">
                    <span className="admin-dashboard-etiqueta">
                        <i />
                        PANEL DE CONTROL
                    </span>

                    <h1>
                        Bienvenido, <span>{nombre}</span>
                    </h1>

                    <p>
                        Gestiona y supervisa los principales módulos de
                        TechNova Learn desde tu panel de administración.
                    </p>

                    <div className="admin-dashboard-bienvenida-rol">
                        <span className="admin-dashboard-rol-icono">
                            ♙
                        </span>

                        <div>
                            <strong>Administrador</strong>
                            <small>Control general de la plataforma</small>
                        </div>
                    </div>
                </div>

                <div className="admin-dashboard-decoracion">
                    <div className="admin-dashboard-circulo circulo-uno" />
                    <div className="admin-dashboard-circulo circulo-dos" />

                    <div className="admin-dashboard-emblema">
                        <span>T</span>
                    </div>
                </div>

            </section>

            {/* ACCESOS */}

            <section className="admin-dashboard-seccion">

                <div className="admin-dashboard-seccion-header">
                    <div>
                        <span className="admin-dashboard-subtitulo">
                            ADMINISTRACIÓN
                        </span>

                        <h2>Accesos principales</h2>

                        <p>
                            Selecciona el módulo que deseas administrar.
                        </p>
                    </div>
                </div>

                <div className="admin-dashboard-grid">

                    {accesos.map((acceso) => (
                        <article
                            className={`admin-dashboard-card ${acceso.color}`}
                            key={acceso.ruta}
                        >
                            <div className="admin-dashboard-card-superior">
                                <div className="admin-dashboard-card-icono">
                                    {acceso.icono}
                                </div>

                                <span className="admin-dashboard-card-flecha">
                                    ↗
                                </span>
                            </div>

                            <div className="admin-dashboard-card-contenido">
                                <h3>{acceso.titulo}</h3>

                                <p>{acceso.descripcion}</p>
                            </div>

                            <Link
                                to={acceso.ruta}
                                className="admin-dashboard-card-link"
                            >
                                {acceso.etiqueta}
                                <span>→</span>
                            </Link>
                        </article>
                    ))}

                </div>
            </section>

            {/* INFORMACIÓN DE CUENTA */}

            <section className="admin-dashboard-seccion admin-dashboard-cuenta">

                <div className="admin-dashboard-seccion-header">
                    <div>
                        <span className="admin-dashboard-subtitulo">
                            INFORMACIÓN PERSONAL
                        </span>

                        <h2>Información de tu cuenta</h2>

                        <p>
                            Datos asociados a tu sesión administrativa.
                        </p>
                    </div>
                </div>

                <div className="admin-dashboard-cuenta-panel">

                    <div className="admin-dashboard-cuenta-perfil">
                        <div className="admin-dashboard-cuenta-avatar">
                            {nombre.trim().charAt(0).toUpperCase() || "A"}
                        </div>

                        <div>
                            <strong>{nombre}</strong>
                            <span>{correo}</span>
                        </div>
                    </div>

                    <div className="admin-dashboard-cuenta-datos">

                        <div className="admin-dashboard-dato">
                            <span>Nombre</span>
                            <strong>{nombre}</strong>
                        </div>

                        <div className="admin-dashboard-dato">
                            <span>Correo electrónico</span>
                            <strong>{correo}</strong>
                        </div>

                        <div className="admin-dashboard-dato">
                            <span>Rol de usuario</span>
                            <strong>{rol}</strong>
                        </div>

                        <div className="admin-dashboard-dato">
                            <span>Estado de cuenta</span>
                            <strong className="admin-dashboard-estado">
                                <i />
                                {estado}
                            </strong>
                        </div>

                    </div>

                    <Link
                        to="/administrador/ajustes"
                        className="admin-dashboard-cuenta-link"
                    >
                        Ir a ajustes de cuenta
                        <span>→</span>
                    </Link>

                </div>
            </section>

            {/* PIE */}

            <footer className="admin-dashboard-footer">
                <span>TECHNOVA LEARN</span>
                <span>Panel de administración</span>
            </footer>

        </div>
    );
}