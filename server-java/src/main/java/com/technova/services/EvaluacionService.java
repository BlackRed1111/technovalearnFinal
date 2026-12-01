
package com.technova.services;

import java.math.BigDecimal;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.EvaluacionDTO;

@Service
public class EvaluacionService {

    private final JdbcTemplate jdbcTemplate;
    private final CursoProgresoService cursoProgresoService;

    public EvaluacionService(
            JdbcTemplate jdbcTemplate,
            CursoProgresoService cursoProgresoService) {

        this.jdbcTemplate = jdbcTemplate;
        this.cursoProgresoService = cursoProgresoService;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarEvaluaciones(
            Long docenteId,
            Long cursoId) {

        validarDocenteYCurso(docenteId, cursoId);

        String sql = """
            SELECT
                EvaluacionID AS evaluacionID,
                CursoID AS cursoID,
                Titulo AS titulo,
                Descripcion AS descripcion,
                ContenidoJSON AS contenidoJSON,
                RespuestasJSON AS respuestasJSON,
                TiempoLimiteMinutos AS tiempoLimiteMinutos,
                PuntajeMaximo AS puntajeMaximo,
                NotaMinima AS notaMinima,
                Estado AS estado,
                FechaInicio AS fechaInicio,
                FechaFin AS fechaFin,
                FechaCreacion AS fechaCreacion
            FROM Evaluaciones
            WHERE CursoID = ?
              AND TipoRegistro = 'EVALUACION'
            ORDER BY FechaCreacion DESC
            """;

        return jdbcTemplate.queryForList(sql, cursoId);
    }

    @Transactional
    public Long crearEvaluacion(
            Long docenteId,
            Long cursoId,
            EvaluacionDTO dto) {

        validarDocenteYCurso(docenteId, cursoId);
        validarDatos(dto);

        String sql = """
            INSERT INTO Evaluaciones (
                CursoID,
                TipoRegistro,
                EvaluacionPadreID,
                InscripcionID,
                UsuarioID,
                Titulo,
                Descripcion,
                ContenidoJSON,
                RespuestasJSON,
                TiempoLimiteMinutos,
                IntentosPermitidos,
                PuntajeMaximo,
                PuntajeObtenido,
                NotaMinima,
                Estado,
                FechaInicio,
                FechaFin,
                FechaCreacion
            )
            VALUES (
                ?, 'EVALUACION', NULL, NULL, NULL,
                ?, ?, ?, ?, ?, NULL, ?, NULL, ?, 'BORRADOR',
                ?, ?, SYSDATETIME()
            )
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {
            var ps = connection.prepareStatement(
                sql,
                Statement.RETURN_GENERATED_KEYS
            );

            ps.setLong(1, cursoId);
            ps.setString(2, dto.getTitulo().trim());
            ps.setString(3, dto.getDescripcion());
            ps.setString(4, dto.getContenidoJSON());
            ps.setString(5, dto.getRespuestasJSON());
            ps.setObject(6, dto.getTiempoLimiteMinutos());
            ps.setBigDecimal(7, dto.getPuntajeMaximo());
            ps.setBigDecimal(8, dto.getNotaMinima());
            ps.setObject(9, dto.getFechaInicio());
            ps.setObject(10, dto.getFechaFin());

            return ps;
        }, keyHolder);

        if (keyHolder.getKey() == null) {
            throw new IllegalStateException(
                "No se pudo obtener el ID de la evaluación creada"
            );
        }

        return keyHolder.getKey().longValue();
    }

    @Transactional
    public void actualizarEvaluacion(
            Long docenteId,
            Long cursoId,
            Long evaluacionId,
            EvaluacionDTO dto) {

        validarDocenteYCurso(docenteId, cursoId);
        validarDatos(dto);

        String sql = """
            UPDATE Evaluaciones
            SET
                Titulo = ?,
                Descripcion = ?,
                ContenidoJSON = ?,
                RespuestasJSON = ?,
                TiempoLimiteMinutos = ?,
                IntentosPermitidos = NULL,
                PuntajeMaximo = ?,
                NotaMinima = ?,
                FechaInicio = ?,
                FechaFin = ?
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'EVALUACION'
              AND Estado IN ('BORRADOR', 'RETIRADA')
            """;

        int filas = jdbcTemplate.update(
            sql,
            dto.getTitulo().trim(),
            dto.getDescripcion(),
            dto.getContenidoJSON(),
            dto.getRespuestasJSON(),
            dto.getTiempoLimiteMinutos(),
            dto.getPuntajeMaximo(),
            dto.getNotaMinima(),
            dto.getFechaInicio(),
            dto.getFechaFin(),
            evaluacionId,
            cursoId
        );

        if (filas == 0) {
            throw new IllegalArgumentException(
                "La evaluación no existe, no pertenece a este curso o no puede editarse en su estado actual"
            );
        }
    }

    @Transactional
    public void cambiarEstadoEvaluacion(
            Long docenteId,
            Long cursoId,
            Long evaluacionId,
            String nuevoEstado) {

        validarDocenteYCurso(docenteId, cursoId);

        if (nuevoEstado == null || nuevoEstado.isBlank()) {
            throw new IllegalArgumentException(
                "El nuevo estado es obligatorio"
            );
        }

        nuevoEstado = nuevoEstado.trim().toUpperCase();

        if (!nuevoEstado.equals("PUBLICADA")
                && !nuevoEstado.equals("RETIRADA")) {

            throw new IllegalArgumentException(
                "El estado solicitado no está permitido"
            );
        }

        String consulta = """
            SELECT
                Estado,
                ContenidoJSON,
                RespuestasJSON
            FROM Evaluaciones
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'EVALUACION'
            """;

        List<Map<String, Object>> resultados =
            jdbcTemplate.queryForList(
                consulta,
                evaluacionId,
                cursoId
            );

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                "La evaluación no existe o no pertenece a este curso"
            );
        }

        Map<String, Object> evaluacion = resultados.get(0);

        String estadoActual =
            String.valueOf(evaluacion.get("Estado"));

        if (nuevoEstado.equals("PUBLICADA")) {

            if (!estadoActual.equals("BORRADOR")
                    && !estadoActual.equals("RETIRADA")) {

                throw new IllegalArgumentException(
                    "Solo se pueden publicar evaluaciones en borrador o retiradas"
                );
            }

            Object contenido = evaluacion.get("ContenidoJSON");
            Object respuestas = evaluacion.get("RespuestasJSON");

            if (contenido == null || respuestas == null
                    || contenido.toString().isBlank()
                    || respuestas.toString().isBlank()) {

                throw new IllegalArgumentException(
                    "La evaluación debe tener preguntas y respuestas antes de publicarse"
                );
            }

            Integer jsonValido = jdbcTemplate.queryForObject(
                """
                SELECT CASE
                    WHEN ISJSON(?) = 1 AND ISJSON(?) = 1
                    THEN 1
                    ELSE 0
                END
                """,
                Integer.class,
                contenido.toString(),
                respuestas.toString()
            );

            if (jsonValido == null || jsonValido != 1) {
                throw new IllegalArgumentException(
                    "El contenido de la evaluación tiene un formato JSON inválido"
                );
            }

        } else if (nuevoEstado.equals("RETIRADA")) {

            if (!estadoActual.equals("PUBLICADA")) {
                throw new IllegalArgumentException(
                    "Solo se pueden retirar evaluaciones publicadas"
                );
            }
        }

        String actualizacion = """
            UPDATE Evaluaciones
            SET Estado = ?
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'EVALUACION'
              AND Estado = ?
            """;

        int filas = jdbcTemplate.update(
            actualizacion,
            nuevoEstado,
            evaluacionId,
            cursoId,
            estadoActual
        );

        if (filas == 0) {
            throw new IllegalArgumentException(
                "No se pudo cambiar el estado de la evaluación"
            );
        }

        // Recalcular el progreso de los estudiantes
        // porque la evaluación publicada o retirada
        // puede modificar el porcentaje del curso.
        recalcularProgresoEstudiantes(cursoId);
    }

    @Transactional
    public void eliminarEvaluacion(
            Long docenteId,
            Long cursoId,
            Long evaluacionId) {

        validarDocenteYCurso(docenteId, cursoId);

        List<Map<String, Object>> resultados =
            jdbcTemplate.queryForList(
                """
                SELECT Estado
                FROM Evaluaciones
                WHERE EvaluacionID = ?
                  AND CursoID = ?
                  AND TipoRegistro = 'EVALUACION'
                """,
                evaluacionId,
                cursoId
            );

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                "La evaluación no existe o no pertenece a este curso."
            );
        }

        String estado = String.valueOf(
            resultados.get(0).get("Estado")
        );

        if (!"BORRADOR".equalsIgnoreCase(estado)
                && !"RETIRADA".equalsIgnoreCase(estado)) {

            throw new IllegalArgumentException(
                "Primero debes retirar la evaluación antes de eliminarla."
            );
        }

        Integer cantidadIntentos = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*)
            FROM Evaluaciones
            WHERE TipoRegistro = 'INTENTO'
              AND EvaluacionPadreID = ?
            """,
            Integer.class,
            evaluacionId
        );

        if (cantidadIntentos != null && cantidadIntentos > 0) {
            throw new IllegalArgumentException(
                "No se puede eliminar esta evaluación porque tiene intentos registrados. "
                + "Puedes mantenerla retirada para conservar el historial de los estudiantes."
            );
        }

        int filas = jdbcTemplate.update(
            """
            DELETE FROM Evaluaciones
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'EVALUACION'
              AND Estado IN ('BORRADOR', 'RETIRADA')
            """,
            evaluacionId,
            cursoId
        );

        if (filas == 0) {
            throw new IllegalArgumentException(
                "No se pudo eliminar la evaluación."
            );
        }

        // Actualizar el porcentaje después de eliminar
        // una evaluación que ya no debe contar en el progreso.
        recalcularProgresoEstudiantes(cursoId);
    }

    private void recalcularProgresoEstudiantes(Long cursoId) {

        List<Long> usuarios = jdbcTemplate.query(
            """
            SELECT DISTINCT UsuarioID
            FROM Inscripciones
            WHERE CursoID = ?
              AND Estado IN ('ACTIVA', 'FINALIZADA')
            """,
            (rs, rowNum) -> rs.getLong("UsuarioID"),
            cursoId
        );

        for (Long usuarioID : usuarios) {
            cursoProgresoService.recalcularProgreso(
                usuarioID,
                cursoId
            );
        }
    }

    private void validarDatos(EvaluacionDTO dto) {

        if (dto == null) {
            throw new IllegalArgumentException(
                "Los datos de la evaluación son obligatorios"
            );
        }

        if (dto.getTitulo() == null
                || dto.getTitulo().isBlank()) {

            throw new IllegalArgumentException(
                "El título de la evaluación es obligatorio"
            );
        }

        if (dto.getTitulo().trim().length() > 180) {
            throw new IllegalArgumentException(
                "El título no puede superar los 180 caracteres"
            );
        }

        if (dto.getTiempoLimiteMinutos() != null
                && dto.getTiempoLimiteMinutos() <= 0) {

            throw new IllegalArgumentException(
                "El tiempo límite debe ser mayor que cero"
            );
        }

        BigDecimal puntajeMaximo = dto.getPuntajeMaximo();
        BigDecimal notaMinima = dto.getNotaMinima();

        if (puntajeMaximo != null
                && puntajeMaximo.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                "El puntaje máximo no puede ser negativo"
            );
        }

        if (notaMinima != null
                && notaMinima.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                "La nota mínima no puede ser negativa"
            );
        }

        if (puntajeMaximo != null && notaMinima != null
                && notaMinima.compareTo(puntajeMaximo) > 0) {

            throw new IllegalArgumentException(
                "La nota mínima no puede superar el puntaje máximo"
            );
        }

        LocalDateTime fechaInicio = dto.getFechaInicio();
        LocalDateTime fechaFin = dto.getFechaFin();

        if (fechaInicio != null && fechaFin != null
                && fechaFin.isBefore(fechaInicio)) {

            throw new IllegalArgumentException(
                "La fecha de finalización no puede ser anterior a la fecha de inicio"
            );
        }
    }

    private void validarDocenteYCurso(
            Long docenteId,
            Long cursoId) {

        String sql = """
            SELECT COUNT(*)
            FROM Cursos c
            INNER JOIN Usuarios u ON u.UsuarioID = c.DocenteID
            WHERE c.CursoID = ?
              AND c.DocenteID = ?
              AND u.Rol = 'DOCENTE'
              AND u.Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sql,
            Integer.class,
            cursoId,
            docenteId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El curso no existe o no pertenece a este docente"
            );
        }
    }
}
