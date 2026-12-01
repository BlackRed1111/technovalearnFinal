
package com.technova.services;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AgendaEstudianteService {

    private final JdbcTemplate jdbcTemplate;

    public AgendaEstudianteService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Object> obtenerAgenda(Long usuarioID) {

        validarEstudiante(usuarioID);

        List<Map<String, Object>> evaluaciones = jdbcTemplate.queryForList("""
            SELECT
                E.EvaluacionID AS evaluacionID,
                E.CursoID AS cursoID,
                C.Nombre AS nombreCurso,
                E.Titulo AS titulo,
                E.Descripcion AS descripcion,
                E.FechaInicio AS fechaInicio,
                E.FechaFin AS fechaFin,
                E.TiempoLimiteMinutos AS tiempoLimiteMinutos,
                E.IntentosPermitidos AS intentosPermitidos,
                E.PuntajeMaximo AS puntajeMaximo,
                E.NotaMinima AS notaMinima,

                COALESCE(A.IntentosRealizados, 0) AS intentosRealizados,
                COALESCE(A.IntentosFinalizados, 0) AS intentosFinalizados,

                U.PuntajeObtenido AS ultimoPuntaje,
                U.FechaCreacion AS fechaUltimoIntento

            FROM Inscripciones I

            INNER JOIN Cursos C
                ON C.CursoID = I.CursoID

            INNER JOIN Evaluaciones E
                ON E.CursoID = I.CursoID

            OUTER APPLY (
                SELECT
                    COUNT(*) AS IntentosRealizados,
                    SUM(
                        CASE
                            WHEN X.Estado = 'FINALIZADA' THEN 1
                            ELSE 0
                        END
                    ) AS IntentosFinalizados
                FROM Evaluaciones X
                WHERE X.TipoRegistro = 'INTENTO'
                  AND X.EvaluacionPadreID = E.EvaluacionID
                  AND X.InscripcionID = I.InscripcionID
                  AND X.UsuarioID = I.UsuarioID
            ) A

            OUTER APPLY (
                SELECT TOP 1
                    X.PuntajeObtenido,
                    X.FechaCreacion
                FROM Evaluaciones X
                WHERE X.TipoRegistro = 'INTENTO'
                  AND X.EvaluacionPadreID = E.EvaluacionID
                  AND X.InscripcionID = I.InscripcionID
                  AND X.UsuarioID = I.UsuarioID
                  AND X.Estado = 'FINALIZADA'
                ORDER BY X.FechaCreacion DESC
            ) U

            WHERE I.UsuarioID = ?
              AND I.Estado IN ('ACTIVA', 'FINALIZADA')
              AND E.TipoRegistro = 'EVALUACION'
              AND E.Estado = 'PUBLICADA'

            ORDER BY
                CASE
                    WHEN E.FechaFin IS NOT NULL THEN E.FechaFin
                    ELSE E.FechaInicio
                END ASC
            """, usuarioID);

        LocalDateTime ahora = LocalDateTime.now();

        int pendientes = 0;
        int proximas = 0;
        int vencidas = 0;
        int completadas = 0;

        for (Map<String, Object> evaluacion : evaluaciones) {

            int intentosRealizados =
                ((Number) evaluacion.get("intentosRealizados")).intValue();

            int intentosFinalizados =
                ((Number) evaluacion.get("intentosFinalizados")).intValue();

            Object permitidosObj = evaluacion.get("intentosPermitidos");

            Integer intentosPermitidos = permitidosObj == null
                ? null
                : ((Number) permitidosObj).intValue();

            LocalDateTime inicio =
                convertirFecha(evaluacion.get("fechaInicio"));

            LocalDateTime fin =
                convertirFecha(evaluacion.get("fechaFin"));

            String estado;

            if (intentosFinalizados > 0) {

                estado = "COMPLETADA";
                completadas++;

            } else if (inicio != null && ahora.isBefore(inicio)) {

                estado = "PROXIMA";
                proximas++;

            } else if (fin != null && ahora.isAfter(fin)) {

                estado = "VENCIDA";
                vencidas++;

            } else {

                estado = "PENDIENTE";
                pendientes++;
            }

            boolean tieneIntentosDisponibles =
                intentosPermitidos == null
                || intentosRealizados < intentosPermitidos;

            boolean dentroDelPeriodo =
                (inicio == null || !ahora.isBefore(inicio))
                && (fin == null || !ahora.isAfter(fin));

            boolean disponible =
                "PENDIENTE".equals(estado)
                && tieneIntentosDisponibles
                && dentroDelPeriodo;

            evaluacion.put("estadoAgenda", estado);
            evaluacion.put("disponible", disponible);

            evaluacion.put(
                "intentosRestantes",
                intentosPermitidos == null
                    ? null
                    : Math.max(0, intentosPermitidos - intentosRealizados)
            );
        }

        Map<String, Object> resumen = new HashMap<>();

        resumen.put("total", evaluaciones.size());
        resumen.put("pendientes", pendientes);
        resumen.put("proximas", proximas);
        resumen.put("vencidas", vencidas);
        resumen.put("completadas", completadas);

        Map<String, Object> resultado = new HashMap<>();

        resultado.put("resumen", resumen);
        resultado.put("evaluaciones", evaluaciones);

        return resultado;
    }

    private void validarEstudiante(Long usuarioID) {

        Integer cantidad = jdbcTemplate.queryForObject("""
            SELECT COUNT(*)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'ESTUDIANTE'
              AND Estado = 'ACTIVO'
            """, Integer.class, usuarioID);

        if (cantidad == null || cantidad == 0) {
            throw new RuntimeException(
                "El estudiante no existe o no se encuentra activo."
            );
        }
    }

    private LocalDateTime convertirFecha(Object fecha) {

        if (fecha == null) {
            return null;
        }

        if (fecha instanceof Timestamp timestamp) {
            return timestamp.toLocalDateTime();
        }

        if (fecha instanceof LocalDateTime localDateTime) {
            return localDateTime;
        }

        return Timestamp.valueOf(fecha.toString()).toLocalDateTime();
    }
}
