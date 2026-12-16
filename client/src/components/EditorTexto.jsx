
import { useEffect, useMemo } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import TextStyle from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import Color from "@tiptap/extension-color";
import TextAlign from "@tiptap/extension-text-align";
import Table from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import DOMPurify from "dompurify";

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
    },

    addCommands() {
        return {
            setFontSize:
                size =>
                ({ chain }) =>
                    chain()
                        .setMark("textStyle", { fontSize: size })
                        .run(),

            unsetFontSize:
                () =>
                ({ chain }) =>
                    chain()
                        .setMark("textStyle", { fontSize: null })
                        .removeEmptyTextStyle()
                        .run()
        };
    }
});

const FUENTES = [
    "Arial",
    "Georgia",
    "Times New Roman",
    "Verdana",
    "Tahoma",
    "Trebuchet MS"
];

const TAMANOS = [
    "10px",
    "12px",
    "14px",
    "16px",
    "18px",
    "20px",
    "24px",
    "28px",
    "32px",
    "36px"
];

function BotonHerramienta({
    editor,
    activo = false,
    titulo,
    onClick,
    children,
    disabled = false
}) {
    return (
        <button
            type="button"
            className={`editor-btn ${activo ? "activo" : ""}`}
            title={titulo}
            onClick={onClick}
            disabled={disabled || !editor}
        >
            {children}
        </button>
    );
}

export default function EditorTexto({
    value = "",
    onChange,
    disabled = false,
    placeholder = "Escribe el contenido de tu lección..."
}) {
    const extensiones = useMemo(
        () => [
            StarterKit,
            TextStyle,
            FontFamily,
            Color,
            FontSize,
            TextAlign.configure({
                types: ["heading", "paragraph"]
            }),
            Table.configure({
                resizable: true
            }),
            Image.configure({
                allowBase64: false
            })
        ],
        []
    );

    const editor = useEditor({
        extensions: extensiones,
        content: DOMPurify.sanitize(value || ""),
        editable: !disabled,
        editorProps: {
            attributes: {
                class: "editor-texto-area",
                "aria-label": "Editor de contenido de la lección"
            }
        },
        onUpdate: ({ editor }) => {
            const html = DOMPurify.sanitize(editor.getHTML());
            onChange?.(html);
        }
    });

    useEffect(() => {
        if (!editor) return;

        editor.setEditable(!disabled);
    }, [editor, disabled]);

    useEffect(() => {
        if (!editor) return;

        const contenidoSeguro = DOMPurify.sanitize(value || "");

        if (editor.getHTML() !== contenidoSeguro) {
            editor.commands.setContent(contenidoSeguro);
        }
    }, [editor, value]);

    if (!editor) return null;

    const insertarEnlace = () => {
        const enlaceActual = editor.getAttributes("link").href || "";
        const url = window.prompt("Introduce la dirección del enlace:", enlaceActual);

        if (url === null) return;

        if (!url.trim()) {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }

        try {
            const parsed = new URL(url.trim());

            if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
                window.alert("Introduce una dirección HTTP, HTTPS o de correo válida.");
                return;
            }

            editor.chain().focus().extendMarkRange("link")
                .setLink({ href: parsed.href })
                .run();
        } catch {
            window.alert("La dirección introducida no es válida.");
        }
    };

    const insertarImagen = () => {
        const url = window.prompt("Introduce la URL de la imagen:");

        if (!url) return;

        try {
            const parsed = new URL(url.trim());

            if (!["http:", "https:"].includes(parsed.protocol)) {
                window.alert("La imagen debe tener una dirección HTTP o HTTPS.");
                return;
            }

            editor.chain().focus().setImage({ src: parsed.href }).run();
        } catch {
            window.alert("La dirección de la imagen no es válida.");
        }
    };

    return (
        <div className={`editor-texto ${disabled ? "editor-deshabilitado" : ""}`}>
            <div className="editor-toolbar">
                <select
                    title="Tipo de letra"
                    defaultValue="Arial"
                    disabled={disabled}
                    onChange={e =>
                        editor.chain().focus()
                            .setFontFamily(e.target.value)
                            .run()
                    }
                >
                    {FUENTES.map(fuente => (
                        <option key={fuente} value={fuente}>
                            {fuente}
                        </option>
                    ))}
                </select>

                <select
                    title="Tamaño de letra"
                    defaultValue="16px"
                    disabled={disabled}
                    onChange={e =>
                        editor.chain().focus()
                            .setFontSize(e.target.value)
                            .run()
                    }
                >
                    {TAMANOS.map(tamano => (
                        <option key={tamano} value={tamano}>
                            {tamano}
                        </option>
                    ))}
                </select>

                <span className="editor-separador" />

                <BotonHerramienta
                    editor={editor}
                    titulo="Negrita"
                    activo={editor.isActive("bold")}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                >
                    <strong>B</strong>
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Cursiva"
                    activo={editor.isActive("italic")}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                    <em>I</em>
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Subrayado"
                    activo={editor.isActive("underline")}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                >
                    <u>U</u>
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Tachado"
                    activo={editor.isActive("strike")}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                >
                    <s>S</s>
                </BotonHerramienta>

                <span className="editor-separador" />

                <label className="editor-color" title="Color de texto">
                    <span>A</span>
                    <input
                        type="color"
                        disabled={disabled}
                        onChange={e =>
                            editor.chain().focus().setColor(e.target.value).run()
                        }
                    />
                </label>

                <BotonHerramienta
                    editor={editor}
                    titulo="Quitar formato de texto"
                    onClick={() => editor.chain().focus().unsetAllMarks().run()}
                >
                    Tx
                </BotonHerramienta>

                <span className="editor-separador" />

                <select
                    title="Formato de párrafo"
                    defaultValue="paragraph"
                    disabled={disabled}
                    onChange={e => {
                        if (e.target.value === "paragraph") {
                            editor.chain().focus().setParagraph().run();
                        } else {
                            editor.chain().focus()
                                .toggleHeading({
                                    level: Number(e.target.value)
                                })
                                .run();
                        }
                    }}
                >
                    <option value="paragraph">Párrafo</option>
                    <option value="1">Título 1</option>
                    <option value="2">Título 2</option>
                    <option value="3">Título 3</option>
                </select>

                <BotonHerramienta
                    editor={editor}
                    titulo="Alinear a la izquierda"
                    activo={editor.isActive({ textAlign: "left" })}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("left").run()
                    }
                >
                    ≡
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Centrar"
                    activo={editor.isActive({ textAlign: "center" })}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("center").run()
                    }
                >
                    ☰
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Alinear a la derecha"
                    activo={editor.isActive({ textAlign: "right" })}
                    onClick={() =>
                        editor.chain().focus().setTextAlign("right").run()
                    }
                >
                    ⇥
                </BotonHerramienta>

                <span className="editor-separador" />

                <BotonHerramienta
                    editor={editor}
                    titulo="Lista con viñetas"
                    activo={editor.isActive("bulletList")}
                    onClick={() =>
                        editor.chain().focus().toggleBulletList().run()
                    }
                >
                    • Lista
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Lista numerada"
                    activo={editor.isActive("orderedList")}
                    onClick={() =>
                        editor.chain().focus().toggleOrderedList().run()
                    }
                >
                    1. Lista
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Insertar enlace"
                    activo={editor.isActive("link")}
                    onClick={insertarEnlace}
                >
                    Enlace
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Insertar imagen mediante URL"
                    onClick={insertarImagen}
                >
                    Imagen
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Insertar tabla"
                    onClick={() =>
                        editor.chain().focus().insertTable({
                            rows: 3,
                            cols: 3,
                            withHeaderRow: true
                        }).run()
                    }
                >
                    Tabla
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Deshacer"
                    onClick={() => editor.chain().focus().undo().run()}
                >
                    ↶
                </BotonHerramienta>

                <BotonHerramienta
                    editor={editor}
                    titulo="Rehacer"
                    onClick={() => editor.chain().focus().redo().run()}
                >
                    ↷
                </BotonHerramienta>
            </div>

            <EditorContent
                editor={editor}
                className="editor-contenido"
            />

            <div className="editor-pie">
                <span>{placeholder}</span>
                <span>Editor enriquecido TechNova Learn</span>
            </div>
        </div>
    );
}
