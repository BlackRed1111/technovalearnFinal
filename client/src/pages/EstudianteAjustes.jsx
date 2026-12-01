
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/EstudianteAjustes.css";

export default function EstudianteAjustes() {
    const { usuario, actualizarNombre, logout } = useAuth();

    const [nombre, setNombre] = useState(usuario?.Nombre || "");
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setNombre(usuario?.Nombre || "");
    }, [usuario?.Nombre]);

    async function guardarCambios(e) {
        e.preventDefault();

        setMensaje("");
        setError("");

        const nombreLimpio = nombre.trim();

        if (!nombreLimpio) {
            setError("El nombre no puede estar vacío.");
            return;
        }

        if (nombreLimpio.length > 120) {
            setError("El nombre no puede superar los 120 caracteres.");
            return;
        }

        if (nombreLimpio === usuario?.Nombre) {
            setMensaje("No hay cambios para guardar.");
            return;
        }

        try {
            setGuardando(true);

            await actualizarNombre(nombreLimpio);

            setMensaje("Tu nombre se actualizó correctamente.");
        } catch (err) {
            setError(err.message || "No se pudo actualizar tu nombre.");
        } finally {
            setGuardando(false);
        }
    }

    return (
        <main className="ajustes-estudiante">
            <header className="ajustes-header">
                <div>
                    <span className="ajustes-etiqueta">
                        CONFIGURACIÓN PERSONAL
                    </span>

                    <h1>Ajustes</h1>

                    <p>
                        Administra la información de tu cuenta y tus datos personales.
                    </p>
                </div>
            </header>

            <section className="ajustes-perfil-card">
                <div className="ajustes-perfil-avatar">
                    {usuario?.Nombre?.charAt(0)?.toUpperCase() || "E"}
                </div>

                <div className="ajustes-perfil-info">
                    <h2>{usuario?.Nombre || "Estudiante"}</h2>
                    <p>{usuario?.Correo || "Correo no disponible"}</p>
                    <span className="ajustes-rol">
                        {usuario?.Rol || "ESTUDIANTE"}
                    </span>
                </div>
            </section>

            <div className="ajustes-contenido">
                <section className="ajustes-panel">
                    <div className="ajustes-panel-titulo">
                        <div className="ajustes-icono">◈</div>
                        <div>
                            <h2>Información personal</h2>
                            <p>Actualiza el nombre de tu cuenta.</p>
                        </div>
                    </div>

                    <form onSubmit={guardarCambios}>
                        <div className="ajustes-campo">
                            <label htmlFor="nombreEstudiante">
                                Nombre completo
                            </label>

                            <input
                                id="nombreEstudiante"
                                type="text"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                maxLength={120}
                                placeholder="Escribe tu nombre"
                                disabled={guardando}
                            />

                            <small>
                                Este nombre aparecerá en tu perfil y en tus certificados.
                            </small>
                        </div>

                        <div className="ajustes-campo">
                            <label htmlFor="correoEstudiante">
                                Correo electrónico
                            </label>

                            <input
                                id="correoEstudiante"
                                type="email"
                                value={usuario?.Correo || ""}
                                disabled
                            />

                            <small>
                                El correo electrónico no se puede modificar.
                            </small>
                        </div>

                        {mensaje && (
                            <div className="ajustes-mensaje exito">
                                ✓ {mensaje}
                            </div>
                        )}

                        {error && (
                            <div className="ajustes-mensaje error">
                                {error}
                            </div>
                        )}

                        <div className="ajustes-acciones">
                            <button
                                type="button"
                                className="ajustes-btn-secundario"
                                onClick={() => {
                                    setNombre(usuario?.Nombre || "");
                                    setMensaje("");
                                    setError("");
                                }}
                                disabled={guardando}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="ajustes-btn-guardar"
                                disabled={guardando}
                            >
                                {guardando ? "Guardando..." : "Guardar cambios"}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="ajustes-panel">
                    <div className="ajustes-panel-titulo">
                        <div className="ajustes-icono">◉</div>
                        <div>
                            <h2>Seguridad y cuenta</h2>
                            <p>Información de acceso y estado de tu cuenta.</p>
                        </div>
                    </div>

                    <div className="ajustes-dato">
                        <div>
                            <strong>Contraseña</strong>
                            <span>Protegida mediante cifrado</span>
                        </div>
                        <span className="ajustes-solo-lectura">
                            No editable
                        </span>
                    </div>

                    <div className="ajustes-dato">
                        <div>
                            <strong>Rol de usuario</strong>
                            <span>Tipo de cuenta en TechNova Learn</span>
                        </div>
                        <span className="ajustes-valor">
                            {usuario?.Rol || "ESTUDIANTE"}
                        </span>
                    </div>

                    <div className="ajustes-dato">
                        <div>
                            <strong>Estado de la cuenta</strong>
                            <span>Estado actual de tu acceso</span>
                        </div>
                        <span className="ajustes-estado">
                            {usuario?.Estado || "ACTIVO"}
                        </span>
                    </div>
                </section>

                <section className="ajustes-panel ajustes-sesion-panel">
                    <div>
                        <h2>Cerrar sesión</h2>
                        <p>
                            Finaliza tu sesión actual en TechNova Learn.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="ajustes-btn-cerrar"
                        onClick={logout}
                    >
                        Cerrar sesión
                    </button>
                </section>
            </div>
        </main>
    );
}
