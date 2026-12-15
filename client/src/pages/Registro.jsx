
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMsal } from "@azure/msal-react";

import { loginRequest } from "../config/msalConfig";
import { useAuth } from "../context/AuthContext";
import { rutaPorRol } from "../components/RutaProtegida";
import { registrarEstudiante } from "../services/authService";
import "../styles/Login.css";

function IconoRegistro({ tipo }) {
  const paths = {
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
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
          ¡Vamos a aprender!
          <span>Tu futuro comienza aquí</span>
        </div>
      </div>
    </div>
  );
}

export default function Registro() {
  const navigate = useNavigate();
  const { instance } = useMsal();
  const { loginMicrosoft } = useAuth();

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    password: "",
    confirmarPassword: ""
  });

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((actual) => ({
      ...actual,
      [name]: value
    }));
  }

  // REGISTRO TRADICIONAL
  async function handleSubmit(event) {
    event.preventDefault();

    setMensaje("");
    setTipoMensaje("");

    if (form.password !== form.confirmarPassword) {
      setTipoMensaje("error");
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    if (form.password.length < 8) {
      setTipoMensaje("error");
      setMensaje("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setLoading(true);

    try {
      const resultado = await registrarEstudiante({
        nombre: form.nombre.trim(),
        correo: form.correo.trim(),
        password: form.password
      });

      setTipoMensaje("success");
      setMensaje(resultado.message || "Cuenta creada correctamente.");

      setForm({
        nombre: "",
        correo: "",
        password: "",
        confirmarPassword: ""
      });
    } catch (error) {
      setTipoMensaje("error");
      setMensaje(error.message || "No se pudo crear la cuenta.");
    } finally {
      setLoading(false);
    }
  }

  // REGISTRO E INICIO DE SESIÓN CON MICROSOFT
  async function handleMicrosoftRegister() {
    setMensaje("");
    setTipoMensaje("");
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
    } catch (error) {
      console.error("Error de registro con Microsoft:", error);

      if (error.errorCode === "user_cancelled") {
        setMensaje("Cancelaste el registro con Microsoft.");
      } else if (error.errorCode === "popup_window_error") {
        setMensaje(
          "No se pudo abrir la ventana de Microsoft. Permite las ventanas emergentes."
        );
      } else {
        setMensaje(
          error.message || "No se pudo completar el registro con Microsoft."
        );
      }

      setTipoMensaje("error");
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
          <section className="auth-presentacion">
            <div className="presentacion-decoracion decoracion-uno" />
            <div className="presentacion-decoracion decoracion-dos" />

            <div className="presentacion-contenido">
              <div className="presentacion-etiqueta">
                <span className="estado-punto" />
                Plataforma educativa integral
              </div>

              <h1>
                Tu futuro comienza
                <span> con un nuevo aprendizaje.</span>
              </h1>

              <p className="presentacion-descripcion">
                Crea tu cuenta en TechNova Learn y empieza a desarrollar
                nuevas habilidades a tu propio ritmo.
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
                  <div className="insignia-icono">✦</div>
                  <div>
                    <strong>Nuevas habilidades</strong>
                    <span>Aprende cada día</span>
                  </div>
                </div>

                <div className="insignia-flotante insignia-progreso">
                  <div className="insignia-estrellas">★</div>
                  <div>
                    <strong>Tu propio ritmo</strong>
                    <span>Avanza paso a paso</span>
                  </div>
                </div>
              </div>

              <ul className="presentacion-beneficios">
                <li>
                  <span>✓</span>
                  Aprende desde cualquier lugar
                </li>
                <li>
                  <span>✓</span>
                  Organiza tus cursos y actividades
                </li>
                <li>
                  <span>✓</span>
                  Sigue tu progreso académico
                </li>
              </ul>
            </div>

            <div className="presentacion-pie">
              <span>TECHNOVA LEARN</span>
              <span>Tu aprendizaje, tu futuro.</span>
            </div>
          </section>

          <section className="auth-formulario">
            <div className="formulario-contenido">
              <div className="formulario-encabezado">
                <span className="formulario-mini-etiqueta">
                  ÚNETE A TECHNOVA
                </span>

                <h2>Crea tu cuenta</h2>
                <p>Completa tus datos para comenzar a aprender.</p>
              </div>

              <div className="auth-tabs" role="tablist">
                <Link
                  to="/login"
                  className="auth-tab"
                  role="tab"
                  aria-selected="false"
                >
                  Iniciar sesión
                </Link>

                <Link
                  to="/registro"
                  className="auth-tab activa"
                  role="tab"
                  aria-selected="true"
                >
                  Registrarse
                </Link>
              </div>

              <div className="formulario-introduccion">
                <h3>Regístrate gratis</h3>
                <p>Solo necesitas completar estos datos.</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-campo">
                  <label htmlFor="nombre">Nombre completo</label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <IconoRegistro tipo="user" />
                    </span>

                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      placeholder="Ingresa tu nombre completo"
                      value={form.nombre}
                      onChange={handleChange}
                      maxLength={120}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="auth-campo">
                  <label htmlFor="correo">Correo electrónico</label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <IconoRegistro tipo="mail" />
                    </span>

                    <input
                      id="correo"
                      name="correo"
                      type="email"
                      placeholder="ejemplo@correo.com"
                      value={form.correo}
                      onChange={handleChange}
                      maxLength={180}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="auth-campo">
                  <label htmlFor="password">Contraseña</label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <IconoRegistro tipo="lock" />
                    </span>

                    <input
                      id="password"
                      name="password"
                      type={mostrarPassword ? "text" : "password"}
                      placeholder="Mínimo 8 caracteres"
                      value={form.password}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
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

                <div className="auth-campo">
                  <label htmlFor="confirmarPassword">
                    Confirmar contraseña
                  </label>

                  <div className="auth-input-contenedor">
                    <span className="auth-input-icono">
                      <IconoRegistro tipo="lock" />
                    </span>

                    <input
                      id="confirmarPassword"
                      name="confirmarPassword"
                      type={mostrarConfirmacion ? "text" : "password"}
                      placeholder="Repite tu contraseña"
                      value={form.confirmarPassword}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="auth-mostrar-password"
                      onClick={() =>
                        setMostrarConfirmacion(!mostrarConfirmacion)
                      }
                    >
                      {mostrarConfirmacion ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>

                {mensaje && (
                  <div
                    className={`auth-mensaje ${tipoMensaje}`}
                    role="alert"
                  >
                    {mensaje}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="auth-submit"
                >
                  <span>
                    {loading ? "Creando cuenta..." : "Crear cuenta gratis"}
                  </span>

                  {!loading && <IconoRegistro tipo="arrow" />}
                  {loading && <span className="boton-spinner" />}
                </button>
              </form>

              <div className="auth-separador">
                <span />
                <p>O regístrate con</p>
                <span />
              </div>

              <button
                type="button"
                className="auth-microsoft"
                onClick={handleMicrosoftRegister}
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
                  {loading ? "Conectando..." : "Continuar con Microsoft"}
                </span>
              </button>

              <p className="auth-cambio">
                ¿Ya tienes una cuenta?
                <Link to="/login"> Iniciar sesión</Link>
              </p>

              <div className="auth-separador">
                <span />
                <p>Comienza tu aprendizaje</p>
                <span />
              </div>

              <div className="auth-seguridad">
                <span className="seguridad-icono">✧</span>
                <p>
                  Tu cuenta te permitirá acceder a tus cursos y
                  actividades académicas.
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
