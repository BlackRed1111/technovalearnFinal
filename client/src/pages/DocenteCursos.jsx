
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  crearCurso,
  obtenerCursosDocente,
  actualizarCurso
} from "../services/cursoService";

import "../styles/DocenteCursos.css";

const API_URL = "https://technova2.onrender.com/api";

const formularioInicial = {
  nombre: "",
  descripcion: "",
  categoria: "",
  imagenURL: "",
  acceso: "PUBLICO"
};

export default function DocenteCursos() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cursoEditando, setCursoEditando] = useState(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(null);

  const [formulario, setFormulario] = useState(formularioInicial);

  async function cargarCursos() {
    try {
      setCargando(true);
      setError("");

      const resultado = await obtenerCursosDocente(
        usuario.UsuarioID
      );

      setCursos(resultado.cursos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    if (usuario?.UsuarioID) {
      cargarCursos();
    }
  }, [usuario?.UsuarioID]);

  function manejarCambio(e) {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  function abrirFormularioCrear() {
    setCursoEditando(null);
    setFormulario(formularioInicial);
    setError("");
    setMensaje("");
    setMostrarFormulario(true);
  }

  function abrirFormularioEditar(curso) {
    setCursoEditando(curso.CursoID);

    setFormulario({
      nombre: curso.Nombre || "",
      descripcion: curso.Descripcion || "",
      categoria: curso.Categoria || "",
      imagenURL: curso.ImagenURL || "",
      acceso: curso.Acceso || "PUBLICO"
    });

    setError("");
    setMensaje("");
    setMostrarFormulario(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function cancelarFormulario() {
    setMostrarFormulario(false);
    setCursoEditando(null);
    setFormulario(formularioInicial);
    setError("");
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        ...formulario,
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
        categoria: formulario.categoria.trim(),
        imagenURL: formulario.imagenURL.trim() || null
      };

      if (cursoEditando !== null) {
        await actualizarCurso(
          cursoEditando,
          usuario.UsuarioID,
          datos
        );

        setMensaje("Curso actualizado correctamente.");
      } else {
        await crearCurso(
          usuario.UsuarioID,
          datos
        );

        setMensaje(
          "Curso creado correctamente. Ahora puedes publicarlo."
        );
      }

      setMostrarFormulario(false);
      setCursoEditando(null);
      setFormulario(formularioInicial);

      await cargarCursos();

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function manejarCambioEstado(curso, nuevoEstado) {
    const nombresEstados = {
      PUBLICADO: "publicar",
      BORRADOR: "devolver a borrador",
      RETIRADO: "retirar"
    };

    const accion = nombresEstados[nuevoEstado];

    const confirmar = window.confirm(
      `¿Estás seguro de que deseas ${accion} el curso "${curso.Nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    try {
      setCambiandoEstado(curso.CursoID);
      setError("");
      setMensaje("");

      const response = await fetch(
  `${API_URL}/cursos/${curso.CursoID}/docente/${usuario.UsuarioID}/estado?estado=${nuevoEstado}`,
  {
    method: "PATCH"
  }
);

      const texto = await response.text();

      let resultado = {};

      if (texto) {
        try {
          resultado = JSON.parse(texto);
        } catch {
          throw new Error(
            "El servidor devolvió una respuesta inválida."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          resultado.message ||
          `No se pudo cambiar el estado. Código HTTP: ${response.status}`
        );
      }

      setMensaje(
        resultado.message || "Estado actualizado correctamente."
      );

      await cargarCursos();

    } catch (err) {
      setError(err.message);
    } finally {
      setCambiandoEstado(null);
    }
  }

  function administrarContenido(curso) {
    navigate(`/docente/cursos/${curso.CursoID}/contenido`);
  }

  if (cargando) {
    return (
      <main className="docente-cursos-page">
        <p>Cargando cursos...</p>
      </main>
    );
  }

  return (
    <main className="docente-cursos-page">

      <header className="dc-header">
        <div>
          <span>TECHNOVA LEARN</span>
          <h1>Gestión de cursos</h1>
          <p>Administra y organiza tus cursos educativos.</p>
        </div>

        <button
          type="button"
          className="dc-nuevo-button"
          onClick={abrirFormularioCrear}
        >
          + Crear curso
        </button>
      </header>

      {mensaje && (
        <div className="dc-mensaje">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="dc-error">
          {error}
        </div>
      )}

      {mostrarFormulario && (
        <section className="dc-formulario">

          <h2>
            {cursoEditando !== null
              ? "Editar curso"
              : "Nuevo curso"}
          </h2>

          <form onSubmit={manejarEnvio}>

            <label>
              Nombre del curso

              <input
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                maxLength={180}
                placeholder="Ej. Introducción a Java"
                required
              />
            </label>

            <label>
              Descripción

              <textarea
                name="descripcion"
                value={formulario.descripcion}
                onChange={manejarCambio}
                placeholder="Describe el contenido del curso..."
              />
            </label>

            <label>
              Categoría

              <input
                type="text"
                name="categoria"
                value={formulario.categoria}
                onChange={manejarCambio}
                maxLength={100}
                placeholder="Ej. Programación"
              />
            </label>

            <label>
              URL de imagen

              <input
                type="url"
                name="imagenURL"
                value={formulario.imagenURL}
                onChange={manejarCambio}
                maxLength={500}
                placeholder="https://ejemplo.com/imagen.jpg"
              />
            </label>

            <label>
              Tipo de acceso

              <select
                name="acceso"
                value={formulario.acceso}
                onChange={manejarCambio}
              >
                <option value="PUBLICO">Público</option>
                <option value="PRIVADO">Privado</option>
              </select>
            </label>

            <div className="dc-formulario-acciones">

              <button
                type="submit"
                disabled={guardando}
                className="dc-guardar-button"
              >
                {guardando
                  ? "Guardando..."
                  : cursoEditando !== null
                    ? "Guardar cambios"
                    : "Guardar curso"}
              </button>

              <button
                type="button"
                className="dc-cancelar-button"
                onClick={cancelarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>

            </div>
          </form>
        </section>
      )}

      <section className="dc-listado">

        <div className="dc-listado-titulo">
          <div>
            <h2>Mis cursos</h2>
            <p>Estos son los cursos que tienes registrados.</p>
          </div>

          <strong>{cursos.length} cursos</strong>
        </div>

        {cursos.length === 0 ? (

          <div className="dc-vacio">
            <h3>Aún no tienes cursos</h3>
            <p>Crea tu primer curso para comenzar a enseñar.</p>
          </div>

        ) : (

          <div className="dc-grid">

            {cursos.map((curso) => (

              <article
                className="dc-card"
                key={curso.CursoID}
              >

                {curso.ImagenURL ? (
                  <img
                    src={curso.ImagenURL}
                    alt={curso.Nombre}
                  />
                ) : (
                  <div className="dc-sin-imagen">
                    TECHNOVA
                  </div>
                )}

                <div className="dc-card-contenido">

                  <span className="dc-categoria">
                    {curso.Categoria || "General"}
                  </span>

                  <h3>{curso.Nombre}</h3>

                  <p>
                    {curso.Descripcion ||
                      "Sin descripción disponible."}
                  </p>

                  <div className="dc-card-datos">
                    <span>Estado</span>
                    <strong>{curso.Estado}</strong>
                  </div>

                  <div className="dc-card-datos">
                    <span>Acceso</span>
                    <strong>{curso.Acceso}</strong>
                  </div>

                  <div className="dc-card-acciones">

                    {curso.Estado !== "PUBLICADO" && (
                      <button
                        type="button"
                        className="dc-publicar-button"
                        disabled={cambiandoEstado === curso.CursoID}
                        onClick={() =>
                          manejarCambioEstado(curso, "PUBLICADO")
                        }
                      >
                        {cambiandoEstado === curso.CursoID
                          ? "Procesando..."
                          : "Publicar curso"}
                      </button>
                    )}

                    {curso.Estado === "PUBLICADO" && (
                      <button
                        type="button"
                        className="dc-borrador-button"
                        disabled={cambiandoEstado === curso.CursoID}
                        onClick={() =>
                          manejarCambioEstado(curso, "BORRADOR")
                        }
                      >
                        Pasar a borrador
                      </button>
                    )}

                    {curso.Estado !== "RETIRADO" && (
                      <button
                        type="button"
                        className="dc-retirar-button"
                        disabled={cambiandoEstado === curso.CursoID}
                        onClick={() =>
                          manejarCambioEstado(curso, "RETIRADO")
                        }
                      >
                        Retirar curso
                      </button>
                    )}

                    <button
                      type="button"
                      className="dc-editar-button"
                      onClick={() => administrarContenido(curso)}
                    >
                      Administrar contenido
                    </button>

                    <button
                      type="button"
                      className="dc-editar-button"
                      onClick={() => abrirFormularioEditar(curso)}
                    >
                      Editar curso
                    </button>

                  </div>

                </div>
              </article>

            ))}

          </div>
        )}

      </section>
    </main>
  );
}
