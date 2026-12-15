
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  iniciarSesion,
  iniciarSesionMicrosoft,
  actualizarNombreUsuario
} from "../services/authService";

const AuthContext = createContext(null);

const STORAGE_KEY = "technova_usuario";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    try {
      const usuarioGuardado = localStorage.getItem(STORAGE_KEY);

      if (usuarioGuardado) {
        setUsuario(JSON.parse(usuarioGuardado));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setCargando(false);
    }
  }, []);

  function normalizarUsuario(datos) {
    return {
      ...datos,
      UsuarioID: datos.usuarioID ?? datos.UsuarioID,
      Nombre: datos.nombre ?? datos.Nombre,
      Correo: datos.correo ?? datos.Correo,
      Rol: datos.rol ?? datos.Rol,
      Estado: datos.estado ?? datos.Estado,
      FotoPerfil: datos.fotoPerfil ?? datos.FotoPerfil,
      Idioma: datos.idioma ?? datos.Idioma
    };
  }

  function guardarSesion(datos) {
    const usuarioAutenticado = normalizarUsuario(datos);

    setUsuario(usuarioAutenticado);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(usuarioAutenticado)
    );

    return usuarioAutenticado;
  }

  // LOGIN TRADICIONAL
  async function login(datos) {
    const resultado = await iniciarSesion(datos);

    return guardarSesion(resultado);
  }

  // LOGIN CON MICROSOFT
  async function loginMicrosoft(idToken) {
    if (!idToken) {
      throw new Error("Microsoft no proporcionó un token de identificación");
    }

    const resultado = await iniciarSesionMicrosoft(idToken);

    return guardarSesion(resultado);
  }

  // ACTUALIZAR NOMBRE DEL USUARIO
  async function actualizarNombre(nombre) {
    if (!usuario?.UsuarioID) {
      throw new Error("No se encontró la sesión del usuario");
    }

    const resultado = await actualizarNombreUsuario(
      usuario.UsuarioID,
      nombre
    );

    return guardarUsuario({
      nombre: resultado.nombre,
      Nombre: resultado.nombre
    });
  }

  function guardarUsuario(datos) {
    const usuarioActualizado = {
      ...usuario,
      ...datos
    };

    setUsuario(usuarioActualizado);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(usuarioActualizado)
    );

    return usuarioActualizado;
  }

  // CERRAR SESIÓN DE TECHNOVA
  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        login,
        loginMicrosoft,
        logout,
        actualizarNombre
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth debe utilizarse dentro de AuthProvider"
    );
  }

  return context;
}
