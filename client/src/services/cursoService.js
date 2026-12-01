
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
        `El servidor devolvió una respuesta inválida. Código HTTP: ${response.status}. Respuesta: ${texto.substring(0, 200)}`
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
    `${API_URL}/cursos/docente/${docenteId}`,
    {
      method: "GET"
    }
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
