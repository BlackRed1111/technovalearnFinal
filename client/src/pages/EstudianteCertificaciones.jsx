
import { useEffect, useState } from "react";

import {
    obtenerCertificadosEstudiante,
    descargarCertificadoEstudiante
} from "../services/certificadoService";

import "../styles/EstudianteCertificaciones.css";

export default function EstudianteCertificaciones() {
    const [certificados, setCertificados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [descargando, setDescargando] = useState(null);

    useEffect(() => {
        cargarCertificados();
    }, []);

    async function cargarCertificados() {
        try {
            setCargando(true);
            setError("");

            const respuesta = await obtenerCertificadosEstudiante();

            setCertificados(
                Array.isArray(respuesta) ? respuesta : []
            );
        } catch (err) {
            setError(
                err.message || "No se pudieron cargar tus certificados."
            );
        } finally {
            setCargando(false);
        }
    }

    function formatearFecha(fecha) {
        if (!fecha) return "Fecha no disponible";

        const valor = new Date(fecha);

        if (Number.isNaN(valor.getTime())) {
            return "Fecha no disponible";
        }

        return new Intl.DateTimeFormat("es-PE", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }).format(valor);
    }

    async function descargar(certificado) {
        try {
            setDescargando(certificado.CertificadoID);

            const archivo = await descargarCertificadoEstudiante(
                certificado.CertificadoID
            );

            const url = window.URL.createObjectURL(archivo);
            const enlace = document.createElement("a");

            enlace.href = url;
            enlace.download =
                `Certificado-TechNova-${certificado.CertificadoID}.pdf`;

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            alert(err.message || "No se pudo descargar el certificado.");
        } finally {
            setDescargando(null);
        }
    }

    function obtenerEnlaceVerificacion(codigo) {
        return `${window.location.origin}/verificar-certificado?codigo=${encodeURIComponent(codigo)}`;
    }

    async function copiarCodigo(codigo) {
        try {
            await navigator.clipboard.writeText(codigo);
            alert("Código de verificación copiado.");
        } catch {
            alert("No se pudo copiar el código.");
        }
    }

    if (cargando) {
        return (
            <main className="certificaciones-pagina">
                <div className="certificaciones-cargando">
                    <div className="certificaciones-spinner"></div>
                    <p>Consultando tus certificados...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="certificaciones-pagina">
                <div className="certificaciones-error">
                    <span>!</span>
                    <h2>No se pudieron cargar tus certificados</h2>
                    <p>{error}</p>
                    <button onClick={cargarCertificados}>
                        Intentar nuevamente
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="certificaciones-pagina">

            <header className="certificaciones-encabezado">
                <div>
                    <span className="certificaciones-etiqueta">
                        TUS LOGROS EN TECHNOVA
                    </span>

                    <h1>Mis certificaciones</h1>

                    <p>
                        Aquí encontrarás los certificados que obtienes
                        al completar satisfactoriamente tus cursos.
                    </p>
                </div>

                <div className="certificaciones-icono-principal">
                    ✧
                </div>
            </header>

            <section className="certificaciones-resumen">
                <article className="certificaciones-resumen-card">
                    <span className="certificaciones-resumen-icono">✧</span>

                    <div>
                        <strong>{certificados.length}</strong>
                        <span>Certificados obtenidos</span>
                    </div>
                </article>

                <article className="certificaciones-resumen-card">
                    <span className="certificaciones-resumen-icono">✓</span>

                    <div>
                        <strong>100%</strong>
                        <span>Finalización requerida</span>
                    </div>
                </article>
            </section>

            <section className="certificaciones-listado">
                <div className="certificaciones-listado-encabezado">
                    <div>
                        <span className="certificaciones-etiqueta">
                            RECONOCIMIENTOS
                        </span>

                        <h2>Mis certificados</h2>

                        <p>
                            Tus logros académicos emitidos automáticamente.
                        </p>
                    </div>
                </div>

                {certificados.length === 0 ? (
                    <div className="certificaciones-vacio">
                        <div className="certificaciones-vacio-icono">
                            ◈
                        </div>

                        <h3>Aún no tienes certificados</h3>

                        <p>
                            Cuando completes el 100% de las actividades
                            y apruebes todas las evaluaciones obligatorias
                            de un curso, tu certificado se generará
                            automáticamente.
                        </p>

                        <span>
                            Continúa aprendiendo para conseguir tu primer logro.
                        </span>
                    </div>
                ) : (
                    <div className="certificaciones-grid">
                        {certificados.map((certificado) => (
                            <article
                                className="certificado-card"
                                key={certificado.CertificadoID}
                            >
                                <div className="certificado-card-superior">
                                    <div className="certificado-emblema">
                                        <span>✧</span>
                                    </div>

                                    <span className="certificado-estado">
                                        <span></span>
                                        EMITIDO
                                    </span>
                                </div>

                                <div className="certificado-card-contenido">
                                    <span className="certificaciones-etiqueta">
                                        TECHNOVA LEARN
                                    </span>

                                    <h3>{certificado.NombreCurso}</h3>

                                    <p>
                                        Certificado de finalización del curso.
                                    </p>

                                    <div className="certificado-fecha">
                                        <span>FECHA DE EMISIÓN</span>
                                        <strong>
                                            {formatearFecha(
                                                certificado.FechaEmision
                                            )}
                                        </strong>
                                    </div>

                                    <div className="certificado-codigo">
                                        <span>CÓDIGO DE VERIFICACIÓN</span>

                                        <div>
                                            <small>
                                                {certificado.CodigoVerificacion}
                                            </small>

                                            <button
                                                type="button"
                                                title="Copiar código"
                                                onClick={() =>
                                                    copiarCodigo(
                                                        certificado.CodigoVerificacion
                                                    )
                                                }
                                            >
                                                Copiar
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="certificado-card-acciones">
                                    <button
                                        type="button"
                                        className="certificado-descargar"
                                        disabled={
                                            descargando ===
                                            certificado.CertificadoID
                                        }
                                        onClick={() => descargar(certificado)}
                                    >
                                        {descargando === certificado.CertificadoID
                                            ? "Preparando PDF..."
                                            : "↓ Descargar certificado"}
                                    </button>

                                    <a
                                        href={obtenerEnlaceVerificacion(
                                            certificado.CodigoVerificacion
                                        )}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="certificado-verificar"
                                    >
                                        Verificar autenticidad
                                    </a>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}
