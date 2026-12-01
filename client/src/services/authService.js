
const API_URL = "http://localhost:8080/api";


async function procesarRespuesta(response) {
  const texto = await response.text();

  if (!texto) {
    throw new Error(
      `El servidor devolvió una respuesta vacía. Código HTTP: ${response.status}`
    );
  }

  let resultado;

  try {
    resultado = JSON.parse(texto);
  } catch {
    throw new Error(
      `El servidor no devolvió un JSON válido. Código HTTP: ${response.status}. Respuesta: ${texto.substring(0, 200)}`
    );
  }

  if (!response.ok) {
    throw new Error(
      resultado.message || "Ocurrió un error en la solicitud"
    );
  }

  return resultado;
}


// ==========================================
// AUTENTICACIÓN
// ==========================================

export async function iniciarSesion(datos) {
  const response = await fetch(`${API_URL}/usuarios/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(datos)
  });

  return procesarRespuesta(response);
}

// ==========================================
// REGISTRO
// ==========================================

export async function registrarEstudiante(datos) {
  const response = await fetch(`${API_URL}/usuarios/registro`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(datos)
  });

  return procesarRespuesta(response);
}

// ==========================================
// GESTIÓN DE USUARIOS (ADMINISTRADOR)
// ==========================================

export async function obtenerUsuarios() {
  const response = await fetch(`${API_URL}/usuarios/gestion`);

  return procesarRespuesta(response);
}

export async function actualizarRolUsuario(usuarioId, rol) {
  const response = await fetch(`${API_URL}/usuarios/${usuarioId}/rol`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ rol })
  });

  return procesarRespuesta(response);
}


export async function actualizarNombreUsuario(usuarioID, nombre) {
  const response = await fetch(
    `${API_URL}/usuarios/${usuarioID}/nombre`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nombre })
    }
  );

  return procesarRespuesta(response);
}
