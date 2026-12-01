
import { useEffect, useState } from "react";
import { obtenerPuntosEstudiante } from "../services/puntosService";
import "../styles/EstudiantePuntos.css";

export default function EstudiantePuntos() {
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        cargarPuntos();
    }, []);

    async function cargarPuntos() {
        try {
            setCargando(true);
            setError("");

            const respuesta = await obtenerPuntosEstudiante();
            setDatos(respuesta);

        } catch (err) {
            setError(err.message || "Ocurrió un error al cargar los puntos.");
        } finally {
            setCargando(false);
        }
    }

    if (cargando) {
        return (
            <main className="puntos-pagina">
                <div className="puntos-cargando">
                    <div className="puntos-spinner"></div>
                    <p>Calculando tus puntos de aprendizaje...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="puntos-pagina">
                <div className="puntos-error">
                    <span>!</span>
                    <h2>No se pudieron cargar tus puntos</h2>
                    <p>{error}</p>
                    <button onClick={cargarPuntos}>Intentar nuevamente</button>
                </div>
            </main>
        );
    }

    const resumen = datos?.resumen ?? {};
    const ranking = datos?.ranking ?? [];
    const miPosicion = datos?.miPosicion ?? {};

    const puntos = Number(resumen.puntosGanados ?? 0);
    const puntosParaSiguiente = Number(
        resumen.puntosParaSiguienteNivel ?? 0
    );

    const umbrales = {
        Novato: 200,
        Explorador: 500,
        Avanzado: 1000,
        Experto: 2000,
        Maestro: 2000
    };

    const umbralActual = umbrales[resumen.nivel] ?? 200;
    const puntosNivelAnterior = {
        Novato: 0,
        Explorador: 200,
        Avanzado: 500,
        Experto: 1000,
        Maestro: 2000
    }[resumen.nivel] ?? 0;

    const progresoNivel = resumen.nivel === "Maestro"
        ? 100
        : Math.min(
            100,
            Math.max(
                0,
                ((puntos - puntosNivelAnterior) /
                    (umbralActual - puntosNivelAnterior)) * 100
            )
        );

    function formatoNumero(valor) {
        return new Intl.NumberFormat("es-PE").format(
            Number(valor ?? 0)
        );
    }

    function iniciales(nombre) {
        return String(nombre ?? "Estudiante")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(parte => parte.charAt(0).toUpperCase())
            .join("");
    }

    return (
        <main className="puntos-pagina">
            <header className="puntos-encabezado">
                <div>
                    <span className="puntos-etiqueta">
                        TU PROGRESO EN TECHNOVA
                    </span>
                    <h1>Puntos de aprendizaje</h1>
                    <p>
                        Aprende, supera evaluaciones y acumula puntos
                        por tus resultados.
                    </p>
                </div>

                <div className="puntos-icono-principal">✧</div>
            </header>

            <section className="puntos-resumen">
                <article className="puntos-card puntos-card-destacado">
                    <div className="puntos-card-superior">
                        <span>✧</span>
                        <span>PUNTOS GANADOS</span>
                    </div>
                    <strong>{formatoNumero(resumen.puntosGanados)}</strong>
                    <p>Acumulados por tus evaluaciones</p>
                </article>

                <article className="puntos-card">
                    <div className="puntos-card-superior">
                        <span>◈</span>
                        <span>PUNTOS DISPONIBLES</span>
                    </div>
                    <strong>{formatoNumero(resumen.puntosDisponibles)}</strong>
                    <p>Disponibles para futuras recompensas</p>
                </article>

                <article className="puntos-card">
                    <div className="puntos-card-superior">
                        <span>✓</span>
                        <span>EVALUACIONES</span>
                    </div>
                    <strong>
                        {formatoNumero(resumen.evaluacionesCompletadas)}
                    </strong>
                    <p>Evaluaciones que generan puntos</p>
                </article>

                <article className="puntos-card">
                    <div className="puntos-card-superior">
                        <span>♜</span>
                        <span>POSICIÓN</span>
                    </div>
                    <strong>#{formatoNumero(resumen.posicion)}</strong>
                    <p>
                        De {formatoNumero(resumen.totalEstudiantes)} estudiantes
                    </p>
                </article>
            </section>

            <section className="puntos-contenido">
                <article className="puntos-panel puntos-nivel">
                    <div className="puntos-panel-titulo">
                        <div>
                            <span className="puntos-etiqueta">TU CATEGORÍA</span>
                            <h2>Nivel {resumen.nivel}</h2>
                        </div>
                        <div className="puntos-nivel-icono">♛</div>
                    </div>

                    <div className="puntos-barra-fondo">
                        <div
                            className="puntos-barra-progreso"
                            style={{ width: `${progresoNivel}%` }}
                        />
                    </div>

                    {resumen.nivel === "Maestro" ? (
                        <p className="puntos-mensaje-nivel">
                            ¡Has alcanzado el nivel máximo disponible!
                        </p>
                    ) : (
                        <p className="puntos-mensaje-nivel">
                            Te faltan{" "}
                            <strong>
                                {formatoNumero(puntosParaSiguiente)}
                            </strong>{" "}
                            puntos para llegar a {resumen.siguienteNivel}.
                        </p>
                    )}

                    <div className="puntos-nivel-detalle">
                        <span>{formatoNumero(puntos)} puntos acumulados</span>
                        <span>{Math.round(progresoNivel)}%</span>
                    </div>
                </article>

                <article className="puntos-panel puntos-reglas">
                    <span className="puntos-etiqueta">¿CÓMO GANAR?</span>
                    <h2>Consigue más puntos</h2>

                    <div className="puntos-regla">
                        <span className="puntos-regla-icono">01</span>
                        <div>
                            <strong>Completa tus evaluaciones</strong>
                            <p>
                                Cada evaluación puede otorgarte hasta
                                100 puntos.
                            </p>
                        </div>
                    </div>

                    <div className="puntos-regla">
                        <span className="puntos-regla-icono">02</span>
                        <div>
                            <strong>Consigue una buena calificación</strong>
                            <p>
                                Cuanto mejor sea tu resultado, más puntos
                                recibirás.
                            </p>
                        </div>
                    </div>

                    <div className="puntos-regla">
                        <span className="puntos-regla-icono">03</span>
                        <div>
                            <strong>Continúa aprendiendo</strong>
                            <p>
                                Los puntos de distintas evaluaciones
                                se van acumulando.
                            </p>
                        </div>
                    </div>
                </article>
            </section>

            <section className="puntos-panel puntos-ranking">
                <div className="puntos-ranking-encabezado">
                    <div>
                        <span className="puntos-etiqueta">COMPETENCIA</span>
                        <h2>Ranking de estudiantes</h2>
                        <p>
                            Los estudiantes con más puntos ocupan las
                            primeras posiciones.
                        </p>
                    </div>
                    <div className="puntos-ranking-icono">♜</div>
                </div>

                {ranking.length === 0 ? (
                    <div className="puntos-vacio">
                        Todavía no hay estudiantes en el ranking.
                    </div>
                ) : (
                    <div className="puntos-tabla-contenedor">
                        <table className="puntos-tabla">
                            <thead>
                                <tr>
                                    <th>POSICIÓN</th>
                                    <th>ESTUDIANTE</th>
                                    <th>EVALUACIONES</th>
                                    <th>PUNTOS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ranking.map((estudiante) => {
                                    const esActual =
                                        Number(estudiante.UsuarioID) ===
                                        Number(miPosicion.UsuarioID);

                                    return (
                                        <tr
                                            key={estudiante.UsuarioID}
                                            className={
                                                esActual
                                                    ? "puntos-fila-actual"
                                                    : ""
                                            }
                                        >
                                            <td>
                                                <span className="puntos-posicion">
                                                    #{estudiante.Posicion}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="puntos-estudiante">
                                                    <span className="puntos-avatar">
                                                        {iniciales(estudiante.Nombre)}
                                                    </span>
                                                    <strong>
                                                        {estudiante.Nombre}
                                                        {esActual && (
                                                            <small> (Tú)</small>
                                                        )}
                                                    </strong>
                                                </div>
                                            </td>
                                            <td>
                                                {formatoNumero(
                                                    estudiante.EvaluacionesCompletadas
                                                )}
                                            </td>
                                            <td>
                                                <strong className="puntos-total-fila">
                                                    {formatoNumero(
                                                        estudiante.PuntosGanados
                                                    )}{" "}
                                                    pts
                                                </strong>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {!ranking.some(
                    estudiante =>
                        Number(estudiante.UsuarioID) ===
                        Number(miPosicion.UsuarioID)
                ) && (
                    <div className="puntos-mi-posicion">
                        Tu posición: <strong>#{resumen.posicion}</strong>
                        {" · "}
                        {formatoNumero(resumen.puntosGanados)} puntos
                    </div>
                )}
            </section>
        </main>
    );
}
