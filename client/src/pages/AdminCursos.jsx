
import { useEffect, useMemo, useState } from "react";
import {
    obtenerCursosAdministrador,
    cambiarEstadoCursoAdministrador
} from "../services/cursoService";
import "../styles/AdminCursos.css";

export default function AdminCursos() {
    const [cursos, setCursos] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("TODOS");
    const [cargando, setCargando] = useState(true);
    const [actualizando, setActualizando] = useState(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    function obtenerAdministradorId() {
        try {
            const usuario = JSON.parse(
                localStorage.getItem("technova_usuario") || "null"
            );

            return usuario?.UsuarioID ?? usuario?.usuarioID ?? usuario?.id;
        } catch {
            return null;
        }
    }

    async function cargarCursos() {
        try {
            setCargando(true);
            setError("");
            setMensaje("");

            const administradorId = obtenerAdministradorId();

            if (!administradorId) {
                throw new Error(
                    "No se pudo identificar la sesión del administrador."
                );
            }

            const resultado = await obtenerCursosAdministrador(
                administradorId
            );

            setCursos(
                resultado?.cursos ??
                resultado?.data?.cursos ??
                []
            );
        } catch (err) {
            setError(
                err.message || "No se pudieron cargar los cursos."
            );
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarCursos();
    }, []);

    const cursosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();

        return cursos.filter((curso) => {
            const nombre = (curso.Nombre || "").toLowerCase();
            const docente = (curso.NombreDocente || "").toLowerCase();
            const correo = (curso.CorreoDocente || "").toLowerCase();

            const coincideBusqueda =
                nombre.includes(texto) ||
                docente.includes(texto) ||
                correo.includes(texto);

            const coincideEstado =
                filtroEstado === "TODOS" ||
                curso.Estado === filtroEstado;

            return coincideBusqueda && coincideEstado;
        });
    }, [cursos, busqueda, filtroEstado]);

    async function cambiarEstado(curso, nuevoEstado) {
        const nombresEstados = {
            PUBLICADO: "PUBLICADO",
            BORRADOR: "BORRADOR",
            RETIRADO: "RETIRADO"
        };

        const confirmado = window.confirm(
            `¿Estás seguro de cambiar el curso "${curso.Nombre}" al estado ${nuevoEstado}?`
        );

        if (!confirmado) return;

        try {
            setActualizando(curso.CursoID);
            setError("");
            setMensaje("");

            const administradorId = obtenerAdministradorId();

            if (!administradorId) {
                throw new Error(
                    "No se pudo identificar la sesión del administrador."
                );
            }

            await cambiarEstadoCursoAdministrador(
                curso.CursoID,
                administradorId,
                nuevoEstado
            );

            setCursos((actuales) =>
                actuales.map((item) =>
                    String(item.CursoID) === String(curso.CursoID)
                        ? { ...item, Estado: nombresEstados[nuevoEstado] }
                        : item
                )
            );

            setMensaje(
                `El curso "${curso.Nombre}" ahora se encuentra en estado ${nuevoEstado}.`
            );
        } catch (err) {
            setError(
                err.message || "No se pudo actualizar el estado del curso."
            );
        } finally {
            setActualizando(null);
        }
    }

    const totalPublicados = cursos.filter(
        (curso) => curso.Estado === "PUBLICADO"
    ).length;

    const totalBorradores = cursos.filter(
        (curso) => curso.Estado === "BORRADOR"
    ).length;

    const totalRetirados = cursos.filter(
        (curso) => curso.Estado === "RETIRADO"
    ).length;

    const totalEstudiantes = cursos.reduce(
        (total, curso) =>
            total + Number(curso.totalEstudiantes || 0),
        0
    );

    function limpiarFiltros() {
        setBusqueda("");
        setFiltroEstado("TODOS");
    }

    function obtenerClase(valor) {
        return (valor || "").toLowerCase();
    }

    function obtenerInicial(nombre) {
        return (nombre || "D").trim().charAt(0).toUpperCase();
    }

    function formatearFecha(fecha) {
        if (!fecha) return "—";

        const fechaValida = new Date(fecha);

        if (Number.isNaN(fechaValida.getTime())) {
            return "—";
        }

        return fechaValida.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    return (
        <div className="admin-cursos">

            {/* ENCABEZADO */}

            <header className="admin-cursos-header">
                <div className="admin-cursos-titulo">
                    <div className="admin-cursos-etiqueta">
                        <span />
                        ADMINISTRACIÓN DE LA PLATAFORMA
                    </div>

                    <h1>Gestión de cursos</h1>

                    <p>
                        Supervisa los cursos registrados, consulta a sus
                        docentes responsables y controla su publicación
                        dentro de TechNova Learn.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-cursos-refresh"
                    onClick={cargarCursos}
                    disabled={cargando || actualizando !== null}
                >
                    <span className={cargando ? "admin-cursos-girando" : ""}>
                        ↻
                    </span>
                    {cargando ? "Actualizando..." : "Actualizar lista"}
                </button>
            </header>

            {/* TARJETAS DE RESUMEN */}

            <section className="admin-cursos-resumen">

                <article className="admin-cursos-card total">
                    <div className="admin-cursos-card-superior">
                        <span>Total de cursos</span>
                        <div className="admin-cursos-card-icono">▤</div>
                    </div>

                    <strong>{cursos.length}</strong>
                    <small>Cursos registrados</small>
                </article>

                <article className="admin-cursos-card publicados">
                    <div className="admin-cursos-card-superior">
                        <span>Publicados</span>
                        <div className="admin-cursos-card-icono">✓</div>
                    </div>

                    <strong>{totalPublicados}</strong>
                    <small>Cursos disponibles o publicados</small>
                </article>

                <article className="admin-cursos-card borradores">
                    <div className="admin-cursos-card-superior">
                        <span>Borradores</span>
                        <div className="admin-cursos-card-icono">◷</div>
                    </div>

                    <strong>{totalBorradores}</strong>
                    <small>Cursos pendientes de publicación</small>
                </article>

                <article className="admin-cursos-card retirados">
                    <div className="admin-cursos-card-superior">
                        <span>Retirados</span>
                        <div className="admin-cursos-card-icono">⊘</div>
                    </div>

                    <strong>{totalRetirados}</strong>
                    <small>Cursos retirados de la plataforma</small>
                </article>

            </section>

            {/* INDICADORES */}

            <div className="admin-cursos-indicadores">
                <div>
                    <span className="admin-cursos-indicador-punto" />
                    <strong>{totalEstudiantes}</strong>
                    <span>inscripciones registradas en los cursos</span>
                </div>

                <span className="admin-cursos-indicador-separador" />

                <span>
                    {cursos.length} cursos bajo supervisión administrativa
                </span>
            </div>

            {/* ALERTAS */}

            {error && (
                <div className="admin-cursos-alerta error">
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
                <div className="admin-cursos-alerta success">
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

            {/* PANEL PRINCIPAL */}

            <section className="admin-cursos-panel">

                <div className="admin-cursos-panel-header">
                    <div>
                        <span className="admin-cursos-panel-etiqueta">
                            SUPERVISIÓN ACADÉMICA
                        </span>

                        <h2>Cursos de la plataforma</h2>

                        <p>
                            Consulta los cursos de todos los docentes
                            y administra su estado de publicación.
                        </p>
                    </div>

                    <div className="admin-cursos-resultados">
                        <strong>{cursosFiltrados.length}</strong>
                        <span>RESULTADOS</span>
                    </div>
                </div>

                {/* FILTROS */}

                <div className="admin-cursos-filtros">

                    <div className="admin-cursos-busqueda">
                        <span>⌕</span>

                        <input
                            type="search"
                            placeholder="Buscar por curso, docente o correo..."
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
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                        aria-label="Filtrar por estado"
                    >
                        <option value="TODOS">Todos los estados</option>
                        <option value="PUBLICADO">Publicado</option>
                        <option value="BORRADOR">Borrador</option>
                        <option value="RETIRADO">Retirado</option>
                    </select>

                    {(busqueda || filtroEstado !== "TODOS") && (
                        <button
                            type="button"
                            className="admin-cursos-limpiar"
                            onClick={limpiarFiltros}
                        >
                            Limpiar filtros
                            <span>×</span>
                        </button>
                    )}

                </div>

                {/* CONTENIDO */}

                {cargando ? (
                    <div className="admin-cursos-vacio">
                        <div className="admin-cursos-spinner" />
                        <strong>Cargando cursos</strong>
                        <span>
                            Estamos consultando los cursos registrados
                            en la plataforma.
                        </span>
                    </div>
                ) : cursosFiltrados.length === 0 ? (
                    <div className="admin-cursos-vacio">
                        <div className="admin-cursos-vacio-icono">⌕</div>

                        <strong>No se encontraron cursos</strong>

                        <span>
                            Prueba cambiando los filtros o el término
                            de búsqueda.
                        </span>

                        {(busqueda || filtroEstado !== "TODOS") && (
                            <button
                                type="button"
                                onClick={limpiarFiltros}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="admin-cursos-tabla-contenedor">
                        <table className="admin-cursos-tabla">
                            <thead>
                                <tr>
                                    <th>Curso</th>
                                    <th>Docente responsable</th>
                                    <th>Estudiantes</th>
                                    <th>Acceso</th>
                                    <th>Estado</th>
                                    <th>Fecha de creación</th>
                                    <th>Administrar</th>
                                </tr>
                            </thead>

                            <tbody>
                                {cursosFiltrados.map((curso) => (
                                    <tr key={curso.CursoID}>
                                        <td>
                                            <div className="admin-curso-datos">
                                                <strong title={curso.Nombre}>
                                                    {curso.Nombre || "Curso sin nombre"}
                                                </strong>

                                                <small>
                                                    ID: {curso.CursoID}
                                                    {curso.Categoria
                                                        ? ` · ${curso.Categoria}`
                                                        : ""}
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-curso-docente">
                                                <div className="admin-curso-avatar">
                                                    {obtenerInicial(curso.NombreDocente)}
                                                </div>

                                                <div>
                                                    <strong>
                                                        {curso.NombreDocente || "Sin docente"}
                                                    </strong>

                                                    <small>
                                                        {curso.CorreoDocente || "Sin correo"}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="admin-curso-estudiantes">
                                                <strong>
                                                    {Number(curso.totalEstudiantes || 0)}
                                                </strong>
                                                <small>inscritos</small>
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-curso-acceso ${obtenerClase(curso.Acceso)}`}
                                            >
                                                {curso.Acceso || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`admin-curso-estado ${obtenerClase(curso.Estado)}`}
                                            >
                                                <i />
                                                {curso.Estado || "SIN ESTADO"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="admin-curso-fecha">
                                                {formatearFecha(curso.FechaCreacion)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="admin-curso-acciones">
                                                <select
                                                    value={curso.Estado || ""}
                                                    disabled={
                                                        actualizando === curso.CursoID ||
                                                        !["PUBLICADO", "BORRADOR", "RETIRADO"].includes(curso.Estado)
                                                    }
                                                    onChange={(e) =>
                                                        cambiarEstado(
                                                            curso,
                                                            e.target.value
                                                        )
                                                    }
                                                    aria-label={`Cambiar estado de ${curso.Nombre}`}
                                                >
                                                    <option value="PUBLICADO">
                                                        Publicado
                                                    </option>

                                                    <option value="BORRADOR">
                                                        Borrador
                                                    </option>

                                                    <option value="RETIRADO">
                                                        Retirado
                                                    </option>
                                                </select>

                                                {actualizando === curso.CursoID && (
                                                    <small className="admin-curso-guardando">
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

                {/* PIE */}

                {!cargando && cursosFiltrados.length > 0 && (
                    <div className="admin-cursos-footer">
                        <span>
                            Mostrando <strong>{cursosFiltrados.length}</strong> de{" "}
                            <strong>{cursos.length}</strong> cursos
                        </span>

                        <span>
                            La edición del contenido corresponde al docente responsable.
                        </span>
                    </div>
                )}

            </section>

        </div>
    );
}
