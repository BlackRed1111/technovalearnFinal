
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMsal } from "@azure/msal-react";

import { loginRequest } from "../config/msalConfig";
import { useAuth } from "../context/AuthContext";
import { rutaPorRol } from "../components/RutaProtegida";
import "../styles/Login.css";

function Icono({ tipo }) {
  const paths = {
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </>
    )
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[tipo]}
    </svg>
  );
}

/* ======================================================
   PINGÜINO INTERACTIVO
====================================================== */

function PinguinoInteractivo() {
  const pinguinoRef = useRef(null);

  useEffect(() => {
    const seguirMouse = (event) => {
      if (!pinguinoRef.current) return;

      const rect = pinguinoRef.current.getBoundingClientRect();
      const centroX = rect.left + rect.width / 2;
      const centroY = rect.top + rect.height / 2;

      const diferenciaX = event.clientX - centroX;
      const diferenciaY = event.clientY - centroY;

      const movimientoX = Math.max(-6, Math.min(6, diferenciaX / 35));
      const movimientoY = Math.max(-5, Math.min(5, diferenciaY / 35));

      pinguinoRef.current.style.setProperty("--ojos-x", `${movimientoX}px`);
      pinguinoRef.current.style.setProperty("--ojos-y", `${movimientoY}px`);
    };

    window.addEventListener("mousemove", seguirMouse);

    return () => {
      window.removeEventListener("mousemove", seguirMouse);
    };
  }, []);

  return (
    <div className="pinguino-escenario" aria-hidden="true">
      <div className="pinguino-flotante" ref={pinguinoRef}>
        <svg
          className="pinguino-svg"
          viewBox="0 0 220 250"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="penguinBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#111827" />
            </linearGradient>

            <linearGradient id="penguinScarf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>

          <ellipse cx="110" cy="240" rx="64" ry="9" fill="#000" opacity=".2" />

          <ellipse cx="110" cy="137" rx="75" ry="91" fill="url(#penguinBody)" />

          <ellipse cx="110" cy="151" rx="49" ry="65" fill="#f8fafc" />

          <ellipse
            cx="43"
            cy="143"
            rx="19"
            ry="48"
            fill="#273449"
            transform="rotate(16 43 143)"
          />
          <ellipse
            cx="177"
            cy="143"
            rx="19"
            ry="48"
            fill="#273449"
            transform="rotate(-16 177 143)"
          />

          <circle cx="110" cy="65" r="54" fill="#273449" />
          <ellipse cx="110" cy="77" rx="39" ry="32" fill="#f8fafc" />

          <g className="pinguino-ojos">
            <ellipse cx="93" cy="67" rx="8" ry="10" fill="white" />
            <ellipse cx="127" cy="67" rx="8" ry="10" fill="white" />

            <g className="pinguino-pupilas">
              <ellipse cx="94" cy="68" rx="4.5" ry="6" fill="#111827" />
              <ellipse cx="128" cy="68" rx="4.5" ry="6" fill="#111827" />
              <circle cx="96" cy="65" r="1.8" fill="white" />
              <circle cx="130" cy="65" r="1.8" fill="white" />
            </g>
          </g>

          <path d="M99 83 Q110 95 121 83 Q110 77 99 83Z" fill="#fbbf24" />

          <path
            d="M61 109 Q110 129 159 109 L153 127 Q110 146 67 127Z"
            fill="url(#penguinScarf)"
          />
          <path d="M137 124 L151 129 L145 165 L130 159Z" fill="#7c3aed" />

          <ellipse cx="80" cy="220" rx="23" ry="10" fill="#f59e0b" />
          <ellipse cx="140" cy="220" rx="23" ry="10" fill="#f59e0b" />

          <circle cx="35" cy="43" r="5" fill="#c4b5fd" />
          <path
            d="M183 46v14m-7-7h14"
            stroke="#c4b5fd"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        <div className="pinguino-mensaje">
          ¡Hola! 👋
          <span>Bienvenido a TechNova</span>
        </div>
      </div>
    </div>
  );
}

function PanelPresentacion() {
  return (
    <section className="auth-presentacion">
      <div className="presentacion-decoracion decoracion-uno" />
      <div className="presentacion-decoracion decoracion-dos" />

      <div className="presentacion-contenido">
        <div className="presentacion-etiqueta">
          <span className="estado-punto" />
          Plataforma educativa integral
        </div>

        <h1>
          Aprende algo nuevo
          <span> cada día.</span>
        </h1>

        <p className="presentacion-descripcion">
          Accede a tus cursos, desarrolla tus habilidades y continúa
          avanzando con TechNova Learn.
        </p>

        <div className="presentacion-visual">
          <div className="presentacion-imagen">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=85"
              alt="Estudiantes aprendiendo y colaborando"
            />
            <div className="imagen-degradado" />
          </div>

          <div className="insignia-flotante insignia-cursos">
            <div className="insignia-icono">
              <Icono tipo="book" />
            </div>
            <div>
              <strong>Aprendizaje continuo</strong>
              <span>Cursos organizados</span>
            </div>
          </div>

          <div className="insignia-flotante insignia-progreso">
            <div className="insignia-estrellas">★</div>
            <div>
              <strong>Tu progreso</strong>
              <span>Avanza a tu ritmo</span>
            </div>
          </div>
        </div>

        <ul className="presentacion-beneficios">
          <li>
            <span><Icono tipo="check" /></span>
            Aprende desde cualquier lugar
          </li>
          <li>
            <span><Icono tipo="check" /></span>
            Accede a contenido organizado
          </li>
          <li>
            <span><Icono tipo="check" /></span>
            Consulta tu progreso académico
          </li>
        </ul>
      </div>

      <div className="presentacion-pie">
        <span>TECHNOVA LEARN</span>
        <span>Tu aprendizaje, tu futuro.</span>
      </div>
    </section>
  );
}

export default function Login() {
  const { usuario, cargando, login, loginMicrosoft } = useAuth();
  const { instance } = useMsal();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (cargando) {
    return (
      <div className="auth-cargando">
        <div className="auth-spinner" />
        <p>Comprobando sesión...</p>
      </div>
    );
  }

  if (usuario) {
    return <Navigate to={rutaPorRol(usuario.Rol)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!correo.trim() || !password) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    setLoading(true);

    try {
      const usuarioAutenticado = await login({
        correo: correo.trim(),
        password
      });

      navigate(rutaPorRol(usuarioAutenticado.Rol), {
        replace: true
      });
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  // INICIAR SESIÓN CON MICROSOFT
  async function handleMicrosoftLogin() {
    setError("");
    setLoading(true);

    try {
      const respuestaMicrosoft = await instance.loginPopup({
        ...loginRequest,
        prompt: "select_account"
      });

      if (!respuestaMicrosoft.idToken) {
        throw new Error(
          "Microsoft no proporcionó el token de identificación."
        );
      }

      const usuarioAutenticado = await loginMicrosoft(
        respuestaMicrosoft.idToken
      );

      if (respuestaMicrosoft.account) {
        instance.setActiveAccount(respuestaMicrosoft.account);
      }

      navigate(rutaPorRol(usuarioAutenticado.Rol), {
        replace: true
      });
    } catch (err) {
      console.error("Error de inicio de sesión Microsoft:", err);

      if (err.errorCode === "user_cancelled") {
        setError("Cancelaste el inicio de sesión con Microsoft.");
      } else if (err.errorCode === "popup_window_error") {
        setError(
          "No se pudo abrir la ventana de Microsoft. Permite las ventanas emergentes."
        );
      } else {
        setError(
          err.message || "No se pudo iniciar sesión con Microsoft."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-fondo">
        <div className="fondo-cuadricula" />
        <div className="fondo-luz fondo-luz-uno" />
        <div className="fondo-luz fondo-luz-dos" />
        <div className="fondo-luz fondo-luz-tres" />
      </div>

      <PinguinoInteractivo />

      <header className="auth-header">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-icon">✦</span>
          <span>
            TechNova <strong>Learn</strong>
          </span>
        </Link>

        <Link to="/" className="auth-volver">
          <span>←</span>
          Volver al inicio
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <PanelPresentacion />

          <section className="auth-formulario">
            <div className="formulario-contenido">
              <div className="formulario-encabezado">
                <span className="formulario-mini-etiqueta">
                  BIENVENIDO A TECHNOVA
                </span>

                <h2>¡Bienvenido!</h2>
                <p>Ingresa tus datos para continuar.</p>
              </div>

              <div className="auth-tabs" role="tablist">
                <Link
                  to="/login"
                  className="auth-tab activa"
                  role="tab"
                  aria-selected="true"
                >
                  Iniciar sesión
                </Link>

                <Link
                  to="/registro"
                  className="auth-tab"
                  role="tab"
                  aria-selected="false"
                >
                  Registrarse
                </Link>
              </div>

              <div className="formulario-introduccion">
                <h3>Accede a tu cuenta</h3>
                <p>Continúa donde dejaste tu aprendizaje.</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-campo">
                  <label htmlFor="correo">Correo electrónico</label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <Icono tipo="mail" />
                    </span>

                    <input
                      id="correo"
                      type="email"
                      placeholder="ejemplo@correo.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      autoComplete="username"
                      maxLength={180}
                      required
                    />
                  </div>
                </div>

                <div className="auth-campo">
                  <label htmlFor="password">Contraseña</label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <Icono tipo="lock" />
                    </span>

                    <input
                      id="password"
                      type={mostrarPassword ? "text" : "password"}
                      placeholder="Ingresa tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="auth-mostrar-password"
                      onClick={() => setMostrarPassword(!mostrarPassword)}
                    >
                      {mostrarPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="auth-error" role="alert">
                    <span>!</span>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={loading}
                >
                  <span>
                    {loading ? "Verificando acceso..." : "Iniciar sesión"}
                  </span>
                  {!loading && <Icono tipo="arrow" />}
                  {loading && <span className="boton-spinner" />}
                </button>
              </form>

              {/* SEPARADOR */}
              <div className="auth-separador">
                <span />
                <p>O continúa con</p>
                <span />
              </div>

              {/* BOTÓN MICROSOFT */}
              <button
                type="button"
                className="auth-microsoft"
                onClick={handleMicrosoftLogin}
                disabled={loading}
              >
                {loading ? (
                  <span className="boton-spinner" />
                ) : (
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path fill="#F25022" d="M1 1h10v10H1z" />
                    <path fill="#7FBA00" d="M13 1h10v10H13z" />
                    <path fill="#00A4EF" d="M1 13h10v10H1z" />
                    <path fill="#FFB900" d="M13 13h10v10H13z" />
                  </svg>
                )}

                <span>
                  {loading
                    ? "Conectando..."
                    : "Continuar con Microsoft"}
                </span>
              </button>

              <p className="auth-cambio">
                ¿Todavía no tienes una cuenta?
                <Link to="/registro"> Crear cuenta gratis</Link>
              </p>

              <div className="auth-separador">
                <span />
                <p>Tu espacio de aprendizaje</p>
                <span />
              </div>

              <div className="auth-seguridad">
                <span className="seguridad-icono">✧</span>
                <p>
                  Accede de forma segura a tus cursos y actividades
                  académicas.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="auth-footer">
        <p>© 2026 TechNova Learn. Todos los derechos reservados.</p>
        <span>Aprende · Desarrolla · Avanza</span>
      </footer>
    </div>
  );
}
