
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { verificarCertificado } from "../services/certificadoService";

import "../styles/VerificarCertificado.css";

export default function VerificarCertificado() {
    const [searchParams, setSearchParams] = useSearchParams();

    const codigoInicial = searchParams.get("codigo") || "";

    const [codigo, setCodigo] = useState(codigoInicial);
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(Boolean(codigoInicial));
    const [error, setError] = useState("");
    const [consultado, setConsultado] = useState(Boolean(codigoInicial));

    useEffect(() => {
        const codigoURL = searchParams.get("codigo") || "";

        setCodigo(codigoURL);

        if (codigoURL) {
            consultarCertificado(codigoURL);
        } else {
            setDatos(null);
            setError("");
            setCargando(false);
            setConsultado(false);
        }
    }, [searchParams]);

    async function consultarCertificado(valor) {
        const codigoLimpio = String(valor || "").trim();

        if (!codigoLimpio) {
            setDatos(null);
            setError("Ingresa un código de verificación para continuar.");
            setCargando(false);
            setConsultado(true);
            return;
        }

        try {
            setCargando(true);
            setError("");
            setDatos(null);
            setConsultado(true);

            const respuesta = await verificarCertificado(codigoLimpio);

            setDatos(respuesta);
        } catch (err) {
            setError(
                err.message || "No se pudo verificar el certificado."
            );
        } finally {
            setCargando(false);
        }
    }

    function verificarManual(e) {
        e.preventDefault();

        const codigoLimpio = codigo.trim();

        if (!codigoLimpio) {
            setError("Ingresa el código de verificación.");
            setDatos(null);
            setConsultado(true);
            return;
        }

        setSearchParams({ codigo: codigoLimpio });
    }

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

    function limpiarBusqueda() {
        setCodigo("");
        setDatos(null);
        setError("");
        setCargando(false);
        setConsultado(false);
        setSearchParams({});
    }

    return (
        <main className="verificacion-pagina">
            <div className="verificacion-fondo-brillo"></div>

            <div className="verificacion-contenedor">

                <header className="verificacion-encabezado">
                    <a href="/" className="verificacion-marca">
                        <div className="verificacion-logo">
                            <span>✧</span>
                        </div>

                        <div>
                            <strong>TECHNOVA</strong>
                            <span>LEARN</span>
                        </div>
                    </a>

                    <span className="verificacion-oficial">
                        <span></span>
                        PLATAFORMA OFICIAL
                    </span>

                    <div className="verificacion-presentacion">
                        <span className="verificacion-etiqueta">
                            AUTENTICIDAD ACADÉMICA
                        </span>

                        <h1>
                            Verificación de <span>certificados</span>
                        </h1>

                        <p>
                            Comprueba la autenticidad de los certificados
                            emitidos por TechNova Learn mediante su código
                            único de verificación.
                        </p>
                    </div>
                </header>

                <section className="verificacion-buscador">
                    <div className="verificacion-buscador-icono">
                        <span>⌕</span>
                    </div>

                    <div className="verificacion-buscador-texto">
                        <h2>Consultar certificado</h2>
                        <p>
                            Introduce el código que aparece en el certificado
                            que deseas validar.
                        </p>
                    </div>

                    <form
                        className="verificacion-formulario"
                        onSubmit={verificarManual}
                    >
                        <label htmlFor="codigo-certificado">
                            CÓDIGO DE VERIFICACIÓN
                        </label>

                        <div className="verificacion-input-grupo">
                            <span>✧</span>

                            <input
                                id="codigo-certificado"
                                type="text"
                                value={codigo}
                                onChange={(e) => setCodigo(e.target.value)}
                                placeholder="Ej. 8f5a2c10-..."
                                autoComplete="off"
                            />

                            {codigo && (
                                <button
                                    type="button"
                                    className="verificacion-limpiar-input"
                                    onClick={() => setCodigo("")}
                                    title="Limpiar código"
                                >
                                    ×
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="verificacion-boton"
                            disabled={cargando}
                        >
                            {cargando ? (
                                <>
                                    <span className="verificacion-boton-spinner"></span>
                                    Consultando...
                                </>
                            ) : (
                                <>
                                    <span>⌕</span>
                                    Verificar certificado
                                </>
                            )}
                        </button>
                    </form>

                    <div className="verificacion-seguridad">
                        <span>♧</span>
                        Consulta segura de registros académicos oficiales.
                    </div>
                </section>

                {cargando ? (
                    <section className="verificacion-estado">
                        <div className="verificacion-spinner"></div>
                        <h2>Verificando certificado</h2>
                        <p>
                            Estamos consultando los registros de TechNova Learn.
                        </p>
                    </section>
                ) : consultado && error ? (
                    <section className="verificacion-resultado invalido">
                        <div className="verificacion-resultado-cabecera">
                            <div className="verificacion-resultado-icono">!</div>

                            <div>
                                <span className="verificacion-etiqueta-resultado">
                                    CONSULTA NO COMPLETADA
                                </span>
                                <h2>No se pudo verificar</h2>
                            </div>
                        </div>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="verificacion-volver"
                            onClick={limpiarBusqueda}
                        >
                            Realizar otra consulta
                        </button>
                    </section>
                ) : consultado && datos?.valido ? (
                    <section className="verificacion-resultado valido">
                        <div className="verificacion-resultado-cabecera">
                            <div className="verificacion-resultado-icono">✓</div>

                            <div>
                                <span className="verificacion-etiqueta-resultado">
                                    <span></span>
                                    AUTENTICIDAD CONFIRMADA
                                </span>

                                <h2>Certificado válido</h2>

                                <p>
                                    {datos.mensaje ||
                                        "Este certificado se encuentra registrado en TechNova Learn."}
                                </p>
                            </div>
                        </div>

                        <div className="verificacion-datos-encabezado">
                            <div>
                                <span>REGISTRO ACADÉMICO</span>
                                <h3>Información del certificado</h3>
                            </div>

                            <span className="verificacion-sello">
                                ✓ AUTÉNTICO
                            </span>
                        </div>

                        <div className="verificacion-datos">
                            <div className="verificacion-dato">
                                <span>ESTUDIANTE</span>
                                <strong>{datos.nombreEstudiante || "No disponible"}</strong>
                            </div>

                            <div className="verificacion-dato">
                                <span>CURSO COMPLETADO</span>
                                <strong>{datos.nombreCurso || "No disponible"}</strong>
                            </div>

                            <div className="verificacion-dato">
                                <span>FECHA DE FINALIZACIÓN</span>
                                <strong>
                                    {formatearFecha(datos.fechaFinalizacion)}
                                </strong>
                            </div>

                            <div className="verificacion-dato">
                                <span>FECHA DE EMISIÓN</span>
                                <strong>
                                    {formatearFecha(datos.fechaEmision)}
                                </strong>
                            </div>

                            <div className="verificacion-codigo">
                                <span>CÓDIGO DE VERIFICACIÓN</span>
                                <strong>{datos.codigoVerificacion || codigo}</strong>
                            </div>
                        </div>

                        <div className="verificacion-pie">
                            <span>✓</span>
                            Este registro ha sido validado por TechNova Learn.
                        </div>

                        <button
                            type="button"
                            className="verificacion-volver"
                            onClick={limpiarBusqueda}
                        >
                            Verificar otro certificado
                        </button>
                    </section>
                ) : consultado ? (
                    <section className="verificacion-resultado invalido">
                        <div className="verificacion-resultado-cabecera">
                            <div className="verificacion-resultado-icono">!</div>

                            <div>
                                <span className="verificacion-etiqueta-resultado">
                                    AUTENTICIDAD NO CONFIRMADA
                                </span>

                                <h2>Certificado no válido</h2>
                            </div>
                        </div>

                        <p>
                            {datos?.mensaje ||
                                "No se encontró un certificado válido asociado al código ingresado. Comprueba que lo hayas escrito correctamente."}
                        </p>

                        <button
                            type="button"
                            className="verificacion-volver"
                            onClick={limpiarBusqueda}
                        >
                            Intentar con otro código
                        </button>
                    </section>
                ) : (
                    <section className="verificacion-instrucciones">
                        <div className="verificacion-instruccion-icono">
                            <span>♧</span>
                        </div>

                        <h2>¿Cómo verificar un certificado?</h2>

                        <p>
                            Localiza el código único de verificación que aparece
                            en el certificado PDF y escríbelo en el campo
                            superior.
                        </p>

                        <div className="verificacion-pasos">
                            <div>
                                <span>01</span>
                                <strong>Localiza el código</strong>
                                <small>Encuéntralo en tu certificado.</small>
                            </div>

                            <div>
                                <span>02</span>
                                <strong>Ingresa el código</strong>
                                <small>Escríbelo en el buscador.</small>
                            </div>

                            <div>
                                <span>03</span>
                                <strong>Comprueba el resultado</strong>
                                <small>Consulta la autenticidad.</small>
                            </div>
                        </div>
                    </section>
                )}

                <footer className="verificacion-footer">
                    <div className="verificacion-footer-logo">
                        <span>✧</span>
                        TECHNOVA LEARN
                    </div>

                    <p>
                        Plataforma de formación y certificación académica.
                    </p>

                    <span>
                        © {new Date().getFullYear()} TechNova Learn. Todos los derechos reservados.
                    </span>
                </footer>
            </div>
        </main>
    );
}
