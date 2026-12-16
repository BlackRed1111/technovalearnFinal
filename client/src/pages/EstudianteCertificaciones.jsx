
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
                    <p>Preparando tu colección de certificados...</p>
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
                        <span>↻</span>
                        Intentar nuevamente
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="certificaciones-pagina">
            <header className="certificaciones-encabezado">
                <div className="certificaciones-encabezado-texto">
                    <span className="certificaciones-etiqueta">
                        <span className="certificaciones-etiqueta-punto"></span>
                        TU TRAYECTORIA DE APRENDIZAJE
                    </span>

                    <h1>
                        Mis <span>certificaciones</span>
                    </h1>

                    <p>
                        Cada certificado representa un objetivo alcanzado,
                        conocimientos adquiridos y tu compromiso con el
                        aprendizaje.
                    </p>
                </div>

                <div className="certificaciones-icono-principal">
                    <div className="certificaciones-icono-anillo">
                        <span>✧</span>
                    </div>
                    <div className="certificaciones-icono-brillo"></div>
                </div>
            </header>

            <section className="certificaciones-resumen">
                <article className="certificaciones-resumen-card">
                    <div className="certificaciones-resumen-icono">
                        <span>♜</span>
                    </div>

                    <div>
                        <strong>{certificados.length}</strong>
                        <span>Certificados obtenidos</span>
                    </div>

                    <div className="certificaciones-resumen-decoracion">
                        01
                    </div>
                </article>

                <article className="certificaciones-resumen-card">
                    <div className="certificaciones-resumen-icono">
                        <span>✓</span>
                    </div>

                    <div>
                        <strong>100%</strong>
                        <span>Requisito de finalización</span>
                    </div>

                    <div className="certificaciones-resumen-decoracion">
                        02
                    </div>
                </article>
            </section>

            <section className="certificaciones-listado">
                <div className="certificaciones-listado-encabezado">
                    <div>
                        <span className="certificaciones-etiqueta">
                            <span className="certificaciones-etiqueta-punto"></span>
                            RECONOCIMIENTOS ACADÉMICOS
                        </span>

                        <h2>Tu colección de logros</h2>

                        <p>
                            Certificados oficiales emitidos por TechNova Learn.
                        </p>
                    </div>

                    <div className="certificaciones-total">
                        <span>{certificados.length}</span>
                        <small>
                            {certificados.length === 1
                                ? "CERTIFICADO"
                                : "CERTIFICADOS"}
                        </small>
                    </div>
                </div>

                {certificados.length === 0 ? (
                    <div className="certificaciones-vacio">
                        <div className="certificaciones-vacio-ilustracion">
                            <div className="certificaciones-vacio-circulo">
                                <span>♜</span>
                            </div>
                            <span className="certificaciones-vacio-destello">
                                ✦
                            </span>
                        </div>

                        <span className="certificaciones-vacio-etiqueta">
                            TU PRÓXIMO LOGRO TE ESPERA
                        </span>

                        <h3>Aún no tienes certificados</h3>

                        <p>
                            Cuando completes el 100% de las actividades y
                            apruebes todas las evaluaciones obligatorias de
                            un curso, recibirás automáticamente tu certificado.
                        </p>

                        <div className="certificaciones-vacio-pie">
                            <span>✧</span>
                            Continúa aprendiendo y consigue tu primer reconocimiento.
                        </div>
                    </div>
                ) : (
                    <div className="certificaciones-grid">
                        {certificados.map((certificado, indice) => (
                            <article
                                className="certificado-card"
                                key={certificado.CertificadoID}
                            >
                                <div className="certificado-card-superior">
                                    <div className="certificado-card-numero">
                                        CERTIFICADO
                                        <strong>
                                            {String(indice + 1).padStart(2, "0")}
                                        </strong>
                                    </div>

                                    <span className="certificado-estado">
                                        <span></span>
                                        EMITIDO
                                    </span>
                                </div>

                                <div className="certificado-vista">
                                    <div className="certificado-vista-marco">
                                        <div className="certificado-vista-esquina certificado-vista-esquina-1"></div>
                                        <div className="certificado-vista-esquina certificado-vista-esquina-2"></div>
                                        <div className="certificado-vista-esquina certificado-vista-esquina-3"></div>
                                        <div className="certificado-vista-esquina certificado-vista-esquina-4"></div>

                                        <div className="certificado-vista-logo">
                                            <span>✧</span>
                                            <strong>TECHNOVA</strong>
                                            <small>LEARN</small>
                                        </div>

                                        <div className="certificado-vista-linea"></div>

                                        <span className="certificado-vista-titulo">
                                            CERTIFICADO DE
                                        </span>

                                        <h3>FINALIZACIÓN</h3>

                                        <p>{certificado.NombreCurso}</p>

                                        <div className="certificado-vista-sello">
                                            <span>✧</span>
                                            <small>VALIDADO</small>
                                        </div>

                                        <div className="certificado-vista-pie">
                                            RECONOCIMIENTO ACADÉMICO
                                        </div>
                                    </div>
                                </div>

                                <div className="certificado-card-contenido">
                                    <span className="certificaciones-etiqueta">
                                        TU RECONOCIMIENTO
                                    </span>

                                    <h3>{certificado.NombreCurso}</h3>

                                    <p>
                                        Certificado de finalización del curso
                                        emitido por TechNova Learn.
                                    </p>

                                    <div className="certificado-fecha">
                                        <div className="certificado-dato-icono">
                                            ◷
                                        </div>

                                        <div>
                                            <span>FECHA DE EMISIÓN</span>
                                            <strong>
                                                {formatearFecha(
                                                    certificado.FechaEmision
                                                )}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="certificado-codigo">
                                        <div className="certificado-codigo-encabezado">
                                            <span>CÓDIGO DE AUTENTICIDAD</span>
                                            <span className="certificado-codigo-seguro">
                                                <span></span>
                                                REGISTRADO
                                            </span>
                                        </div>

                                        <div className="certificado-codigo-valor">
                                            <small>
                                                {certificado.CodigoVerificacion || "No disponible"}
                                            </small>

                                            <button
                                                type="button"
                                                title="Copiar código"
                                                disabled={!certificado.CodigoVerificacion}
                                                onClick={() =>
                                                    copiarCodigo(
                                                        certificado.CodigoVerificacion
                                                    )
                                                }
                                            >
                                                <span>▢</span>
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
                                            descargando === certificado.CertificadoID
                                        }
                                        onClick={() => descargar(certificado)}
                                    >
                                        {descargando === certificado.CertificadoID ? (
                                            <>
                                                <span className="certificado-boton-spinner"></span>
                                                Preparando PDF...
                                            </>
                                        ) : (
                                            <>
                                                <span>↓</span>
                                                Descargar certificado PDF
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href={obtenerEnlaceVerificacion(
                                            certificado.CodigoVerificacion
                                        )}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="certificado-verificar"
                                        onClick={(e) => {
                                            if (!certificado.CodigoVerificacion) {
                                                e.preventDefault();
                                            }
                                        }}
                                    >
                                        <span>✓</span>
                                        Verificar autenticidad
                                        <span className="certificado-verificar-flecha">
                                            ↗
                                        </span>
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
