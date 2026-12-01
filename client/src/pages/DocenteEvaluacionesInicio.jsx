
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { obtenerCursosDocente } from "../services/cursoService";

import "../styles/DocenteEvaluacionesInicio.css";

export default function DocenteEvaluacionesInicio() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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

    if (usuario?.UsuarioID) {
      cargarCursos();
    }
  }, [usuario?.UsuarioID]);

  function abrirEvaluaciones(curso) {
    navigate(`/docente/evaluaciones/${curso.CursoID}`);
  }

  if (cargando) {
    return (
      <main className="docente-evaluaciones-inicio">
        <p className="dei-cargando">Cargando tus cursos...</p>
      </main>
    );
  }

  return (
    <main className="docente-evaluaciones-inicio">

      <header className="dei-header">
        <div>
          <span>TECHNOVA LEARN</span>
          <h1>Gestión de evaluaciones</h1>
          <p>
            Selecciona uno de tus cursos para administrar sus
            evaluaciones, preguntas y resultados.
          </p>
        </div>
      </header>

      {error && (
        <div className="dei-error">
          {error}
        </div>
      )}

      <section className="dei-listado">

        <div className="dei-listado-titulo">
          <div>
            <h2>Selecciona un curso</h2>
            <p>
              Cada curso conserva sus propias evaluaciones.
            </p>
          </div>

          <strong>{cursos.length} cursos</strong>
        </div>

        {cursos.length === 0 ? (
          <div className="dei-vacio">
            <span>◇</span>
            <h3>No tienes cursos registrados</h3>
            <p>
              Primero debes crear un curso para poder gestionar
              sus evaluaciones.
            </p>

            <button
              type="button"
              onClick={() => navigate("/docente/cursos")}
            >
              Ir a mis cursos
            </button>
          </div>
        ) : (
          <div className="dei-grid">

            {cursos.map((curso) => (
              <article
                className="dei-card"
                key={curso.CursoID}
              >

                {curso.ImagenURL ? (
                  <img
                    src={curso.ImagenURL}
                    alt={curso.Nombre}
                  />
                ) : (
                  <div className="dei-sin-imagen">
                    TECHNOVA
                  </div>
                )}

                <div className="dei-card-contenido">

                  <span className="dei-categoria">
                    {curso.Categoria || "General"}
                  </span>

                  <h3>{curso.Nombre}</h3>

                  <p>
                    {curso.Descripcion ||
                      "Administra las evaluaciones de este curso."}
                  </p>

                  <div className="dei-datos">
                    <span>Estado del curso</span>
                    <strong>{curso.Estado}</strong>
                  </div>

                  <div className="dei-datos">
                    <span>Acceso</span>
                    <strong>{curso.Acceso}</strong>
                  </div>

                  <button
                    type="button"
                    className="dei-abrir-button"
                    onClick={() => abrirEvaluaciones(curso)}
                  >
                    Administrar evaluaciones
                    <span> →</span>
                  </button>

                </div>
              </article>
            ))}

          </div>
        )}

      </section>
    </main>
  );
}
