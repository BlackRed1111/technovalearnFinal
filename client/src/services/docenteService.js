
import { API_URL } from "./api";

// =====================================================
// OBTENER DASHBOARD DEL DOCENTE
// =====================================================

export async function obtenerDashboardDocente(docenteID) {
  const response = await fetch(
    `${API_URL}/docente/dashboard/${docenteID}`
  );

  const resultado = await response.json();

  if (!response.ok || resultado.success === false) {
    throw new Error(
      resultado.message || "No se pudo obtener el panel del docente."
    );
  }

  return resultado;
}

// =====================================================
// OBTENER ESTUDIANTES DEL DOCENTE
// =====================================================

export async function obtenerEstudiantesDocente(docenteID) {
  const response = await fetch(
    `${API_URL}/docente/estudiantes/${docenteID}`
  );

  const resultado = await response.json();

  if (!response.ok || resultado.success === false) {
    throw new Error(
      resultado.message || "No se pudieron obtener los estudiantes."
    );
  }

  return resultado;
}

// =====================================================
// OBTENER SEGUIMIENTO ACADÉMICO
// =====================================================

export async function obtenerSeguimientoDocente(docenteID) {
  const response = await fetch(
    `${API_URL}/docente/seguimiento/${docenteID}`
  );

  const resultado = await response.json();

  if (!response.ok || resultado.success === false) {
    throw new Error(
      resultado.message || "No se pudo obtener el seguimiento académico."
    );
  }

  return resultado;
}
