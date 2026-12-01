
import { useEffect, useMemo, useState } from "react";
import {
    obtenerUsuarios,
    actualizarRolUsuario
} from "../services/authService";
import "../styles/AdminUsuarios.css";

export default function AdminUsuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [filtroRol, setFiltroRol] = useState("TODOS");
    const [filtroEstado, setFiltroEstado] = useState("TODOS");
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    async function cargarUsuarios() {
        try {
            setCargando(true);
            setError("");
            setMensaje("");

            const resultado = await obtenerUsuarios();
            setUsuarios(resultado?.data?.usuarios ?? []);
        } catch (err) {
            setError(err.message || "No se pudieron cargar los usuarios");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const usuariosFiltrados = useMemo(() => {
        return usuarios.filter((usuario) => {
            const texto = busqueda.trim().toLowerCase();

            const nombre = (usuario.Nombre || "").toLowerCase();
            const correo = (usuario.Correo || "").toLowerCase();

            const coincideBusqueda =
                nombre.includes(texto) || correo.includes(texto);

            const coincideRol =
                filtroRol === "TODOS" || usuario.Rol === filtroRol;

            const coincideEstado =
                filtroEstado === "TODOS" || usuario.Estado === filtroEstado;

            return coincideBusqueda && coincideRol && coincideEstado;
        });
    }, [usuarios, busqueda, filtroRol, filtroEstado]);

    async function cambiarRol(usuarioId, nuevoRol) {
        const confirmado = window.confirm(
            `¿Estás seguro de cambiar el rol de este usuario a ${nuevoRol}?`
        );

        if (!confirmado) return;

        try {
            setActualizando(usuarioId);
            setError("");
            setMensaje("");

            const resultado = await actualizarRolUsuario(
                usuarioId,
                nuevoRol
            );

            setUsuarios((actuales) =>
                actuales.map((usuario) =>
                    String(usuario.UsuarioID) === String(usuarioId)
                        ? { ...usuario, ...resultado.data.usuario }
                        : usuario
                )
            );

            setMensaje("El rol del usuario se actualizó correctamente.");
        } catch (err) {
            setError(err.message || "No se pudo actualizar el rol");
        } finally {
            setActualizando(null);
        }
    }

    const totalAdministradores = usuarios.filter(
        (u) => u.Rol === "ADMINISTRADOR"
    ).length;

    const totalDocentes = usuarios.filter(
        (u) => u.Rol === "DOCENTE"
    ).length;

    const totalEstudiantes = usuarios.filter(
        (u) => u.Rol === "ESTUDIANTE"
    ).length;

    const totalActivos = usuarios.filter(
        (u) => u.Estado === "ACTIVO"
    ).length;

    function limpiarFiltros() {
        setBusqueda("");
        setFiltroRol("TODOS");
        setFiltroEstado("TODOS");
    }

    function obtenerInicial(nombre) {
        return (nombre || "U").trim().charAt(0).toUpperCase();
    }

    function obtenerClase(valor) {
        return (valor || "").toLowerCase();
    }

    return (
        <div className="admin-usuarios">

            {/* ENCABEZADO */}

            <header className="admin-usuarios-header">
                <div className="admin-usuarios-titulo">
                    <div className="admin-usuarios-etiqueta">
                        <span />
                        ADMINISTRACIÓN DE LA PLATAFORMA
                    </div>

                    <h1>Gestión de usuarios</h1>

                    <p>
                        Consulta, supervisa y administra las cuentas
                        de estudiantes y docentes de TechNova Learn.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh"
                    onClick={cargarUsuarios}
                    disabled={cargando}
                >
                    <span className={cargando ? "girando" : ""}>↻</span>
                    {cargando ? "Actualizando..." : "Actualizar lista"}
                </button>
            </header>

            {/* RESUMEN */}

            <section className="admin-resumen">

                <article className="admin-resumen-card total">
                    <div className="admin-resumen-superior">
                        <span>Total de usuarios</span>
                        <div className="admin-resumen-icono">♙</div>
                    </div>

                    <strong>{usuarios.length}</strong>

                    <small>Usuarios registrados</small>
                </article>

                <article className="admin-resumen-card estudiantes">
                    <div className="admin-resumen-superior">
                        <span>Estudiantes</span>
                        <div className="admin-resumen-icono">♧</div>
                    </div>

                    <strong>{totalEstudiantes}</strong>

                    <small>Cuentas de estudiantes</small>
                </article>

                <article className="admin-resumen-card docentes">
                    <div className="admin-resumen-superior">
                        <span>Docentes</span>
                        <div className="admin-resumen-icono">▤</div>
                    </div>

                    <strong>{totalDocentes}</strong>

                    <small>Cuentas de docentes</small>
                </article>

                <article className="admin-resumen-card administradores">
                    <div className="admin-resumen-superior">
                        <span>Administradores</span>
                        <div className="admin-resumen-icono">◇</div>
                    </div>

                    <strong>{totalAdministradores}</strong>

                    <small>Cuentas administrativas</small>
                </article>

            </section>

            {/* ESTADO GENERAL */}

            <div className="admin-usuarios-indicadores">
                <div className="admin-indicador-activos">
                    <span />
                    <strong>{totalActivos}</strong>
                    <span>usuarios activos</span>
                </div>

                <span className="admin-indicador-separador" />

                <span className="admin-indicador-total">
                    {usuarios.length} cuentas en la plataforma
                </span>
            </div>

            {/* ALERTAS */}

            {error && (
                <div className="admin-alerta error">
                    <span>!</span>
                    {error}
                    <button
                        type="button"
                        onClick={() => setError("")}
                        aria-label="Cerrar mensaje"
                    >
                        ×
                    </button>
                </div>
            )}

            {mensaje && (
                <div className="admin-alerta success">
                    <span>✓</span>
                    {mensaje}
                    <button
                        type="button"
                        onClick={() => setMensaje("")}
                        aria-label="Cerrar mensaje"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* PANEL DE USUARIOS */}

            <section className="admin-panel">

                <div className="admin-panel-header">
                    <div>
                        <span className="admin-panel-etiqueta">
                            DIRECTORIO
                        </span>

                        <h2>Usuarios registrados</h2>

                        <p>
                            Administra los roles y consulta el estado
                            de las cuentas de la plataforma.
                        </p>
                    </div>

                    <div className="admin-resultados">
                        <strong>{usuariosFiltrados.length}</strong>
                        <span>RESULTADOS</span>
                    </div>
                </div>

                {/* FILTROS */}

                <div className="admin-filtros">

                    <div className="admin-busqueda">
                        <span>⌕</span>

                        <input
                            type="search"
                            placeholder="Buscar por nombre o correo..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />

                        {busqueda && (
                            <button
                                type="button"
                                onClick={() => setBusqueda("")}
                                aria-label="Limpiar búsqueda"
                            >
                                ×
                            </button>
                        )}
                    </div>

                    <select
                        value={filtroRol}
                        onChange={(e) => setFiltroRol(e.target.value)}
                        aria-label="Filtrar por rol"
                    >
                        <option value="TODOS">Todos los roles</option>
                        <option value="ESTUDIANTE">Estudiante</option>
                        <option value="DOCENTE">Docente</option>
                        <option value="ADMINISTRADOR">Administrador</option>
                    </select>

                    <select
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                        aria-label="Filtrar por estado"
                    >
                        <option value="TODOS">Todos los estados</option>
                        <option value="ACTIVO">Activo</option>
                        <option value="INACTIVO">Inactivo</option>
                        <option value="BLOQUEADO">Bloqueado</option>
                    </select>

                    {(busqueda || filtroRol !== "TODOS" || filtroEstado !== "TODOS") && (
                        <button
                            type="button"
                            className="admin-limpiar-filtros"
                            onClick={limpiarFiltros}
                        >
                            Limpiar filtros
                            <span>×</span>
                        </button>
                    )}

                </div>

                {/* TABLA */}

                {cargando ? (
                    <div className="admin-vacio">
                        <div className="admin-cargando-spinner" />
                        <strong>Cargando usuarios</strong>
                        <span>Estamos consultando las cuentas registradas.</span>
                    </div>
                ) : usuariosFiltrados.length === 0 ? (
                    <div className="admin-vacio">
                        <div className="admin-vacio-icono">⌕</div>
                        <strong>No se encontraron usuarios</strong>
                        <span>
                            Prueba cambiando los filtros o el término de búsqueda.
                        </span>

                        <button
                            type="button"
                            onClick={limpiarFiltros}
                        >
                            Limpiar filtros
                        </button>
                    </div>
                ) : (
                    <div className="admin-tabla-contenedor">
                        <table className="admin-tabla">
                            <thead>
                                <tr>
                                    <th>Usuario</th>
                                    <th>Correo electrónico</th>
                                    <th>Rol</th>
                                    <th>Estado</th>
                                    <th>Registro</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {usuariosFiltrados.map((usuario) => (
                                    <tr key={usuario.UsuarioID}>
                                        <td>
                                            <div className="admin-usuario-celda">
                                                <div className="admin-usuario-avatar">
                                                    {obtenerInicial(usuario.Nombre)}
                                                </div>

                                                <div className="admin-usuario-datos">
                                                    <strong>{usuario.Nombre}</strong>
                                                    <small>
                                                        ID: {usuario.UsuarioID}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="admin-correo">
                                                {usuario.Correo}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-rol ${obtenerClase(usuario.Rol)}`}
                                            >
                                                {usuario.Rol}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-estado ${obtenerClase(usuario.Estado)}`}
                                            >
                                                <i />
                                                {usuario.Estado}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="admin-fecha">
                                                {usuario.FechaRegistro
                                                    ? new Date(usuario.FechaRegistro).toLocaleDateString("es-PE")
                                                    : "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-acciones">

                                                {usuario.Rol === "ADMINISTRADOR" ? (
                                                    <span className="admin-no-modificable">
                                                        <span>◇</span>
                                                        Cuenta protegida
                                                    </span>
                                                ) : (
                                                    <select
                                                        className="admin-select-rol"
                                                        value={usuario.Rol}
                                                        disabled={
                                                            actualizando === usuario.UsuarioID
                                                        }
                                                        onChange={(e) =>
                                                            cambiarRol(
                                                                usuario.UsuarioID,
                                                                e.target.value
                                                            )
                                                        }
                                                        aria-label={`Cambiar rol de ${usuario.Nombre}`}
                                                    >
                                                        <option value="ESTUDIANTE">
                                                            Estudiante
                                                        </option>

                                                        <option value="DOCENTE">
                                                            Docente
                                                        </option>
                                                    </select>
                                                )}

                                                {actualizando === usuario.UsuarioID && (
                                                    <small className="admin-actualizando">
                                                        Guardando...
                                                    </small>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PIE DE TABLA */}

                {!cargando && usuariosFiltrados.length > 0 && (
                    <div className="admin-tabla-footer">
                        <span>
                            Mostrando <strong>{usuariosFiltrados.length}</strong> de{" "}
                            <strong>{usuarios.length}</strong> usuarios
                        </span>

                        <span>
                            Los administradores tienen sus cuentas protegidas.
                        </span>
                    </div>
                )}

            </section>

        </div>
    );
}
