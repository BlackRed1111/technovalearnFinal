
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { obtenerCursosDocente } from "../services/cursoService";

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

const API_URL = "https://technova2.onrender.com/api";

const EXTENSIONES_PERMITIDAS = [
  "pdf", "doc", "docx", "ppt", "pptx",
  "jpg", "jpeg", "png", "webp"
];

const TAMANO_MAXIMO = 10 * 1024 * 1024;

// Extensión personalizada para permitir tamaños de fuente.
const FontSize = Extension.create({
  name: "fontSize",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => {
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

function obtenerTipoVideo(url) {
  try {
    const direccion = new URL(url.trim());

    if (
      direccion.protocol !== "https:" &&
      direccion.protocol !== "http:"
    ) {
      return null;
    }

    const host = direccion.hostname.toLowerCase();

    if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtu.be",
        "www.youtu.be"
      ].includes(host)
    ) {
      let videoId = "";

      if (host.includes("youtu.be")) {
        videoId = direccion.pathname.split("/").filter(Boolean)[0];
      } else if (direccion.pathname === "/watch") {
        videoId = direccion.searchParams.get("v");
      } else {
        const partes = direccion.pathname.split("/").filter(Boolean);

        if (["embed", "shorts", "live"].includes(partes[0])) {
          videoId = partes[1];
        }
      }

      if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return "YOUTUBE";
      }
    }

    if (
      ["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)
    ) {
      const partes = direccion.pathname.split("/").filter(Boolean);
      const videoId = partes[partes.length - 1];

      if (/^\d+$/.test(videoId || "")) {
        return "VIMEO";
      }
    }

    return null;
  } catch {
    return null;
  }
}

/* =========================================================
   EDITOR ENRIQUECIDO
========================================================= */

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
        Preparando editor...
      </div>
    );
  }

  function aplicarTamano(tamano) {
    if (!tamano) {
      editor
        .chain()
        .focus()
        .setMark("textStyle", { fontSize: null })
        .run();

      return;
    }

    editor
      .chain()
      .focus()
      .setMark("textStyle", {
        fontSize: tamano
      })
      .run();
  }

  function aplicarFuente(fuente) {
    if (!fuente) return;

    editor.chain().focus().setFontFamily(fuente).run();
  }

  function insertarTabla() {
    editor.chain().focus().insertTable({
      rows: 3,
      cols: 3,
      withHeaderRow: true
    }).run();
  }

  return (
    <div className="contenido-editor">
      <div className="contenido-editor-toolbar">

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Negrita"
            className={editor.isActive("bold") ? "activo" : ""}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <strong>B</strong>
          </button>

          <button
            type="button"
            title="Cursiva"
            className={editor.isActive("italic") ? "activo" : ""}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <em>I</em>
          </button>

          <button
            type="button"
            title="Tachado"
            className={editor.isActive("strike") ? "activo" : ""}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <s>S</s>
          </button>

          <button
            type="button"
            title="Código"
            className={editor.isActive("code") ? "activo" : ""}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            {"</>"}
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <select
            aria-label="Tipo de letra"
            defaultValue=""
            onChange={(e) => aplicarFuente(e.target.value)}
          >
            <option value="" disabled>Fuente</option>
            <option value="Arial">Arial</option>
            <option value="Georgia">Georgia</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Verdana">Verdana</option>
            <option value="Tahoma">Tahoma</option>
            <option value="Courier New">Courier New</option>
          </select>

          <select
            aria-label="Tamaño de letra"
            defaultValue="16px"
            onChange={(e) => aplicarTamano(e.target.value)}
          >
            <option value="12px">12</option>
            <option value="14px">14</option>
            <option value="16px">16</option>
            <option value="18px">18</option>
            <option value="20px">20</option>
            <option value="24px">24</option>
            <option value="28px">28</option>
            <option value="32px">32</option>
            <option value="36px">36</option>
          </select>
        </div>

        <div className="contenido-editor-grupo">
          <label
            className="contenido-editor-color"
            title="Color de texto"
          >
            <span>A</span>

            <input
              type="color"
              defaultValue="#25233a"
              onChange={(e) => {
                editor.chain().focus().setColor(e.target.value).run();
              }}
            />
          </label>

          <button
            type="button"
            title="Quitar formato"
            onClick={() => {
              editor
                .chain()
                .focus()
                .unsetAllMarks()
                .clearNodes()
                .run();
            }}
          >
            Tx
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Párrafo"
            className={editor.isActive("paragraph") ? "activo" : ""}
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            ¶
          </button>

          <button
            type="button"
            title="Título 1"
            className={
              editor.isActive("heading", { level: 1 }) ? "activo" : ""
            }
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            H1
          </button>

          <button
            type="button"
            title="Título 2"
            className={
              editor.isActive("heading", { level: 2 }) ? "activo" : ""
            }
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            H2
          </button>

          <button
            type="button"
            title="Título 3"
            className={
              editor.isActive("heading", { level: 3 }) ? "activo" : ""
            }
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            H3
          </button>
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
            ☰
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
            ▤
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
            onClick={() =>
              editor.chain().focus().toggleBlockquote().run()
            }
          >
            ❝
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Insertar tabla"
            onClick={insertarTabla}
          >
            ▦ Tabla
          </button>

          <button
            type="button"
            title="Agregar fila"
            disabled={!editor.isActive("table")}
            onClick={() =>
              editor.chain().focus().addRowAfter().run()
            }
          >
            + Fila
          </button>

          <button
            type="button"
            title="Agregar columna"
            disabled={!editor.isActive("table")}
            onClick={() =>
              editor.chain().focus().addColumnAfter().run()
            }
          >
            + Columna
          </button>

          <button
            type="button"
            title="Eliminar tabla"
            disabled={!editor.isActive("table")}
            onClick={() =>
              editor.chain().focus().deleteTable().run()
            }
          >
            × Tabla
          </button>
        </div>

        <div className="contenido-editor-grupo">
          <button
            type="button"
            title="Deshacer"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            ↶
          </button>

          <button
            type="button"
            title="Rehacer"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            ↷
          </button>
        </div>
      </div>

      <EditorContent editor={editor} />

      <div className="contenido-editor-pie">
        Editor de contenido educativo · Los cambios se guardan al guardar el contenido.
      </div>
    </div>
  );
}

/* =========================================================
   COMPONENTE PRINCIPAL
========================================================= */

export default function DocenteContenido() {
  const { cursoId } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [curso, setCurso] = useState(null);
  const [contenidos, setContenidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [desactivando, setDesactivando] = useState(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [tipoFormulario, setTipoFormulario] = useState("");
  const [moduloSeleccionado, setModuloSeleccionado] = useState(null);
  const [contenidoEditando, setContenidoEditando] = useState(null);
  const [archivosSeleccionados, setArchivosSeleccionados] = useState([]);

  const [formulario, setFormulario] = useState({
    titulo: "",
    descripcion: "",
    textoContenido: "",
    videoTitulo: "",
    videoURL: "",
    orden: 1
  });

  async function cargarDatos() {
    try {
      setCargando(true);
      setError("");

      const [resultadoCursos, resultadoContenidos] = await Promise.all([
        obtenerCursosDocente(usuario.UsuarioID),

        fetch(
          `${API_URL}/cursos/${cursoId}/contenidos/docente/${usuario.UsuarioID}`
        ).then(async (response) => {
          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.message || "No se pudieron cargar los contenidos."
            );
          }

          return data;
        })
      ]);

      const cursoEncontrado = (resultadoCursos.cursos || []).find(
        (item) => String(item.CursoID) === String(cursoId)
      );

      if (!cursoEncontrado) {
        throw new Error("No se encontró el curso o no te pertenece.");
      }

      setCurso(cursoEncontrado);
      setContenidos(resultadoContenidos.contenidos || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    if (usuario?.UsuarioID && cursoId) {
      cargarDatos();
    }
  }, [usuario?.UsuarioID, cursoId]);

  const modulos = useMemo(() => {
    return contenidos
      .filter(
        (item) =>
          item.TipoContenido === "MODULO" &&
          item.Estado === "ACTIVO"
      )
      .sort((a, b) => a.Orden - b.Orden)
      .map((modulo) => ({
        ...modulo,
        lecciones: contenidos
          .filter(
            (item) =>
              item.TipoContenido === "LECCION" &&
              item.Estado === "ACTIVO" &&
              Number(item.ContenidoPadreID) === Number(modulo.ContenidoID)
          )
          .sort((a, b) => a.Orden - b.Orden)
          .map((leccion) => ({
            ...leccion,
            archivos: contenidos
              .filter(
                (item) =>
                  item.TipoContenido === "ARCHIVO" &&
                  item.Estado === "ACTIVO" &&
                  Number(item.ContenidoPadreID) === Number(leccion.ContenidoID)
              )
              .sort((a, b) => a.Orden - b.Orden)
          }))
      }));
  }, [contenidos]);

  const totalLecciones = modulos.reduce(
    (total, modulo) => total + modulo.lecciones.length,
    0
  );

  const totalArchivos = modulos.reduce(
    (total, modulo) =>
      total +
      modulo.lecciones.reduce(
        (cantidad, leccion) => cantidad + leccion.archivos.length,
        0
      ),
    0
  );

  function formularioInicial() {
    return {
      titulo: "",
      descripcion: "",
      textoContenido: "",
      videoTitulo: "",
      videoURL: "",
      orden: 1
    };
  }

  function abrirFormularioModulo() {
    setTipoFormulario("MODULO");
    setModuloSeleccionado(null);
    setContenidoEditando(null);
    setArchivosSeleccionados([]);

    setFormulario({
      ...formularioInicial(),
      orden: modulos.length + 1
    });

    setError("");
    setMensaje("");
  }

  function abrirFormularioLeccion(modulo) {
    setTipoFormulario("LECCION");
    setModuloSeleccionado(modulo);
    setContenidoEditando(null);
    setArchivosSeleccionados([]);

    setFormulario({
      ...formularioInicial(),
      orden: modulo.lecciones.length + 1
    });

    setError("");
    setMensaje("");
  }

  function abrirEdicionLeccion(leccion, modulo) {
    setTipoFormulario("EDITAR_LECCION");
    setModuloSeleccionado(modulo);
    setContenidoEditando(leccion);
    setArchivosSeleccionados([]);

    setFormulario({
      titulo: leccion.Titulo || "",
      descripcion: leccion.Descripcion || "",
      textoContenido: leccion.TextoContenido || "",
      videoTitulo: "",
      videoURL: "",
      orden: leccion.Orden || 1
    });

    setError("");
    setMensaje("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function cerrarFormulario() {
    setTipoFormulario("");
    setModuloSeleccionado(null);
    setContenidoEditando(null);
    setArchivosSeleccionados([]);
    setFormulario(formularioInicial());
    setError("");
  }

  function manejarCambio(e) {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  function manejarCambioDescripcion(valor) {
    setFormulario((anterior) => ({
      ...anterior,
      descripcion: valor
    }));
  }

  function manejarCambioTexto(valor) {
    setFormulario((anterior) => ({
      ...anterior,
      textoContenido: valor
    }));
  }

  function manejarSeleccionArchivos(e) {
    const seleccionados = Array.from(e.target.files || []);

    if (seleccionados.length === 0) {
      setArchivosSeleccionados([]);
      return;
    }

    for (const archivo of seleccionados) {
      const extension = archivo.name.split(".").pop().toLowerCase();

      if (!EXTENSIONES_PERMITIDAS.includes(extension)) {
        setError(`El formato de "${archivo.name}" no está permitido.`);
        e.target.value = "";
        setArchivosSeleccionados([]);
        return;
      }

      if (archivo.size > TAMANO_MAXIMO) {
        setError(`"${archivo.name}" supera el límite de 10 MB.`);
        e.target.value = "";
        setArchivosSeleccionados([]);
        return;
      }

      if (archivo.size === 0) {
        setError(`El archivo "${archivo.name}" está vacío.`);
        e.target.value = "";
        setArchivosSeleccionados([]);
        return;
      }
    }

    setError("");
    setArchivosSeleccionados(seleccionados);
  }

  function quitarArchivoSeleccionado(indice) {
    setArchivosSeleccionados((anteriores) =>
      anteriores.filter((_, i) => i !== indice)
    );
  }

  async function subirArchivosDeLeccion(leccionId, archivos) {
    for (const archivo of archivos) {
      const datos = new FormData();

      datos.append("archivo", archivo);
      datos.append("contenidoPadreId", leccionId);

      const response = await fetch(
        `${API_URL}/cursos/${cursoId}/contenidos/docente/${usuario.UsuarioID}/archivo`,
        {
          method: "POST",
          body: datos
        }
      );

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(
          resultado.message ||
          `No se pudo subir el archivo ${archivo.name}.`
        );
      }
    }
  }

  async function guardarVideoDeLeccion(leccionId, titulo, url, orden) {
    const datos = {
      tipoContenido: "ARCHIVO",
      titulo: titulo.trim(),
      descripcion: "Clase pregrabada",
      contenidoPadreID: leccionId,
      archivoURL: url.trim(),
      tipoArchivo: "VIDEO_URL",
      orden
    };

    const response = await fetch(
      `${API_URL}/cursos/${cursoId}/contenidos/docente/${usuario.UsuarioID}`,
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
        resultado.message || "No se pudo registrar el video."
      );
    }

    return resultado;
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    const esLeccion =
      tipoFormulario === "LECCION" ||
      tipoFormulario === "EDITAR_LECCION";

    if (!formulario.titulo.trim()) {
      setError("Escribe el título del contenido.");
      return;
    }

    if (esLeccion) {
      const textoLimpio = DOMPurify.sanitize(
        formulario.textoContenido || ""
      );

      const tieneTexto = textoLimpio
        .replace(/<[^>]*>/g, "")
        .trim().length > 0;

      const tieneArchivos = archivosSeleccionados.length > 0;
      const tieneVideo = formulario.videoURL.trim().length > 0;

      if (
        !tieneTexto &&
        !tieneArchivos &&
        !tieneVideo &&
        tipoFormulario !== "EDITAR_LECCION"
      ) {
        setError(
          "Agrega texto educativo, un archivo o un video para la lección."
        );
        return;
      }

      if (tieneVideo) {
        if (!formulario.videoTitulo.trim()) {
          setError("Escribe el título del video.");
          return;
        }

        if (!obtenerTipoVideo(formulario.videoURL)) {
          setError(
            "El enlace no es válido. Utiliza un enlace de YouTube o Vimeo."
          );
          return;
        }
      }
    }

    try {
      setGuardando(true);
      setError("");
      setMensaje("");

      const datos = {
        tipoContenido: esLeccion ? "LECCION" : "MODULO",
        titulo: formulario.titulo.trim(),

        // Guardar la descripción enriquecida como HTML sanitizado.
        descripcion: DOMPurify.sanitize(
          formulario.descripcion || ""
        ),

        orden: Number(formulario.orden)
      };

      if (esLeccion) {
        datos.contenidoPadreID = moduloSeleccionado.ContenidoID;

        // Guardar HTML sanitizado del material educativo.
        datos.textoContenido = DOMPurify.sanitize(
          formulario.textoContenido || ""
        );
      }

      const esEdicion = tipoFormulario === "EDITAR_LECCION";

      const url = esEdicion
        ? `${API_URL}/cursos/${cursoId}/contenidos/${contenidoEditando.ContenidoID}/docente/${usuario.UsuarioID}`
        : `${API_URL}/cursos/${cursoId}/contenidos/docente/${usuario.UsuarioID}`;

      const response = await fetch(url, {
        method: esEdicion ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
      });

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(
          resultado.message || "No se pudo guardar el contenido."
        );
      }

      if (!esLeccion) {
        cerrarFormulario();
        await cargarDatos();
        setMensaje("Módulo creado correctamente.");
        return;
      }

      const leccionId = esEdicion
        ? contenidoEditando.ContenidoID
        : resultado.contenido?.ContenidoID;

      if (!leccionId) {
        throw new Error(
          "La lección se guardó, pero no se recibió su identificador."
        );
      }

      const archivosPendientes = [...archivosSeleccionados];
      const videoTitulo = formulario.videoTitulo.trim();
      const videoURL = formulario.videoURL.trim();

      cerrarFormulario();

      const erroresMaterial = [];

      if (archivosPendientes.length > 0) {
        try {
          await subirArchivosDeLeccion(leccionId, archivosPendientes);
        } catch (errorArchivo) {
          erroresMaterial.push(
            `Error al subir archivos: ${errorArchivo.message}`
          );
        }
      }

      if (videoURL) {
        try {
          await guardarVideoDeLeccion(
            leccionId,
            videoTitulo,
            videoURL,
            archivosPendientes.length + 1
          );
        } catch (errorVideo) {
          erroresMaterial.push(
            `Error al guardar el video: ${errorVideo.message}`
          );
        }
      }

      await cargarDatos();

      if (erroresMaterial.length > 0) {
        setError(
          `La lección se guardó, pero hubo problemas con el material: ${erroresMaterial.join(" ")}`
        );
      } else {
        setMensaje(
          esEdicion
            ? "Lección actualizada correctamente."
            : "Lección y material educativo registrados correctamente."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function descargarArchivo(archivo) {
    try {
      setError("");
      setMensaje("");

      const response = await fetch(
        `${API_URL}/cursos/${cursoId}/contenidos/docente/${usuario.UsuarioID}/archivos/${archivo.ContenidoID}`
      );

      if (!response.ok) {
        let mensajeError = "No se pudo descargar el archivo.";

        try {
          const resultado = await response.json();
          mensajeError = resultado.message || mensajeError;
        } catch {
          // La respuesta no contiene JSON.
        }

        throw new Error(mensajeError);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.NombreArchivo || archivo.Titulo;

      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  }

  async function desactivarContenido(contenido) {
    const confirmar = window.confirm(
      `¿Deseas desactivar "${contenido.Titulo}"?`
    );

    if (!confirmar) return;

    try {
      setDesactivando(contenido.ContenidoID);
      setError("");
      setMensaje("");

      const response = await fetch(
        `${API_URL}/cursos/${cursoId}/contenidos/${contenido.ContenidoID}/docente/${usuario.UsuarioID}`,
        {
          method: "DELETE"
        }
      );

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(
          resultado.message || "No se pudo desactivar el contenido."
        );
      }

      setMensaje(
        resultado.message || "Contenido desactivado correctamente."
      );

      await cargarDatos();
    } catch (err) {
      setError(err.message);
    } finally {
      setDesactivando(null);
    }
  }

  if (cargando) {
    return (
      <main className="contenido-page contenido-cargando">
        <div className="contenido-loader"></div>
        <h2>Cargando programa del curso</h2>
        <p>Estamos preparando tus contenidos educativos...</p>
      </main>
    );
  }

  const esFormularioEdicion = tipoFormulario === "EDITAR_LECCION";

  return (
    <main className="contenido-page">
      <header className="contenido-header">
        <div className="contenido-header-superior">
          <button
            type="button"
            className="contenido-volver"
            onClick={() => navigate("/docente/cursos")}
          >
            <span>←</span>
            Volver a mis cursos
          </button>

          <div className="contenido-marca">
            <span className="contenido-marca-punto"></span>
            TECHNOVA LEARN
          </div>
        </div>

        <div className="contenido-header-principal">
          <div>
            <div className="contenido-breadcrumb">
              DOCENTE <span>/</span> MIS CURSOS <span>/</span> CONTENIDO
            </div>

            <h1>Programa del curso</h1>

            <p>
              Organiza el aprendizaje mediante módulos y lecciones.
            </p>
          </div>

          <div className="contenido-header-icono">
            <span>▤</span>
          </div>
        </div>

        {curso && (
          <div className="contenido-curso-identidad">
            <div className="contenido-curso-imagen">
              {curso.ImagenURL ? (
                <img src={curso.ImagenURL} alt={curso.Nombre} />
              ) : (
                <span>TN</span>
              )}
            </div>

            <div>
              <span>CURSO SELECCIONADO</span>
              <h2>{curso.Nombre}</h2>
              <p>{curso.Categoria || "Categoría general"}</p>
            </div>

            <span
              className={`contenido-estado estado-${(curso.Estado || "").toLowerCase()}`}
            >
              {curso.Estado}
            </span>
          </div>
        )}
      </header>

      {mensaje && (
        <div className="contenido-alerta contenido-alerta-exito">
          <span>✓</span>
          {mensaje}

          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="contenido-alerta contenido-alerta-error">
          <span>!</span>
          {error}

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Cerrar error"
          >
            ×
          </button>
        </div>
      )}

      <section className="contenido-estadisticas">
        <article className="contenido-stat">
          <div className="contenido-stat-icono icono-cian">▤</div>

          <div>
            <span>MÓDULOS</span>
            <strong>{modulos.length.toString().padStart(2, "0")}</strong>
            <small>Secciones de aprendizaje</small>
          </div>
        </article>

        <article className="contenido-stat">
          <div className="contenido-stat-icono icono-violeta">▷</div>

          <div>
            <span>LECCIONES</span>
            <strong>{totalLecciones.toString().padStart(2, "0")}</strong>
            <small>Clases registradas</small>
          </div>
        </article>

        <article className="contenido-stat">
          <div className="contenido-stat-icono icono-verde">◈</div>

          <div>
            <span>MATERIALES</span>
            <strong>{totalArchivos.toString().padStart(2, "0")}</strong>
            <small>Archivos y videos</small>
          </div>
        </article>
      </section>

      <section className="contenido-panel">
        <div className="contenido-panel-header">
          <div>
            <div className="contenido-seccion-etiqueta">
              ESTRUCTURA EDUCATIVA
            </div>

            <h2>Contenido del curso</h2>

            <p>
              Administra las unidades y el material de aprendizaje.
            </p>
          </div>

          <button
            type="button"
            className="contenido-crear-modulo"
            onClick={abrirFormularioModulo}
          >
            <span>＋</span>
            Nuevo módulo
          </button>
        </div>

        {tipoFormulario && (
          <form
            className="contenido-formulario"
            onSubmit={manejarEnvio}
          >
            <div className="contenido-formulario-titulo">
              <div>
                <span>
                  {tipoFormulario === "MODULO"
                    ? "NUEVA UNIDAD"
                    : esFormularioEdicion
                      ? "EDITAR CONTENIDO"
                      : "NUEVA LECCIÓN"}
                </span>

                <h3>
                  {tipoFormulario === "MODULO"
                    ? "Crear módulo"
                    : esFormularioEdicion
                      ? "Editar lección"
                      : "Agregar lección"}
                </h3>

                {tipoFormulario !== "MODULO" && (
                  <p>
                    Se encuentra dentro de: {moduloSeleccionado?.Titulo}
                  </p>
                )}
              </div>

              <button
                type="button"
                className="contenido-cerrar-formulario"
                onClick={cerrarFormulario}
                disabled={guardando}
              >
                ×
              </button>
            </div>

            <div className="contenido-formulario-grid">
              <label className="contenido-campo contenido-campo-completo">
                <span>Título del contenido</span>

                <input
                  type="text"
                  name="titulo"
                  value={formulario.titulo}
                  onChange={manejarCambio}
                  maxLength={180}
                  placeholder={
                    tipoFormulario === "MODULO"
                      ? "Ej. Módulo 1: Fundamentos de Java"
                      : "Ej. Lección 1: Introducción a Java"
                  }
                  required
                />
              </label>

              <div className="contenido-campo contenido-campo-completo">
                <span>Descripción</span>

                <p className="contenido-editor-ayuda">
                  Da formato a la descripción con diferentes fuentes,
                  tamaños, colores, alineaciones, listas y tablas.
                </p>

                <EditorTexto
                  key={`${tipoFormulario}-${contenidoEditando?.ContenidoID || "nuevo"}-descripcion`}
                  value={formulario.descripcion}
                  onChange={manejarCambioDescripcion}
                />
              </div>

              {tipoFormulario !== "MODULO" && (
                <>
                  <div className="contenido-campo contenido-campo-completo">
                    <span>Material educativo</span>

                    <p className="contenido-editor-ayuda">
                      Utiliza las herramientas para diseñar una lección con
                      formato, títulos, colores, listas y tablas.
                    </p>

                    <EditorTexto
                      key={`${contenidoEditando?.ContenidoID || "nueva-leccion"}-material`}
                      value={formulario.textoContenido}
                      onChange={manejarCambioTexto}
                    />
                  </div>

                  <div className="contenido-campo contenido-campo-completo">
                    <span>Archivos adjuntos</span>

                    <label className="contenido-subida-archivos">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp"
                        multiple
                        onChange={manejarSeleccionArchivos}
                        disabled={guardando}
                      />

                      <span className="contenido-subida-icono">＋</span>
                      <strong>Seleccionar archivos</strong>

                      <small>
                        PDF, Word, PowerPoint e imágenes. Máximo 10 MB por archivo.
                      </small>
                    </label>

                    {archivosSeleccionados.length > 0 && (
                      <div className="contenido-archivos-seleccionados">
                        {archivosSeleccionados.map((archivo, indice) => (
                          <div
                            className="contenido-archivo-seleccionado"
                            key={`${archivo.name}-${indice}`}
                          >
                            <span className="contenido-archivo-icono">
                              {archivo.name.split(".").pop().toUpperCase()}
                            </span>

                            <div>
                              <strong>{archivo.name}</strong>

                              <small>
                                {(archivo.size / (1024 * 1024)).toFixed(2)} MB
                              </small>
                            </div>

                            <button
                              type="button"
                              onClick={() => quitarArchivoSeleccionado(indice)}
                              aria-label={`Quitar ${archivo.name}`}
                              disabled={guardando}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="contenido-campo contenido-campo-completo">
                    <span>Clase pregrabada (opcional)</span>

                    <label className="contenido-campo">
                      <span>Título del video</span>

                      <input
                        type="text"
                        name="videoTitulo"
                        value={formulario.videoTitulo}
                        onChange={manejarCambio}
                        maxLength={180}
                        placeholder="Ej. Introducción a la programación"
                        disabled={guardando}
                      />
                    </label>

                    <label className="contenido-campo">
                      <span>Enlace de YouTube o Vimeo</span>

                      <input
                        type="url"
                        name="videoURL"
                        value={formulario.videoURL}
                        onChange={manejarCambio}
                        placeholder="https://www.youtube.com/watch?v=..."
                        disabled={guardando}
                      />
                    </label>

                    <small>
                      Puedes utilizar videos públicos o no listados de YouTube y Vimeo.
                    </small>
                  </div>
                </>
              )}

              <label className="contenido-campo contenido-campo-orden">
                <span>Orden de visualización</span>

                <input
                  type="number"
                  name="orden"
                  min="1"
                  value={formulario.orden}
                  onChange={manejarCambio}
                  required
                />
              </label>
            </div>

            <div className="contenido-formulario-acciones">
              <button
                type="submit"
                className="contenido-guardar"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando y subiendo materiales..."
                  : esFormularioEdicion
                    ? "Guardar cambios"
                    : "Guardar contenido"}
              </button>

              <button
                type="button"
                className="contenido-cancelar"
                onClick={cerrarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {modulos.length === 0 ? (
          <div className="contenido-vacio">
            <div className="contenido-vacio-icono">▤</div>

            <h3>Comienza a construir tu curso</h3>

            <p>
              Todavía no tienes módulos registrados.
              Crea el primero para organizar tus lecciones.
            </p>

            <button
              type="button"
              onClick={abrirFormularioModulo}
            >
              ＋ Crear primer módulo
            </button>
          </div>
        ) : (
          <div className="contenido-modulos">
            {modulos.map((modulo, index) => (
              <article
                className="contenido-modulo"
                key={modulo.ContenidoID}
              >
                <div className="contenido-modulo-header">
                  <div className="contenido-modulo-numero">
                    {String(modulo.Orden).padStart(2, "0")}
                  </div>

                  <div className="contenido-modulo-info">
                    <div className="contenido-modulo-etiqueta">
                      MÓDULO {String(index + 1).padStart(2, "0")}
                    </div>

                    <h3>{modulo.Titulo}</h3>

                    {modulo.Descripcion ? (
                      <div
                        className="contenido-texto contenido-descripcion-rich"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(modulo.Descripcion)
                        }}
                      />
                    ) : (
                      <p>Sin descripción disponible.</p>
                    )}

                    <div className="contenido-modulo-meta">
                      <span>▷</span>
                      {modulo.lecciones.length} lecciones
                    </div>
                  </div>

                  <button
                    type="button"
                    className="contenido-desactivar"
                    disabled={desactivando === modulo.ContenidoID}
                    onClick={() => desactivarContenido(modulo)}
                  >
                    {desactivando === modulo.ContenidoID
                      ? "Procesando..."
                      : "Desactivar"}
                  </button>
                </div>

                <div className="contenido-lecciones">
                  <div className="contenido-lecciones-titulo">
                    <span>CONTENIDO DEL MÓDULO</span>
                    <span>{modulo.lecciones.length} ELEMENTOS</span>
                  </div>

                  {modulo.lecciones.length === 0 && (
                    <div className="contenido-sin-lecciones">
                      <span>▷</span>
                      <p>Este módulo todavía no tiene lecciones.</p>
                    </div>
                  )}

                  {modulo.lecciones.map((leccion, indice) => (
                    <div
                      className="contenido-leccion"
                      key={leccion.ContenidoID}
                    >
                      <div className="contenido-leccion-icono">
                        <span>▷</span>
                      </div>

                      <div className="contenido-leccion-info">
                        <div className="contenido-leccion-etiqueta">
                          LECCIÓN {String(indice + 1).padStart(2, "0")}
                        </div>

                        <strong>{leccion.Titulo}</strong>

                        {leccion.Descripcion ? (
                          <div
                            className="contenido-texto contenido-descripcion-rich"
                            dangerouslySetInnerHTML={{
                              __html: DOMPurify.sanitize(leccion.Descripcion)
                            }}
                          />
                        ) : (
                          <p>Sin descripción disponible.</p>
                        )}

                        {leccion.TextoContenido && (
                          <details className="contenido-detalles">
                            <summary>
                              <span>Leer material educativo</span>
                              <span className="contenido-detalles-flecha">⌄</span>
                            </summary>

                            <div
                              className="contenido-texto"
                              dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(
                                  leccion.TextoContenido
                                )
                              }}
                            />
                          </details>
                        )}

                        {leccion.archivos.length > 0 && (
                          <div className="contenido-archivos-lista">
                            <span className="contenido-archivos-lista-titulo">
                              MATERIALES ADJUNTOS ({leccion.archivos.length})
                            </span>

                            {leccion.archivos.map((archivo) => {
                              const esVideo =
                                archivo.TipoArchivo === "VIDEO_URL";

                              return (
                                <div
                                  className="contenido-archivo-item"
                                  key={archivo.ContenidoID}
                                >
                                  <span className="contenido-archivo-icono">
                                    {esVideo
                                      ? "▶"
                                      : (archivo.NombreArchivo || archivo.Titulo)
                                          .split(".")
                                          .pop()
                                          .toUpperCase()}
                                  </span>

                                  <div className="contenido-archivo-datos">
                                    <strong>{archivo.Titulo}</strong>

                                    <small>
                                      {esVideo
                                        ? "Clase pregrabada · Video externo"
                                        : archivo.TamanoArchivo
                                          ? `${(
                                              Number(archivo.TamanoArchivo) /
                                              (1024 * 1024)
                                            ).toFixed(2)} MB`
                                          : "Archivo adjunto"}
                                    </small>
                                  </div>

                                  {esVideo ? (
                                    <a
                                      href={archivo.ArchivoURL}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="contenido-descargar-archivo"
                                    >
                                      Ver video
                                    </a>
                                  ) : (
                                    <button
                                      type="button"
                                      className="contenido-descargar-archivo"
                                      onClick={() => descargarArchivo(archivo)}
                                    >
                                      Descargar
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    className="contenido-quitar-archivo"
                                    onClick={() => desactivarContenido(archivo)}
                                    disabled={
                                      desactivando === archivo.ContenidoID
                                    }
                                    aria-label="Desactivar material"
                                  >
                                    {desactivando === archivo.ContenidoID
                                      ? "..."
                                      : "×"}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="contenido-acciones-leccion">
                        <button
                          type="button"
                          className="contenido-editar-leccion"
                          onClick={() => abrirEdicionLeccion(leccion, modulo)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="contenido-desactivar-leccion"
                          disabled={desactivando === leccion.ContenidoID}
                          onClick={() => desactivarContenido(leccion)}
                        >
                          {desactivando === leccion.ContenidoID
                            ? "..."
                            : "Desactivar"}
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="contenido-agregar-leccion"
                    onClick={() => abrirFormularioLeccion(modulo)}
                  >
                    <span>＋</span>
                    Agregar lección
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="contenido-footer">
        <span>TECHNOVA LEARN</span>
        <p>Gestión académica · Programa del curso</p>
      </footer>
    </main>
  );
}
