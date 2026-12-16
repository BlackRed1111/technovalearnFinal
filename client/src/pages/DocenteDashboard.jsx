
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";

import { useAuth } from "../context/AuthContext";
import { obtenerDashboardDocente } from "../services/docenteService";
import { obtenerCursosDocente } from "../services/cursoService";

import "../styles/DocenteDashboard.css";

function sanitizarDescripcion(html) {
  if (!html) return "";

  return DOMPurify.sanitize(String(html), {
    USE_PROFILES: { html: true }
  });
}

export default function DocenteDashboard() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // CARGAR INFORMACIÓN DEL DOCENTE Y SUS CURSOS
  useEffect(() => {
    async function cargarDashboard() {
      try {
        setCargando(true);
        setError("");

        if (!usuario?.UsuarioID) {
          throw new Error("No se pudo identificar al docente");
        }

        const [resultadoDashboard, resultadoCursos] =
          await Promise.all([
            obtenerDashboardDocente(usuario.UsuarioID),
            obtenerCursosDocente(usuario.UsuarioID)
          ]);

        const resumen =
          resultadoDashboard?.resumen ??
          resultadoDashboard?.data?.resumen ??
          {};

        const cursos =
          resultadoCursos?.cursos ??
          resultadoCursos?.data?.cursos ??
          [];

        setDatos({
          resumen,
          cursos
        });

      } catch (err) {
        setError(err.message || "No se pudo cargar el panel docente.");
      } finally {
        setCargando(false);
      }
    }

    cargarDashboard();
  }, [usuario?.UsuarioID]);

  // CERRAR SESIÓN
  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  // IR A GESTIÓN DE CURSOS
  function handleGestionarCursos() {
    navigate("/docente/cursos");
  }

  if (cargando) {
    return (
      <main className="docente-dashboard">
        <p>Cargando información del docente...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="docente-dashboard">
        <header className="docente-header">
          <div>
            <p className="docente-eyebrow">TECHNOVA LEARN</p>
            <h1>Panel del docente</h1>
          </div>

          <button
            className="docente-logout"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
        </header>

        <p className="docente-error">{error}</p>
      </main>
    );
  }

  const resumen = datos?.resumen || {};
  const cursos = datos?.cursos || [];

  return (
    <main className="docente-dashboard">

      {/* ENCABEZADO */}
      <header className="docente-header">
        <div>
          <p className="docente-eyebrow">TECHNOVA LEARN</p>

          <h1>Panel del docente</h1>

          <p>
            Bienvenido, {usuario.Nombre}. Administra tus cursos y estudiantes.
          </p>

          <button
            type="button"
            className="docente-gestionar-button"
            onClick={handleGestionarCursos}
          >
            + Gestionar mis cursos
          </button>
        </div>

        <button
          type="button"
          className="docente-logout"
          onClick={handleLogout}
        >
          Cerrar sesión
        </button>
      </header>

      {/* RESUMEN */}
      <section className="docente-resumen">

        <article className="docente-resumen-card">
          <span>Total de cursos</span>
          <strong>{resumen.totalCursos ?? cursos.length}</strong>
        </article>

        <article className="docente-resumen-card">
          <span>Publicados</span>
          <strong>{resumen.cursosPublicados ?? 0}</strong>
        </article>

        <article className="docente-resumen-card">
          <span>En borrador</span>
          <strong>{resumen.cursosBorrador ?? 0}</strong>
        </article>

        <article className="docente-resumen-card">
          <span>Retirados</span>
          <strong>{resumen.cursosRetirados ?? 0}</strong>
        </article>

      </section>

      {/* LISTADO DE CURSOS */}
      <section className="docente-cursos">

        <div className="docente-cursos-titulo">
          <div>
            <h2>Mis cursos</h2>
            <p>Consulta los cursos que tienes asignados.</p>
          </div>

          <span>{cursos.length} cursos</span>
        </div>

        {cursos.length === 0 ? (

          <div className="docente-vacio">
            <h3>Aún no tienes cursos asignados</h3>
            <p>
              Cuando tengas cursos asignados, aparecerán en esta sección.
            </p>
          </div>

        ) : (

          <div className="docente-cursos-grid">

            {cursos.map((curso) => (

              <article
                className="docente-curso-card"
                key={curso.CursoID}
              >

                {curso.ImagenURL ? (
                  <img
                    className="docente-curso-imagen"
                    src={curso.ImagenURL}
                    alt={curso.Nombre}
                  />
                ) : (
                  <div className="docente-curso-imagen docente-sin-imagen">
                    <span>Curso</span>
                  </div>
                )}

                <div className="docente-curso-contenido">

                  <span className="docente-categoria">
                    {curso.Categoria || "General"}
                  </span>

                  <h3>{curso.Nombre}</h3>

                  <div className="docente-descripcion">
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

                  <div className="docente-curso-datos">

                    <div>
                      <span>Estado</span>
                      <strong>{curso.Estado}</strong>
                    </div>

                    <div>
                      <span>Estudiantes inscritos</span>
                      <strong>{curso.totalEstudiantes ?? 0}</strong>
                    </div>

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
