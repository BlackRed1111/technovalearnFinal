
import { useAuth } from "../context/AuthContext";
import "../styles/AdminAjustes.css";

export default function AdminAjustes() {
    const { usuario } = useAuth();

    const nombre = usuario?.Nombre || usuario?.nombre || "Administrador";
    const correo = usuario?.Correo || usuario?.correo || usuario?.Email || usuario?.email || "No disponible";
    const rol = usuario?.Rol || usuario?.rol || "ADMINISTRADOR";
    const estado = usuario?.Estado || usuario?.estado || "No disponible";

    const estadoNormalizado = String(estado).toUpperCase();

    const cuentaActiva = estadoNormalizado === "ACTIVO";

    return (
        <div className="admin-ajustes">

            <div className="admin-ajustes-encabezado">
                <div>
                    <span className="admin-ajustes-etiqueta">
                        CONFIGURACIÓN DE CUENTA
                    </span>

                    <h1>Ajustes del administrador</h1>

                    <p>
                        Consulta la información y el estado de tu cuenta
                        administrativa.
                    </p>
                </div>

                <div className="admin-ajustes-icono-principal">
                    ⚙
                </div>
            </div>

            <div className="admin-ajustes-resumen">
                <div className="admin-ajustes-avatar">
                    {nombre.charAt(0).toUpperCase()}
                </div>

                <div className="admin-ajustes-resumen-info">
                    <h2>{nombre}</h2>
                    <span>Cuenta administradora</span>
                    <p>{correo}</p>
                </div>

                <div className={`admin-ajustes-estado ${
                    cuentaActiva ? "activo" : "inactivo"
                }`}>
                    <span />
                    {estado}
                </div>
            </div>

            <div className="admin-ajustes-grid">

                <section className="admin-ajustes-card">
                    <div className="admin-ajustes-card-titulo">
                        <span className="admin-ajustes-card-icono">♙</span>

                        <div>
                            <h3>Información personal</h3>
                            <p>Datos registrados en la plataforma</p>
                        </div>
                    </div>

                    <div className="admin-ajustes-campo">
                        <label>Nombre completo</label>
                        <div className="admin-ajustes-valor">
                            {nombre}
                        </div>
                    </div>

                    <div className="admin-ajustes-campo">
                        <label>Correo electrónico</label>
                        <div className="admin-ajustes-valor">
                            {correo}
                        </div>
                    </div>

                    <div className="admin-ajustes-nota">
                        <span>ⓘ</span>
                        La edición de datos personales estará disponible
                        cuando se habilite el soporte correspondiente
                        en el backend.
                    </div>
                </section>

                <section className="admin-ajustes-card">
                    <div className="admin-ajustes-card-titulo">
                        <span className="admin-ajustes-card-icono">▣</span>

                        <div>
                            <h3>Seguridad y permisos</h3>
                            <p>Información de acceso a tu cuenta</p>
                        </div>
                    </div>

                    <div className="admin-ajustes-campo">
                        <label>Rol de usuario</label>
                        <div className="admin-ajustes-valor">
                            {rol}
                        </div>
                    </div>

                    <div className="admin-ajustes-campo">
                        <label>Estado de la cuenta</label>
                        <div className="admin-ajustes-valor">
                            {estado}
                        </div>
                    </div>

                    <div className="admin-ajustes-campo">
                        <label>Contraseña</label>
                        <div className="admin-ajustes-valor">
                            ••••••••••••
                            <span className="admin-ajustes-solo-lectura">
                                No editable
                            </span>
                        </div>
                    </div>
                </section>

            </div>

            <section className="admin-ajustes-seguridad">
                <div className="admin-ajustes-seguridad-icono">
                    <span>盾</span>
                </div>

                <div>
                    <h3>Cuenta administrativa protegida</h3>
                    <p>
                        Tu cuenta dispone de permisos de administración
                        para gestionar usuarios y mentorías de TechNova Learn.
                        Los permisos de administrador no se modifican desde
                        esta sección.
                    </p>
                </div>
            </section>

        </div>
    );
}
