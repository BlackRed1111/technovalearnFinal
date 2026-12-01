
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function rutaPorRol(rol) {
  switch (rol) {
    case "ESTUDIANTE":
      return "/estudiante";

    case "DOCENTE":
      return "/docente";

    case "ADMINISTRADOR":
      return "/administrador";

    default:
      return "/login";
  }
}

export default function RutaProtegida({
  children,
  rolesPermitidos
}) {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <p>Comprobando sesión...</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (
    rolesPermitidos &&
    !rolesPermitidos.includes(usuario.Rol)
  ) {
    return (
      <Navigate
        to={rutaPorRol(usuario.Rol)}
        replace
      />
    );
  }

  return children;
}
