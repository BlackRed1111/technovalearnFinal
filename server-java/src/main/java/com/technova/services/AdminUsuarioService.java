
package com.technova.services;

import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUsuarioService {

    private final JdbcTemplate jdbcTemplate;

    public AdminUsuarioService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // OBTENER TODOS LOS USUARIOS
    @Transactional(readOnly = true)
    public List<Map<String, Object>> obtenerUsuarios() {

        String sql = """
            SELECT
                UsuarioID AS UsuarioID,
                Nombre AS Nombre,
                Correo AS Correo,
                Rol AS Rol,
                Estado AS Estado,
                FechaRegistro AS FechaRegistro
            FROM Usuarios
            ORDER BY FechaRegistro DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // ACTUALIZAR ROL DE UN USUARIO
    @Transactional
    public Map<String, Object> actualizarRol(Long usuarioId, String nuevoRol) {

        if (nuevoRol == null ||
            (!nuevoRol.equals("ESTUDIANTE") &&
             !nuevoRol.equals("DOCENTE"))) {

            throw new IllegalArgumentException(
                "El rol indicado no es válido"
            );
        }

        String consulta = """
            SELECT
                UsuarioID AS UsuarioID,
                Nombre AS Nombre,
                Correo AS Correo,
                Rol AS Rol,
                Estado AS Estado,
                FechaRegistro AS FechaRegistro
            FROM Usuarios
            WHERE UsuarioID = ?
            """;

        Map<String, Object> usuario;

        try {
            usuario = jdbcTemplate.queryForMap(consulta, usuarioId);
        } catch (org.springframework.dao.EmptyResultDataAccessException e) {
            throw new IllegalArgumentException(
                "El usuario no existe"
            );
        }

        if ("ADMINISTRADOR".equals(usuario.get("Rol"))) {
            throw new IllegalArgumentException(
                "No se puede modificar el rol de una cuenta administradora"
            );
        }

        String actualizacion = """
            UPDATE Usuarios
            SET Rol = ?,
                FechaActualizacion = SYSDATETIME()
            WHERE UsuarioID = ?
            """;

        jdbcTemplate.update(actualizacion, nuevoRol, usuarioId);

        return jdbcTemplate.queryForMap(consulta, usuarioId);
    }
}
