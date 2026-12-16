
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  crearCurso,
  obtenerCursosDocente,
  actualizarCurso
} from "../services/cursoService";

import { useEditor, EditorContent } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import FontFamily from "@tiptap/extension-font-family";
import TextAlign from "@tiptap/extension-text-align";
import {
  Table,
  TableRow,
  TableHeader,
  TableCell
} from "@tiptap/extension-table";

import DOMPurify from "dompurify";

import "../styles/DocenteContenido.css";
import "../styles/DocenteCursos.css";

const API_URL = "https://technova2.onrender.com/api";

const formularioInicial = {
  nombre: "",
  descripcion: "",
  categoria: "",
  imagenURL: "",
  acceso: "PUBLICO"
};

const FontSize = Extension.create({
  name: "fontSize",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,

            parseHTML: element =>
              element.style.fontSize || null,

            renderHTML: attributes => {
              if (!attributes.fontSize) return {};

              return {
                style: `font-size: ${attributes.fontSize}`
              };
            }
          }
        }
      }
    ];
  }
});

function EditorTexto({ value, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      TextAlign.configure({
        types: ["heading", "paragraph"]
      }),
      Table.configure({
        resizable: true
      }),
      TableRow,
      TableHeader,
      TableCell
    ],

    content: value || "",

    onUpdate: ({ editor: editorActual }) => {
      onChange(editorActual.getHTML());
    },

    editorProps: {
      attributes: {
        class: "contenido-editor-area",
        spellcheck: "true"
      }
    }
  });

  if (!editor) {
    return (
      <div className="contenido-editor-cargando">
        Cargando editor...
      </div>
    );
  }

  function ejecutar(comando) {
    comando();
  }

  return (
    <div className="contenido-editor dc-descripcion-editor">

      <div className="contenido-editor-toolbar">

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Negrita"
            className={editor.isActive("bold") ? "activo" : ""}
            onClick={() =>
              ejecutar(() => editor.chain().focus().toggleBold().run())
            }
          >
            <strong>B</strong>
          </button>

          <button
            type="button"
            title="Cursiva"
            className={editor.isActive("italic") ? "activo" : ""}
            onClick={() =>
              ejecutar(() => editor.chain().focus().toggleItalic().run())
            }
          >
            <em>I</em>
          </button>

          <button
            type="button"
            title="Tachado"
            className={editor.isActive("strike") ? "activo" : ""}
            onClick={() =>
              ejecutar(() => editor.chain().focus().toggleStrike().run())
            }
          >
            <s>S</s>
          </button>

          <button
            type="button"
            title="Código"
            className={editor.isActive("code") ? "activo" : ""}
            onClick={() =>
              ejecutar(() => editor.chain().focus().toggleCode().run())
            }
          >
            {"</>"}
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <select
            title="Tipo de fuente"
            defaultValue="Arial"
            onChange={e =>
              editor.chain().focus().setFontFamily(e.target.value).run()
            }
          >
            <option value="Arial">Arial</option>
            <option value="Georgia">Georgia</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Verdana">Verdana</option>
            <option value="Tahoma">Tahoma</option>
            <option value="Courier New">Courier New</option>
          </select>

          <select
            title="Tamaño de fuente"
            defaultValue="16px"
            onChange={e =>
              editor.chain()
                .focus()
                .setMark("textStyle", { fontSize: e.target.value })
                .run()
            }
          >
            <option value="12px">12 px</option>
            <option value="14px">14 px</option>
            <option value="16px">16 px</option>
            <option value="18px">18 px</option>
            <option value="20px">20 px</option>
            <option value="24px">24 px</option>
            <option value="28px">28 px</option>
            <option value="32px">32 px</option>
            <option value="36px">36 px</option>
          </select>

          <label
            className="contenido-editor-color"
            title="Color del texto"
          >
            <span>A</span>
            <input
              type="color"
              defaultValue="#ffffff"
              onChange={e =>
                editor.chain().focus().setColor(e.target.value).run()
              }
            />
          </label>

          <button
            type="button"
            title="Quitar formato"
            onClick={() =>
              editor.chain().focus().unsetAllMarks().clearNodes().run()
            }
          >
            Limpiar
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <select
            title="Formato de párrafo"
            defaultValue="paragraph"
            onChange={e => {
              if (e.target.value === "paragraph") {
                editor.chain().focus().setParagraph().run();
              }

              if (e.target.value === "h1") {
                editor.chain().focus().toggleHeading({ level: 1 }).run();
              }

              if (e.target.value === "h2") {
                editor.chain().focus().toggleHeading({ level: 2 }).run();
              }

              if (e.target.value === "h3") {
                editor.chain().focus().toggleHeading({ level: 3 }).run();
              }

              e.target.value = "paragraph";
            }}
          >
            <option value="paragraph">Párrafo</option>
            <option value="h1">Título 1</option>
            <option value="h2">Título 2</option>
            <option value="h3">Título 3</option>
          </select>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Alinear a la izquierda"
            onClick={() =>
              editor.chain().focus().setTextAlign("left").run()
            }
          >
            ≡
          </button>

          <button
            type="button"
            title="Centrar"
            onClick={() =>
              editor.chain().focus().setTextAlign("center").run()
            }
          >
            ≡
          </button>

          <button
            type="button"
            title="Alinear a la derecha"
            onClick={() =>
              editor.chain().focus().setTextAlign("right").run()
            }
          >
            ≡
          </button>

          <button
            type="button"
            title="Justificar"
            onClick={() =>
              editor.chain().focus().setTextAlign("justify").run()
            }
          >
            ☰
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Lista con viñetas"
            className={editor.isActive("bulletList") ? "activo" : ""}
            onClick={() =>
              editor.chain().focus().toggleBulletList().run()
            }
          >
            • Lista
          </button>

          <button
            type="button"
            title="Lista numerada"
            className={editor.isActive("orderedList") ? "activo" : ""}
            onClick={() =>
              editor.chain().focus().toggleOrderedList().run()
            }
          >
            1. Lista
          </button>

          <button
            type="button"
            title="Cita"
            className={editor.isActive("blockquote") ? "activo" : ""}
            onClick={() =>
              editor.chain().focus().toggleBlockquote().run()
            }
          >
            ❝ Cita
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Insertar tabla"
            onClick={() =>
              editor.chain()
                .focus()
                .insertTable({
                  rows: 3,
                  cols: 3,
                  withHeaderRow: true
                })
                .run()
            }
          >
            Insertar tabla
          </button>

          <button
            type="button"
            title="Agregar fila"
            onClick={() =>
              editor.chain().focus().addRowAfter().run()
            }
          >
            + Fila
          </button>

          <button
            type="button"
            title="Agregar columna"
            onClick={() =>
              editor.chain().focus().addColumnAfter().run()
            }
          >
            + Columna
          </button>

          <button
            type="button"
            title="Eliminar tabla"
            onClick={() =>
              editor.chain().focus().deleteTable().run()
            }
          >
            Eliminar tabla
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Deshacer"
            disabled={!editor.can().undo()}
            onClick={() =>
              editor.chain().focus().undo().run()
            }
          >
            ↶
          </button>

          <button
            type="button"
            title="Rehacer"
            disabled={!editor.can().redo()}
            onClick={() =>
              editor.chain().focus().redo().run()
            }
          >
            ↷
          </button>
        </div>

      </div>

      <EditorContent editor={editor} />

      <div className="contenido-editor-pie">
        Puedes combinar texto, títulos, colores, listas y tablas en tu descripción.
      </div>

    </div>
  );
}

/* =========================================================
   SANITIZAR HTML SIN PERDER LOS FORMATOS
========================================================= */

function sanitizarDescripcion(html) {
  if (!html) return "";

  return DOMPurify.sanitize(String(html), {
    USE_PROFILES: { html: true }
  });
}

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

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }));
  }

  function manejarCambioDescripcion(valor) {
    setFormulario(anterior => ({
      ...anterior,
      descripcion: valor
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
        descripcion: DOMPurify.sanitize(
          formulario.descripcion || ""
        ).trim(),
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

            <div className="dc-descripcion-campo">
              <label>
                Descripción
              </label>

              <EditorTexto
                key={cursoEditando ?? "nuevo-curso"}
                value={formulario.descripcion}
                onChange={manejarCambioDescripcion}
              />
            </div>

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

            {cursos.map(curso => (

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

                  <div className="dc-card-descripcion">
                    {curso.Descripcion ? (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: sanitizarDescripcion(curso.Descripcion)
                        }}
                      />
                    ) : (
                      "Sin descripción disponible."
                    )}
                  </div>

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
