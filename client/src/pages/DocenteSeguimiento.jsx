
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { obtenerSeguimientoDocente } from "../services/docenteService";
import "../styles/DocenteSeguimiento.css";

function obtenerValor(objeto, ...claves) {
    for (const clave of claves) {
        if (objeto?.[clave] !== undefined && objeto?.[clave] !== null) {
            return objeto[clave];
        }
    }

    return null;
}

function formatearFecha(fecha) {
    if (!fecha) return "No disponible";

    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) {
        return "No disponible";
    }

    return fechaValida.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function normalizarEstado(estado) {
    return String(estado || "").toUpperCase();
}

function calcularPorcentaje(valor) {
    const numero = Number(valor);

    if (!Number.isFinite(numero)) return 0;

    return Math.min(100, Math.max(0, numero));
}

export default function DocenteSeguimiento() {
    const { usuario } = useAuth();

    const docenteID = usuario?.UsuarioID ?? usuario?.usuarioID;

    const [resumen, setResumen] = useState({});
    const [seguimiento, setSeguimiento] = useState([]);

    const [busqueda, setBusqueda] = useState("");
    const [cursoSeleccionado, setCursoSeleccionado] = useState("TODOS");
    const [estadoSeleccionado, setEstadoSeleccionado] = useState("TODOS");

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const cargarSeguimiento = useCallback(async () => {
        if (!docenteID) {
            setError("No se pudo identificar al docente.");
            setCargando(false);
            return;
        }

        try {
            setCargando(true);
            setError("");

            const resultado = await obtenerSeguimientoDocente(docenteID);

            if (resultado?.success === false) {
                throw new Error(
                    resultado.message || "No se pudo cargar el seguimiento académico."
                );
            }

            setResumen(resultado?.resumen || resultado?.data?.resumen || {});

            const registros =
                resultado?.seguimiento ||
                resultado?.data?.seguimiento ||
                [];

            setSeguimiento(Array.isArray(registros) ? registros : []);

        } catch (err) {
            console.error("Error al cargar seguimiento académico:", err);
            setError(
                err.message || "Ocurrió un error al cargar la información."
            );
        } finally {
            setCargando(false);
        }
    }, [docenteID]);

    useEffect(() => {
        cargarSeguimiento();
    }, [cargarSeguimiento]);

    const cursos = useMemo(() => {
        const cursosUnicos = new Map();

        seguimiento.forEach((registro) => {
            const id = obtenerValor(registro, "CursoID", "cursoID");
            const nombre = obtenerValor(registro, "NombreCurso", "nombreCurso");

            if (id !== null && nombre) {
                cursosUnicos.set(String(id), nombre);
            }
        });

        return Array.from(cursosUnicos, ([id, nombre]) => ({
            id,
            nombre
        })).sort((a, b) => a.nombre.localeCompare(b.nombre));
    }, [seguimiento]);

    const registrosFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        return seguimiento.filter((registro) => {
            const nombre = String(
                obtenerValor(registro, "NombreEstudiante", "nombreEstudiante") || ""
            ).toLowerCase();

            const correo = String(
                obtenerValor(registro, "Correo", "correo") || ""
            ).toLowerCase();

            const nombreCurso = String(
                obtenerValor(registro, "NombreCurso", "nombreCurso") || ""
            ).toLowerCase();

            const cursoID = String(
                obtenerValor(registro, "CursoID", "cursoID") ?? ""
            );

            const estado = normalizarEstado(
                obtenerValor(registro, "EstadoInscripcion", "estadoInscripcion")
            );

            const coincideBusqueda =
                !termino ||
                nombre.includes(termino) ||
                correo.includes(termino) ||
                nombreCurso.includes(termino);

            const coincideCurso =
                cursoSeleccionado === "TODOS" ||
                cursoID === cursoSeleccionado;

            const coincideEstado =
                estadoSeleccionado === "TODOS" ||
                estado === estadoSeleccionado;

            return coincideBusqueda && coincideCurso && coincideEstado;
        });
    }, [
        seguimiento,
        busqueda,
        cursoSeleccionado,
        estadoSeleccionado
    ]);

    const estadisticas = [
        {
            titulo: "Estudiantes",
            valor: obtenerValor(resumen, "totalEstudiantes", "TotalEstudiantes") ?? 0,
            detalle: "Estudiantes registrados",
            icono: "♧",
            clase: "estudiantes"
        },
        {
            titulo: "Inscripciones",
            valor: obtenerValor(resumen, "totalInscripciones", "TotalInscripciones") ?? seguimiento.length,
            detalle: "Registros de cursos",
            icono: "▤",
            clase: "inscripciones"
        },
        {
            titulo: "Inscripciones activas",
            valor: obtenerValor(resumen, "inscripcionesActivas", "InscripcionesActivas") ?? 0,
            detalle: "Cursos en desarrollo",
            icono: "◉",
            clase: "activas"
        },
        {
            titulo: "Inscripciones finalizadas",
            valor: obtenerValor(resumen, "inscripcionesFinalizadas", "InscripcionesFinalizadas") ?? 0,
            detalle: "Cursos completados",
            icono: "✓",
            clase: "finalizadas"
        }
    ];

    const promedioAvance = Number(
        obtenerValor(resumen, "promedioAvance", "PromedioAvance") ?? 0
    );

    return (
        <div className="docente-seguimiento">

            {/* ENCABEZADO */}
            <div className="dseg-encabezado">
                <div>
                    <span className="dseg-etiqueta">
                        GESTIÓN ACADÉMICA
                    </span>

                    <h1>Seguimiento académico</h1>

                    <p>
                        Supervisa el progreso, rendimiento y avance de tus estudiantes
                        en los cursos que tienes asignados.
                    </p>
                </div>

                <button
                    className="dseg-btn-actualizar"
                    onClick={cargarSeguimiento}
                    disabled={cargando}
                >
                    <span>↻</span>
                    {cargando ? "Actualizando..." : "Actualizar datos"}
                </button>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="dseg-estadisticas">
                {estadisticas.map((item) => (
                    <div
                        className={`dseg-stat-card ${item.clase}`}
                        key={item.titulo}
                    >
                        <div className="dseg-stat-superior">
                            <span>{item.titulo}</span>
                            <div className="dseg-stat-icono">
                                {item.icono}
                            </div>
                        </div>

                        <strong className="dseg-stat-valor">
                            {item.valor}
                        </strong>

                        <small>{item.detalle}</small>
                    </div>
                ))}
            </div>

            {/* PROMEDIO GENERAL */}
            <div className="dseg-resumen-avance">
                <div className="dseg-resumen-info">
                    <div>
                        <span className="dseg-etiqueta">
                            RENDIMIENTO GENERAL
                        </span>
                        <h2>Avance académico promedio</h2>
                        <p>
                            Porcentaje promedio de progreso de las inscripciones
                            de tus estudiantes.
                        </p>
                    </div>

                    <strong>
                        {Number.isFinite(promedioAvance)
                            ? `${promedioAvance.toFixed(1)}%`
                            : "0.0%"}
                    </strong>
                </div>

                <div className="dseg-barra-general">
                    <div
                        style={{
                            width: `${calcularPorcentaje(promedioAvance)}%`
                        }}
                    />
                </div>
            </div>

            {/* FILTROS */}
            <div className="dseg-panel">
                <div className="dseg-panel-encabezado">
                    <div>
                        <h2>Progreso de estudiantes</h2>
                        <p>
                            Consulta el avance individual de cada inscripción.
                        </p>
                    </div>

                    <span className="dseg-total-resultados">
                        {registrosFiltrados.length} resultados
                    </span>
                </div>

                <div className="dseg-filtros">

                    <div className="dseg-buscador">
                        <span>⌕</span>
                        <input
                            type="text"
                            placeholder="Buscar estudiante, correo o curso..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    <select
                        value={cursoSeleccionado}
                        onChange={(e) => setCursoSeleccionado(e.target.value)}
                    >
                        <option value="TODOS">Todos los cursos</option>

                        {cursos.map((curso) => (
                            <option key={curso.id} value={curso.id}>
                                {curso.nombre}
                            </option>
                        ))}
                    </select>

                    <select
                        value={estadoSeleccionado}
                        onChange={(e) => setEstadoSeleccionado(e.target.value)}
                    >
                        <option value="TODOS">Todos los estados</option>
                        <option value="ACTIVA">Activas</option>
                        <option value="FINALIZADA">Finalizadas</option>
                    </select>

                </div>

                {/* CONTENIDO */}
                {cargando ? (
                    <div className="dseg-estado">
                        <div className="dseg-spinner" />
                        <strong>Cargando seguimiento académico...</strong>
                        <p>Estamos consultando el progreso de tus estudiantes.</p>
                    </div>
                ) : error ? (
                    <div className="dseg-estado dseg-error">
                        <span>!</span>
                        <strong>No se pudo cargar la información</strong>
                        <p>{error}</p>

                        <button onClick={cargarSeguimiento}>
                            Intentar nuevamente
                        </button>
                    </div>
                ) : registrosFiltrados.length === 0 ? (
                    <div className="dseg-estado">
                        <span className="dseg-vacio-icono">⌕</span>
                        <strong>No se encontraron estudiantes</strong>
                        <p>
                            No hay registros que coincidan con los filtros seleccionados.
                        </p>
                    </div>
                ) : (
                    <div className="dseg-tabla-contenedor">
                        <table className="dseg-tabla">
                            <thead>
                                <tr>
                                    <th>ESTUDIANTE</th>
                                    <th>CURSO</th>
                                    <th>PROGRESO</th>
                                    <th>EVALUACIONES</th>
                                    <th>ESTADO</th>
                                    <th>INSCRIPCIÓN</th>
                                </tr>
                            </thead>

                            <tbody>
                                {registrosFiltrados.map((registro, indice) => {
                                    const nombre = obtenerValor(
                                        registro,
                                        "NombreEstudiante",
                                        "nombreEstudiante"
                                    ) || "Estudiante";

                                    const correo = obtenerValor(
                                        registro,
                                        "Correo",
                                        "correo"
                                    ) || "Sin correo";

                                    const nombreCurso = obtenerValor(
                                        registro,
                                        "NombreCurso",
                                        "nombreCurso"
                                    ) || "Curso sin nombre";

                                    const porcentaje = calcularPorcentaje(
                                        obtenerValor(
                                            registro,
                                            "PorcentajeAvance",
                                            "porcentajeAvance"
                                        )
                                    );

                                    const totalEvaluaciones = Number(
                                        obtenerValor(
                                            registro,
                                            "TotalEvaluaciones",
                                            "totalEvaluaciones"
                                        ) ?? 0
                                    );

                                    const evaluacionesAprobadas = Number(
                                        obtenerValor(
                                            registro,
                                            "EvaluacionesAprobadas",
                                            "evaluacionesAprobadas"
                                        ) ?? 0
                                    );

                                    const estado = normalizarEstado(
                                        obtenerValor(
                                            registro,
                                            "EstadoInscripcion",
                                            "estadoInscripcion"
                                        )
                                    );

                                    const fecha = obtenerValor(
                                        registro,
                                        "FechaInscripcion",
                                        "fechaInscripcion"
                                    );

                                    return (
                                        <tr key={
                                            obtenerValor(
                                                registro,
                                                "InscripcionID",
                                                "inscripcionID"
                                            ) ?? indice
                                        }>
                                            <td>
                                                <div className="dseg-estudiante">
                                                    <div className="dseg-avatar">
                                                        {String(nombre).charAt(0).toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>{nombre}</strong>
                                                        <span>{correo}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="dseg-curso">
                                                    <strong>{nombreCurso}</strong>
                                                    <span>
                                                        {obtenerValor(
                                                            registro,
                                                            "CategoriaCurso",
                                                            "categoriaCurso"
                                                        ) || "General"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="dseg-progreso">
                                                    <div className="dseg-progreso-texto">
                                                        <strong>{porcentaje.toFixed(1)}%</strong>
                                                    </div>

                                                    <div className="dseg-barra">
                                                        <div
                                                            className={
                                                                porcentaje >= 100
                                                                    ? "completa"
                                                                    : ""
                                                            }
                                                            style={{
                                                                width: `${porcentaje}%`
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="dseg-evaluaciones">
                                                    <strong>
                                                        {evaluacionesAprobadas}/{totalEvaluaciones}
                                                    </strong>
                                                    <span>Aprobadas</span>
                                                </div>
                                            </td>

                                            <td>
                                                <span
                                                    className={`dseg-estado-inscripcion ${
                                                        estado === "FINALIZADA"
                                                            ? "finalizada"
                                                            : "activa"
                                                    }`}
                                                >
                                                    {estado === "FINALIZADA"
                                                        ? "Finalizada"
                                                        : estado === "ACTIVA"
                                                            ? "Activa"
                                                            : estado || "Sin estado"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="dseg-fecha">
                                                    {formatearFecha(fecha)}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="dseg-pie">
                <span>TECHNOVA LEARN</span>
                <p>
                    La información mostrada corresponde al progreso registrado
                    en tus cursos.
                </p>
            </div>

        </div>
    );
}
