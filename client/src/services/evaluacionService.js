import { API_URL } from "./api";

export async function obtenerEvaluacionesDocente(cursoId, docenteId) {
  const response = await fetch(
    `${API_URL}/cursos/${cursoId}/evaluaciones/docente/${docenteId}`
  );

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(
      resultado.mensaje || "No se pudieron obtener las evaluaciones."
    );
  }

  return resultado;
}

export async function crearEvaluacion(cursoId, docenteId, datos) {
  const response = await fetch(
    `${API_URL}/cursos/${cursoId}/evaluaciones/docente/${docenteId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    }
  );

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo crear la evaluación."
    );
  }

  return resultado;
}

export async function actualizarEvaluacion(
  cursoId,
  docenteId,
  evaluacionId,
  datos
) {
  const response = await fetch(
    `${API_URL}/cursos/${cursoId}/evaluaciones/docente/${docenteId}/${evaluacionId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(datos)
    }
  );

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo actualizar la evaluación."
    );
  }

  return resultado;
}

export async function cambiarEstadoEvaluacion(
  cursoId,
  docenteId,
  evaluacionId,
  estado
) {
  const response = await fetch(
    `${API_URL}/cursos/${cursoId}/evaluaciones/docente/${docenteId}/${evaluacionId}/estado`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ estado })
    }
  );

  const resultado = await response.json();

  if (!response.ok) {
    throw new Error(
      resultado.mensaje || "No se pudo cambiar el estado de la evaluación."
    );
  }

  return resultado;
}