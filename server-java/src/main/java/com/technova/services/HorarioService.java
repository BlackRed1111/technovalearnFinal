package com.technova.services;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.HorarioDTO;
import com.technova.dto.HorarioRequestDTO;

@Service
public class HorarioService {

    private final JdbcTemplate jdbcTemplate;

    public HorarioService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // =====================================================
    // VALIDACIONES
    // =====================================================

    private void validarEstudiante(Long usuarioID) {

        String sql = """
            SELECT COUNT(1)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'ESTUDIANTE'
              AND Estado = 'ACTIVO'
            """;

        Integer cantidad = jdbcTemplate.queryForObject(
                sql, Integer.class, usuarioID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "El estudiante no existe o no se encuentra activo."
            );
        }
    }

    private void validarDocente(Long docenteID) {

        String sql = """
            SELECT COUNT(1)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'DOCENTE'
              AND Estado = 'ACTIVO'
            """;

        Integer cantidad = jdbcTemplate.queryForObject(
                sql, Integer.class, docenteID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "El docente no existe o no se encuentra activo."
            );
        }
    }

    private void validarPropiedadCurso(Long cursoID, Long docenteID) {

        String sql = """
            SELECT COUNT(1)
            FROM Cursos
            WHERE CursoID = ?
              AND DocenteID = ?
            """;

        Integer cantidad = jdbcTemplate.queryForObject(
                sql, Integer.class, cursoID, docenteID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "El curso no existe o no pertenece a este docente."
            );
        }
    }

    private void validarDatos(HorarioRequestDTO datos) {

        if (datos == null) {
            throw new IllegalArgumentException(
                    "Debes enviar los datos del horario."
            );
        }

        if (datos.titulo() == null || datos.titulo().isBlank()) {
            throw new IllegalArgumentException(
                    "El título del horario es obligatorio."
            );
        }

        if (datos.titulo().trim().length() > 180) {
            throw new IllegalArgumentException(
                    "El título no puede superar los 180 caracteres."
            );
        }

        if (datos.descripcion() != null
                && datos.descripcion().length() > 1000) {
            throw new IllegalArgumentException(
                    "La descripción no puede superar los 1000 caracteres."
            );
        }

        if (datos.fechaInicio() == null || datos.fechaFin() == null) {
            throw new IllegalArgumentException(
                    "Debes indicar la fecha y hora de inicio y finalización."
            );
        }

        if (!datos.fechaFin().isAfter(datos.fechaInicio())) {
            throw new IllegalArgumentException(
                    "La fecha de finalización debe ser posterior al inicio."
            );
        }
    }

    // =====================================================
    // MAPEAR RESULTADOS
    // =====================================================

    private HorarioDTO mapearHorario(
            java.sql.ResultSet rs,
            int rowNum) throws java.sql.SQLException {

        Timestamp inicio = rs.getTimestamp("FechaInicio");
        Timestamp fin = rs.getTimestamp("FechaFin");

        LocalDateTime fechaInicio =
                inicio != null ? inicio.toLocalDateTime() : null;

        LocalDateTime fechaFin =
                fin != null ? fin.toLocalDateTime() : null;

        return new HorarioDTO(
                rs.getLong("HorarioID"),
                rs.getLong("CursoID"),
                rs.getString("NombreCurso"),
                rs.getLong("DocenteID"),
                rs.getString("NombreDocente"),
                rs.getString("Titulo"),
                rs.getString("Descripcion"),
                fechaInicio,
                fechaFin,
                rs.getString("Estado")
        );
    }

    private String consultaHorarios() {
        return """
            SELECT
                H.HorarioID,
                H.CursoID,
                C.Nombre AS NombreCurso,
                H.DocenteID,
                D.Nombre AS NombreDocente,
                H.Titulo,
                H.Descripcion,
                H.FechaInicio,
                H.FechaFin,
                H.Estado
            FROM Horarios H
            INNER JOIN Cursos C
                ON H.CursoID = C.CursoID
            INNER JOIN Usuarios D
                ON H.DocenteID = D.UsuarioID
            """;
    }

    // =====================================================
    // HORARIO DEL ESTUDIANTE
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerHorario(Long usuarioID) {

        validarEstudiante(usuarioID);

        String sql = consultaHorarios() + """
            INNER JOIN Inscripciones I
                ON I.CursoID = H.CursoID
            WHERE I.UsuarioID = ?
              AND I.Estado = 'ACTIVA'
              AND H.Estado = 'ACTIVO'
            ORDER BY H.FechaInicio ASC, H.HorarioID ASC
            """;

        List<HorarioDTO> horarios = jdbcTemplate.query(
                sql,
                this::mapearHorario,
                usuarioID
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("totalHorarios", horarios.size());
        respuesta.put("horarios", horarios);

        return respuesta;
    }

    // =====================================================
    // CREAR HORARIO DEL DOCENTE
    // =====================================================

    @Transactional
    public Map<String, Object> crearHorario(
            Long docenteID,
            Long cursoID,
            HorarioRequestDTO datos) {

        validarDocente(docenteID);
        validarPropiedadCurso(cursoID, docenteID);
        validarDatos(datos);

        String sql = """
            INSERT INTO Horarios (
                CursoID,
                DocenteID,
                Titulo,
                Descripcion,
                FechaInicio,
                FechaFin,
                Estado
            )
            VALUES (?, ?, ?, ?, ?, ?, 'ACTIVO')
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {

            PreparedStatement ps = connection.prepareStatement(
                    sql,
                    Statement.RETURN_GENERATED_KEYS
            );

            ps.setLong(1, cursoID);
            ps.setLong(2, docenteID);
            ps.setString(3, datos.titulo().trim());
            ps.setString(
                    4,
                    datos.descripcion() != null
                            ? datos.descripcion().trim()
                            : null
            );
            ps.setTimestamp(
                    5,
                    Timestamp.valueOf(datos.fechaInicio())
            );
            ps.setTimestamp(
                    6,
                    Timestamp.valueOf(datos.fechaFin())
            );

            return ps;
        }, keyHolder);

        Number generado = keyHolder.getKey();

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Horario creado correctamente.");
        respuesta.put(
                "horarioID",
                generado != null ? generado.longValue() : null
        );

        return respuesta;
    }

    // =====================================================
    // LISTAR HORARIOS DEL DOCENTE
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerHorariosDocente(Long docenteID) {

        validarDocente(docenteID);

        String sql = consultaHorarios() + """
            WHERE H.DocenteID = ?
            ORDER BY H.FechaInicio ASC, H.HorarioID ASC
            """;

        List<HorarioDTO> horarios = jdbcTemplate.query(
                sql,
                this::mapearHorario,
                docenteID
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("totalHorarios", horarios.size());
        respuesta.put("horarios", horarios);

        return respuesta;
    }

    // =====================================================
    // ACTUALIZAR HORARIO
    // =====================================================

    @Transactional
    public Map<String, Object> actualizarHorario(
            Long horarioID,
            Long docenteID,
            HorarioRequestDTO datos) {

        validarDocente(docenteID);
        validarDatos(datos);

        String sql = """
            UPDATE Horarios
            SET
                Titulo = ?,
                Descripcion = ?,
                FechaInicio = ?,
                FechaFin = ?
            WHERE HorarioID = ?
              AND DocenteID = ?
            """;

        int filas = jdbcTemplate.update(
                sql,
                datos.titulo().trim(),
                datos.descripcion() != null
                        ? datos.descripcion().trim()
                        : null,
                Timestamp.valueOf(datos.fechaInicio()),
                Timestamp.valueOf(datos.fechaFin()),
                horarioID,
                docenteID
        );

        if (filas == 0) {
            throw new IllegalArgumentException(
                    "El horario no existe o no pertenece a este docente."
            );
        }

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Horario actualizado correctamente.");

        return respuesta;
    }

    // =====================================================
    // CAMBIAR ESTADO DEL HORARIO
    // =====================================================

    @Transactional
    public Map<String, Object> cambiarEstadoHorario(
            Long horarioID,
            Long docenteID,
            String estado) {

        validarDocente(docenteID);

        if (!"ACTIVO".equals(estado)
                && !"CANCELADO".equals(estado)) {
            throw new IllegalArgumentException(
                    "El estado indicado no es válido."
            );
        }

        String sql = """
            UPDATE Horarios
            SET Estado = ?
            WHERE HorarioID = ?
              AND DocenteID = ?
            """;

        int filas = jdbcTemplate.update(
                sql,
                estado,
                horarioID,
                docenteID
        );

        if (filas == 0) {
            throw new IllegalArgumentException(
                    "El horario no existe o no pertenece a este docente."
            );
        }

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put(
                "message",
                "ACTIVO".equals(estado)
                        ? "Horario reactivado correctamente."
                        : "Horario cancelado correctamente."
        );

        return respuesta;
    }
}