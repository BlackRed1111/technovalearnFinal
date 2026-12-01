
import { API_URL } from "./api";

function obtenerUsuarioID() {
    const usuarioGuardado = localStorage.getItem("technova_usuario");

    if (!usuarioGuardado) {
        throw new Error("No se encontró la sesión del estudiante.");
    }

    const usuario = JSON.parse(usuarioGuardado);
    const usuarioID = usuario.UsuarioID ?? usuario.usuarioID;

    if (!usuarioID) {
        throw new Error("No se pudo identificar al estudiante.");
    }

    return usuarioID;
}

export async function obtenerPuntosEstudiante() {
    const usuarioID = obtenerUsuarioID();

    const response = await fetch(
        `${API_URL}/estudiante/puntos/${usuarioID}`
    );

    const resultado = await response.json();

    if (!response.ok) {
        throw new Error(
            resultado.mensaje || "No se pudieron cargar los puntos."
        );
    }

    return resultado;
}
