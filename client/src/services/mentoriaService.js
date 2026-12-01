
const API_URL = "https://technova2.onrender.com/api/mentorias";

async function procesarRespuesta(response) {
  const texto = await response.text();

  let resultado = {};

  if (texto) {
    try {
      resultado = JSON.parse(texto);
    } catch {
      throw new Error("El servidor devolvió una respuesta no válida.");
    }
  }

  if (!response.ok) {
    throw new Error(
      resultado.message ||
      resultado.error ||
      `Error en la solicitud. Código HTTP: ${response.status}`
    );
  }

  return resultado;
}

// Estudiante
export async function obtenerMentoriasEstudiante() {
  const response = await fetch(API_URL);
  return procesarRespuesta(response);
}

// Administrador
export async function obtenerMentoriasAdministrador(administradorID) {
  const response = await fetch(
    `${API_URL}/administrador/${administradorID}`
  );

  return procesarRespuesta(response);
}

export async function crearMentoria(administradorID, datos) {
  const response = await fetch(
    `${API_URL}/administrador/${administradorID}`,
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

export async function actualizarMentoria(
  mentoriaID,
  administradorID,
  datos
) {
  const response = await fetch(
    `${API_URL}/${mentoriaID}/administrador/${administradorID}`,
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

export async function cambiarEstadoMentoria(
  mentoriaID,
  administradorID,
  estado
) {
  const response = await fetch(
    `${API_URL}/${mentoriaID}/administrador/${administradorID}/estado?estado=${encodeURIComponent(estado)}`,
    {
      method: "PATCH"
    }
  );

  return procesarRespuesta(response);
}
