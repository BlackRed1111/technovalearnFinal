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
    throw new Error("Los datos del usuario guardados no son válidos.");
  }

  const usuarioID = usuario.UsuarioID ?? usuario.usuarioID;

  if (!usuarioID) {
    throw new Error("No se encontró el identificador del estudiante.");
  }

  return usuarioID;
}

// =====================================================
// PROCESAR RESPUESTAS DEL SERVIDOR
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
      `Error en la solicitud. Código HTTP: ${response.status}`
    );
  }

  return resultado;
}

// =====================================================
// DASHBOARD DEL ESTUDIANTE
// =====================================================

export async function obtenerDashboardEstudiante() {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/dashboard/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// CATÁLOGO DE CURSOS DISPONIBLES
// =====================================================

export async function obtenerCursosDisponiblesEstudiante() {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/cursos/disponibles/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// INSCRIBIRSE EN UN CURSO
// =====================================================

export async function inscribirseEnCursoEstudiante(cursoID) {
  const usuarioID = obtenerUsuarioID();

  if (!cursoID) {
    throw new Error("No se ha seleccionado un curso válido.");
  }

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/inscripcion/${usuarioID}`,
    { method: "POST" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// OBTENER CURSOS EN LOS QUE ESTÁ INSCRITO
// =====================================================

export async function obtenerMisCursosEstudiante() {
  const resultado = await obtenerDashboardEstudiante();
  return resultado.cursos || [];
}

// =====================================================
// OBTENER MÓDULOS, LECCIONES Y ARCHIVOS
// =====================================================

export async function obtenerContenidosCursoEstudiante(cursoID) {
  const usuarioID = obtenerUsuarioID();

  if (!cursoID) {
    throw new Error("No se ha seleccionado un curso válido.");
  }

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/contenidos/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// DESCARGAR ARCHIVO DE UNA LECCIÓN
// =====================================================

export async function descargarArchivoCursoEstudiante(
  cursoID,
  archivoID
) {
  const usuarioID = obtenerUsuarioID();

  if (!cursoID || !archivoID) {
    throw new Error("No se pudo identificar el curso o el archivo.");
  }

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/archivos/${archivoID}/descarga/${usuarioID}`,
    { method: "GET" }
  );

  if (!response.ok) {
    let mensaje = "No se pudo descargar el archivo.";

    try {
      const resultado = await response.json();
      mensaje = resultado.mensaje || resultado.message || mensaje;
    } catch {
      mensaje = `Error al descargar el archivo. Código HTTP: ${response.status}`;
    }

    throw new Error(mensaje);
  }

  return response.blob();
}

// =====================================================
// OBTENER EVALUACIONES PUBLICADAS DE UN CURSO
// =====================================================

export async function obtenerEvaluacionesEstudiante(cursoID) {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/evaluaciones/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// OBTENER LAS PREGUNTAS DE UNA EVALUACIÓN
// =====================================================

export async function obtenerEvaluacionEstudiante(
  cursoID,
  evaluacionID
) {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/evaluaciones/${evaluacionID}/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// INICIAR O RECUPERAR UN INTENTO DE EVALUACIÓN
// =====================================================

export async function iniciarEvaluacionEstudiante(
  cursoID,
  evaluacionID
) {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/evaluaciones/${evaluacionID}/iniciar/${usuarioID}`,
    { method: "POST" }
  );

  return procesarRespuesta(response);
}

// =====================================================
// ENVIAR RESPUESTAS DE UNA EVALUACIÓN
// =====================================================

export async function enviarEvaluacionEstudiante(
  cursoID,
  evaluacionID,
  intentoID,
  respuestas
) {
  const usuarioID = obtenerUsuarioID();

  if (!intentoID) {
    throw new Error("No se encontró el intento activo de la evaluación.");
  }

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/evaluaciones/${evaluacionID}/entrega/${usuarioID}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        intentoID,
        respuestas
      })
    }
  );

  return procesarRespuesta(response);
}


export async function obtenerAgendaAprendizajeEstudiante() {
  const usuarioID = obtenerUsuarioID();

  const response = await fetch(
    `${API_URL}/estudiante/agenda/${usuarioID}`,
    { method: "GET" }
  );

  return procesarRespuesta(response);
}


// =====================================================
// MARCAR CONTENIDO DEL CURSO COMO COMPLETADO
// =====================================================

export async function marcarContenidoCompletadoEstudiante(
  cursoID,
  contenidoID
) {
  const usuarioID = obtenerUsuarioID();

  if (!cursoID || !contenidoID) {
    throw new Error("No se pudo identificar el curso o el contenido.");
  }

  const response = await fetch(
    `${API_URL}/estudiante/cursos/${cursoID}/contenidos/${contenidoID}/completar/${usuarioID}`,
    { method: "POST" }
  );

  return procesarRespuesta(response);
}

