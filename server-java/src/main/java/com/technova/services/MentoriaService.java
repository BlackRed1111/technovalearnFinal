
package com.technova.services;

import java.net.URI;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.MentoriaRequestDTO;

@Service
public class MentoriaService {

    private final JdbcTemplate jdbcTemplate;

    public MentoriaService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // ==========================================
    // VALIDAR ADMINISTRADOR
    // ==========================================

    private void validarAdministrador(Long administradorID) {

        if (administradorID == null) {
            throw new IllegalArgumentException(
                "El administrador indicado no es válido"
            );
        }

        Integer cantidad = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(1)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'ADMINISTRADOR'
              AND Estado = 'ACTIVO'
            """,
            Integer.class,
            administradorID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                "No tienes permisos para administrar las mentorías"
            );
        }
    }

    // ==========================================
    // VALIDAR DATOS
    // ==========================================

    private void validarDatos(MentoriaRequestDTO datos) {

        if (datos == null) {
            throw new IllegalArgumentException(
                "Debes proporcionar los datos de la mentoría"
            );
        }

        if (datos.titulo() == null ||
            datos.titulo().trim().isEmpty()) {

            throw new IllegalArgumentException(
                "El título es obligatorio"
            );
        }

        if (datos.titulo().trim().length() > 180) {
            throw new IllegalArgumentException(
                "El título no puede superar los 180 caracteres"
            );
        }

        if (datos.enlaceYouTube() == null ||
            datos.enlaceYouTube().trim().isEmpty()) {

            throw new IllegalArgumentException(
                "El enlace de YouTube es obligatorio"
            );
        }

        if (datos.enlaceYouTube().trim().length() > 500) {
            throw new IllegalArgumentException(
                "El enlace no puede superar los 500 caracteres"
            );
        }

        validarEnlaceYouTube(datos.enlaceYouTube());

        if (datos.fechaInicio() == null) {
            throw new IllegalArgumentException(
                "La fecha y hora de inicio son obligatorias"
            );
        }
    }

    private void validarEnlaceYouTube(String enlace) {

        try {
            URI uri = URI.create(enlace.trim());

            String esquema = uri.getScheme();
            String host = uri.getHost();

            boolean esquemaValido =
                "https".equalsIgnoreCase(esquema) ||
                "http".equalsIgnoreCase(esquema);

            boolean hostValido = false;

            if (host != null) {
                host = host.toLowerCase();

                hostValido =
                    host.equals("youtube.com") ||
                    host.endsWith(".youtube.com") ||
                    host.equals("youtu.be");
            }

            if (!esquemaValido || !hostValido) {
                throw new IllegalArgumentException(
                    "Debes ingresar un enlace válido de YouTube"
                );
            }

        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                "El enlace de YouTube no es válido"
            );
        }
    }

    // ==========================================
    // CONSULTAR MENTORÍAS PARA ESTUDIANTES
    // ==========================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerMentoriasEstudiante() {

        String sql = """
            SELECT
                MentoriaID AS MentoriaID,
                Titulo AS Titulo,
                Descripcion AS Descripcion,
                EnlaceYouTube AS EnlaceYouTube,
                FechaInicio AS FechaInicio,
                Estado AS Estado,
                FechaCreacion AS FechaCreacion,
                FechaFinalizacion AS FechaFinalizacion
            FROM MentoriasEnVivo
            WHERE Estado IN ('EN_VIVO', 'FINALIZADA')
            ORDER BY
                CASE
                    WHEN Estado = 'EN_VIVO' THEN 0
                    ELSE 1
                END,
                FechaInicio DESC
            """;

        List<Map<String, Object>> registros =
            jdbcTemplate.queryForList(sql);

        List<Map<String, Object>> enVivo = new ArrayList<>();
        List<Map<String, Object>> anteriores = new ArrayList<>();

        for (Map<String, Object> mentoria : registros) {

            String estado = String.valueOf(
                mentoria.get("Estado")
            );

            if ("EN_VIVO".equals(estado)) {
                enVivo.add(mentoria);
            } else if ("FINALIZADA".equals(estado)) {
                anteriores.add(mentoria);
            }
        }

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("enVivo", enVivo);
        respuesta.put("anteriores", anteriores);

        return respuesta;
    }

    // ==========================================
    // CONSULTAR TODAS LAS MENTORÍAS - ADMIN
    // ==========================================

    @Transactional(readOnly = true)
    public List<Map<String, Object>> obtenerMentoriasAdministrador(
            Long administradorID) {

        validarAdministrador(administradorID);

        String sql = """
            SELECT
                MentoriaID AS MentoriaID,
                AdministradorID AS AdministradorID,
                Titulo AS Titulo,
                Descripcion AS Descripcion,
                EnlaceYouTube AS EnlaceYouTube,
                FechaInicio AS FechaInicio,
                Estado AS Estado,
                FechaCreacion AS FechaCreacion,
                FechaFinalizacion AS FechaFinalizacion
            FROM MentoriasEnVivo
            ORDER BY FechaCreacion DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // ==========================================
    // CREAR MENTORÍA
    // ==========================================

    @Transactional
    public Map<String, Object> crearMentoria(
            Long administradorID,
            MentoriaRequestDTO datos) {

        validarAdministrador(administradorID);
        validarDatos(datos);

        String sql = """
            INSERT INTO MentoriasEnVivo (
                AdministradorID,
                Titulo,
                Descripcion,
                EnlaceYouTube,
                FechaInicio,
                Estado
            )
            OUTPUT INSERTED.MentoriaID
            VALUES (?, ?, ?, ?, ?, 'PROGRAMADA')
            """;

        Long mentoriaID = jdbcTemplate.queryForObject(
            sql,
            Long.class,
            administradorID,
            datos.titulo().trim(),
            datos.descripcion() == null
                ? null
                : datos.descripcion().trim(),
            datos.enlaceYouTube().trim(),
            Timestamp.valueOf(datos.fechaInicio())
        );

        return obtenerMentoriaPorID(mentoriaID);
    }

    // ==========================================
    // EDITAR MENTORÍA PROGRAMADA
    // ==========================================

    @Transactional
    public Map<String, Object> actualizarMentoria(
            Long mentoriaID,
            Long administradorID,
            MentoriaRequestDTO datos) {

        validarAdministrador(administradorID);
        validarDatos(datos);

        Map<String, Object> actual =
            obtenerMentoriaPorID(mentoriaID);

        if (!"PROGRAMADA".equals(actual.get("Estado"))) {
            throw new IllegalArgumentException(
                "Solo se pueden editar mentorías programadas"
            );
        }

        String sql = """
            UPDATE MentoriasEnVivo
            SET
                Titulo = ?,
                Descripcion = ?,
                EnlaceYouTube = ?,
                FechaInicio = ?
            WHERE MentoriaID = ?
            """;

        jdbcTemplate.update(
            sql,
            datos.titulo().trim(),
            datos.descripcion() == null
                ? null
                : datos.descripcion().trim(),
            datos.enlaceYouTube().trim(),
            Timestamp.valueOf(datos.fechaInicio()),
            mentoriaID
        );

        return obtenerMentoriaPorID(mentoriaID);
    }

    // ==========================================
    // CAMBIAR ESTADO
    // ==========================================

    @Transactional
    public Map<String, Object> cambiarEstado(
            Long mentoriaID,
            Long administradorID,
            String nuevoEstado) {

        validarAdministrador(administradorID);

        if (nuevoEstado == null ||
            !List.of(
                "EN_VIVO",
                "FINALIZADA",
                "CANCELADA"
            ).contains(nuevoEstado)) {

            throw new IllegalArgumentException(
                "El estado indicado no es válido"
            );
        }

        Map<String, Object> actual =
            obtenerMentoriaPorID(mentoriaID);

        String estadoActual =
            String.valueOf(actual.get("Estado"));

        boolean transicionValida =
            ("PROGRAMADA".equals(estadoActual) &&
                ("EN_VIVO".equals(nuevoEstado) ||
                 "CANCELADA".equals(nuevoEstado)))
            ||
            ("EN_VIVO".equals(estadoActual) &&
                ("FINALIZADA".equals(nuevoEstado) ||
                 "CANCELADA".equals(nuevoEstado)));

        if (!transicionValida) {
            throw new IllegalArgumentException(
                "No se puede cambiar de " +
                estadoActual + " a " + nuevoEstado
            );
        }

        String sql = """
            UPDATE MentoriasEnVivo
            SET
                Estado = ?,
                FechaFinalizacion =
                    CASE
                        WHEN ? = 'FINALIZADA'
                        THEN SYSDATETIME()
                        ELSE NULL
                    END
            WHERE MentoriaID = ?
            """;

        jdbcTemplate.update(
            sql,
            nuevoEstado,
            nuevoEstado,
            mentoriaID
        );

        return obtenerMentoriaPorID(mentoriaID);
    }

    // ==========================================
    // CONSULTAR UNA MENTORÍA
    // ==========================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerMentoriaPorID(
            Long mentoriaID) {

        String sql = """
            SELECT
                MentoriaID AS MentoriaID,
                AdministradorID AS AdministradorID,
                Titulo AS Titulo,
                Descripcion AS Descripcion,
                EnlaceYouTube AS EnlaceYouTube,
                FechaInicio AS FechaInicio,
                Estado AS Estado,
                FechaCreacion AS FechaCreacion,
                FechaFinalizacion AS FechaFinalizacion
            FROM MentoriasEnVivo
            WHERE MentoriaID = ?
            """;

        List<Map<String, Object>> resultados =
            jdbcTemplate.queryForList(sql, mentoriaID);

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                "La mentoría no existe"
            );
        }

        return resultados.get(0);
    }
}
