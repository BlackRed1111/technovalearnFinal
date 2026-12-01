
import { API_URL } from "./api";

// =====================================================
// OBTENER IDENTIFICADOR DEL ESTUDIANTE
// =====================================================

function obtenerUsuarioID() {
    const usuarioGuardado = localStorage.getItem("technova_usuario");

    if (!usuarioGuardado) {
        throw new Error("No se encontró una sesión de usuario.");
    }

    let usuario;

    try {
        usuario = JSON.parse(usuarioGuardado);
    } catch {
        throw new Error("Los datos del usuario no son válidos.");
    }

    const usuarioID = usuario.UsuarioID ?? usuario.usuarioID;

    if (!usuarioID) {
        throw new Error("No se encontró el identificador del estudiante.");
    }

    return usuarioID;
}

// =====================================================
// PROCESAR RESPUESTAS JSON
// =====================================================

async function procesarRespuesta(response) {
    const texto = await response.text();

    let resultado = {};

    if (texto) {
        try {
            resultado = JSON.parse(texto);
        } catch {
            throw new Error("El servidor devolvió una respuesta inválida.");
        }
    }

    if (!response.ok) {
        throw new Error(
            resultado.mensaje ||
            resultado.message ||
            `Error HTTP: ${response.status}`
        );
    }

    return resultado;
}

// =====================================================
// LISTAR CERTIFICADOS DEL ESTUDIANTE
// =====================================================

export async function obtenerCertificadosEstudiante() {
    const usuarioID = obtenerUsuarioID();

    const response = await fetch(
        `${API_URL}/certificados/estudiante/${usuarioID}`,
        { method: "GET" }
    );

    return procesarRespuesta(response);
}

// =====================================================
// DESCARGAR CERTIFICADO PDF
// =====================================================

export async function descargarCertificadoEstudiante(certificadoID) {
    const usuarioID = obtenerUsuarioID();

    if (!certificadoID) {
        throw new Error("No se identificó el certificado.");
    }

    const response = await fetch(
        `${API_URL}/certificados/${certificadoID}/descargar/${usuarioID}`,
        { method: "GET" }
    );

    if (!response.ok) {
        let mensaje = "No se pudo descargar el certificado.";

        try {
            const resultado = await response.json();
            mensaje = resultado.mensaje || resultado.message || mensaje;
        } catch {
            mensaje = `Error HTTP: ${response.status}`;
        }

        throw new Error(mensaje);
    }

    return response.blob();
}

// =====================================================
// VERIFICAR CERTIFICADO PÚBLICAMENTE
// =====================================================

export async function verificarCertificado(codigo) {
    if (!codigo) {
        throw new Error("No se proporcionó un código de verificación.");
    }

    const response = await fetch(
        `${API_URL}/certificados/verificar/${encodeURIComponent(codigo)}`,
        { method: "GET" }
    );

    return procesarRespuesta(response);
}
