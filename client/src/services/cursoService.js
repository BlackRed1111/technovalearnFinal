
const API_URL = "https://technova2.onrender.com/api";

// PROCESAR RESPUESTAS
async function procesarRespuesta(response) {
    const texto = await response.text();

    let resultado = {};

    if (texto) {
        try {
            resultado = JSON.parse(texto);
        } catch {
            throw new Error(
                `El servidor devolvió una respuesta inválida. Código HTTP: ${response.status}.`
            );
        }
    }

    if (!response.ok) {
        throw new Error(
            resultado.message ||
            `Error en la solicitud. Código HTTP: ${response.status}`
        );
    }

    return resultado;
}

// CREAR CURSO
export async function crearCurso(docenteId, datos) {
    const response = await fetch(
        `${API_URL}/cursos/docente/${docenteId}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        }
    );

    return procesarRespuesta(response);
}

// LISTAR CURSOS DEL DOCENTE
export async function obtenerCursosDocente(docenteId) {
    const response = await fetch(
        `${API_URL}/cursos/docente/${docenteId}`
    );

    return procesarRespuesta(response);
}

// ACTUALIZAR CURSO
export async function actualizarCurso(cursoId, docenteId, datos) {
    const response = await fetch(
        `${API_URL}/cursos/${cursoId}/docente/${docenteId}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        }
    );

    return procesarRespuesta(response);
}

// LISTAR TODOS LOS CURSOS PARA EL ADMINISTRADOR
export async function obtenerCursosAdministrador(administradorId) {
    const response = await fetch(
        `${API_URL}/cursos/administrador/${administradorId}`
    );

    return procesarRespuesta(response);
}

// CAMBIAR ESTADO DE UN CURSO DESDE ADMINISTRACIÓN
export async function cambiarEstadoCursoAdministrador(
    cursoId,
    administradorId,
    estado
) {
    const response = await fetch(
        `${API_URL}/cursos/${cursoId}/administrador/${administradorId}/estado?estado=${encodeURIComponent(estado)}`,
        {
            method: "PATCH"
        }
    );

    return procesarRespuesta(response);
}
