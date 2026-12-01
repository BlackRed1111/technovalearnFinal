
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { verificarCertificado } from "../services/certificadoService";

import "../styles/VerificarCertificado.css";

export default function VerificarCertificado() {
    const [searchParams] = useSearchParams();

    const codigo = searchParams.get("codigo");

    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function consultar() {
            try {
                setCargando(true);
                setError("");

                if (!codigo) {
                    throw new Error(
                        "No se proporcionó un código de verificación."
                    );
                }

                const respuesta = await verificarCertificado(codigo);

                if (activo) {
                    setDatos(respuesta);
                }
            } catch (err) {
                if (activo) {
                    setError(
                        err.message || "No se pudo verificar el certificado."
                    );
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        consultar();

        return () => {
            activo = false;
        };
    }, [codigo]);

    function formatearFecha(fecha) {
        if (!fecha) return "No disponible";

        const valor = new Date(fecha);

        if (Number.isNaN(valor.getTime())) {
            return "No disponible";
        }

        return new Intl.DateTimeFormat("es-PE", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }).format(valor);
    }

    return (
        <main className="verificacion-pagina">
            <div className="verificacion-contenedor">

                <header className="verificacion-encabezado">
                    <div className="verificacion-logo">✧</div>
                    <span>TECHNOVA LEARN</span>
                    <h1>Verificación de certificados</h1>
                    <p>
                        Plataforma oficial de validación de certificados
                        académicos.
                    </p>
                </header>

                {cargando ? (
                    <section className="verificacion-estado">
                        <div className="verificacion-spinner"></div>
                        <h2>Verificando certificado...</h2>
                        <p>Estamos consultando nuestros registros.</p>
                    </section>
                ) : error ? (
                    <section className="verificacion-resultado invalido">
                        <div className="verificacion-resultado-icono">!</div>
                        <h2>No se pudo verificar</h2>
                        <p>{error}</p>
                    </section>
                ) : datos?.valido ? (
                    <section className="verificacion-resultado valido">
                        <div className="verificacion-resultado-icono">✓</div>

                        <span className="verificacion-etiqueta">
                            CERTIFICADO AUTÉNTICO
                        </span>

                        <h2>Certificado válido</h2>

                        <p>{datos.mensaje}</p>

                        <div className="verificacion-datos">
                            <div>
                                <span>ESTUDIANTE</span>
                                <strong>{datos.nombreEstudiante}</strong>
                            </div>

                            <div>
                                <span>CURSO COMPLETADO</span>
                                <strong>{datos.nombreCurso}</strong>
                            </div>

                            <div>
                                <span>FECHA DE FINALIZACIÓN</span>
                                <strong>
                                    {formatearFecha(datos.fechaFinalizacion)}
                                </strong>
                            </div>

                            <div>
                                <span>FECHA DE EMISIÓN</span>
                                <strong>
                                    {formatearFecha(datos.fechaEmision)}
                                </strong>
                            </div>

                            <div className="verificacion-codigo">
                                <span>CÓDIGO DE VERIFICACIÓN</span>
                                <strong>{datos.codigoVerificacion}</strong>
                            </div>
                        </div>

                        <div className="verificacion-pie">
                            <span>✓</span>
                            Validado por TechNova Learn
                        </div>
                    </section>
                ) : (
                    <section className="verificacion-resultado invalido">
                        <div className="verificacion-resultado-icono">!</div>
                        <h2>Certificado no válido</h2>
                        <p>
                            {datos?.mensaje ||
                                "No se encontró un certificado válido con ese código."}
                        </p>
                    </section>
                )}

                <footer className="verificacion-footer">
                    © {new Date().getFullYear()} TechNova Learn
                </footer>
            </div>
        </main>
    );
}
