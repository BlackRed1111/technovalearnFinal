
import { API_URL } from "./api";

async function procesarRespuesta(response, mensajeError) {
  const texto = await response.text();
  let resultado = {};

  if (texto) {
    try {
      resultado = JSON.parse(texto);
    } catch {
      throw new Error("El servidor devolvió una respuesta inválida.");
    }
  }

  if (!response.ok || resultado.success === false) {
    throw new Error(
      resultado.message ||
      `${mensajeError} Código HTTP: ${response.status}`
    );
  }

  return resultado;
}

// Obtener todos los horarios del docente.
export async function obtenerHorariosDocente(docenteID) {
  const response = await fetch(
    `${API_URL}/docente/horarios/${docenteID}`
  );

  return procesarRespuesta(
    response,
    "No se pudieron obtener los horarios."
  );
}

// Crear una actividad para un curso.
export async function crearHorarioDocente(
  docenteID,
  cursoID,
  datos
) {
  const response = await fetch(
    `${API_URL}/docente/horarios/${docenteID}/cursos/${cursoID}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    }
  );

  return procesarRespuesta(
    response,
    "No se pudo crear la actividad."
  );
}

// Actualizar una actividad existente.
export async function actualizarHorarioDocente(
  horarioID,
  docenteID,
  datos
) {
  const response = await fetch(
    `${API_URL}/docente/horarios/${horarioID}/docente/${docenteID}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    }
  );

  return procesarRespuesta(
    response,
    "No se pudo actualizar la actividad."
  );
}

// Activar o cancelar una actividad.
export async function cambiarEstadoHorarioDocente(
  horarioID,
  docenteID,
  estado
) {
  const response = await fetch(
    `${API_URL}/docente/horarios/${horarioID}/docente/${docenteID}/estado?estado=${encodeURIComponent(estado)}`,
    {
      method: "PATCH"
    }
  );

  return procesarRespuesta(
    response,
    "No se pudo cambiar el estado de la actividad."
  );
}
