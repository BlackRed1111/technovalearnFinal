
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  iniciarSesion,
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

  async function login(datos) {
    const resultado = await iniciarSesion(datos);

    const usuarioAutenticado = normalizarUsuario(resultado);

    setUsuario(usuarioAutenticado);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(usuarioAutenticado)
    );

    return usuarioAutenticado;
  }

  // Actualizar nombre de la cuenta del usuario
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
