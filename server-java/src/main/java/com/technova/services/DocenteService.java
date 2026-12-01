
package com.technova.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocenteService {

    private final JdbcTemplate jdbcTemplate;

    public DocenteService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // =====================================================
    // VALIDAR DOCENTE
    // =====================================================

    private void validarDocente(Long usuarioId) {

        String sql = """
            SELECT COUNT(*)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'DOCENTE'
              AND Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sql,
            Integer.class,
            usuarioId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El docente no existe o su cuenta no está activa"
            );
        }
    }

    // =====================================================
    // DASHBOARD DEL DOCENTE
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerDashboard(Long usuarioId) {

        validarDocente(usuarioId);

        String sqlResumen = """
            SELECT
                COUNT(*) AS totalCursos,

                SUM(CASE
                    WHEN Estado = 'PUBLICADO' THEN 1
                    ELSE 0
                END) AS cursosPublicados,

                SUM(CASE
                    WHEN Estado = 'BORRADOR' THEN 1
                    ELSE 0
                END) AS cursosBorrador,

                SUM(CASE
                    WHEN Estado = 'RETIRADO' THEN 1
                    ELSE 0
                END) AS cursosRetirados

            FROM Cursos
            WHERE DocenteID = ?
            """;

        Map<String, Object> resumen =
                jdbcTemplate.queryForMap(sqlResumen, usuarioId);

        String sqlCursos = """
            SELECT
                c.CursoID AS CursoID,
                c.Nombre AS Nombre,
                c.Descripcion AS Descripcion,
                c.Categoria AS Categoria,
                c.ImagenURL AS ImagenURL,
                c.Estado AS Estado,
                c.FechaCreacion AS FechaCreacion,

                COUNT(i.InscripcionID) AS totalEstudiantes

            FROM Cursos c

            LEFT JOIN Inscripciones i
                ON c.CursoID = i.CursoID
                AND i.Estado IN ('ACTIVA', 'FINALIZADA')

            WHERE c.DocenteID = ?

            GROUP BY
                c.CursoID,
                c.Nombre,
                c.Descripcion,
                c.Categoria,
                c.ImagenURL,
                c.Estado,
                c.FechaCreacion

            ORDER BY c.FechaCreacion DESC
            """;

        List<Map<String, Object>> cursos =
                jdbcTemplate.queryForList(sqlCursos, usuarioId);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("resumen", resumen);
        respuesta.put("cursos", cursos);

        return respuesta;
    }

    // =====================================================
    // MIS ESTUDIANTES
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerEstudiantes(Long docenteId) {

        validarDocente(docenteId);

        String sql = """
            SELECT
                U.UsuarioID AS UsuarioID,
                U.Nombre AS NombreEstudiante,
                U.Correo AS Correo,
                U.Estado AS EstadoUsuario,

                C.CursoID AS CursoID,
                C.Nombre AS NombreCurso,
                C.Categoria AS CategoriaCurso,

                I.InscripcionID AS InscripcionID,
                I.Estado AS EstadoInscripcion,
                COALESCE(I.PorcentajeAvance, 0) AS PorcentajeAvance,
                I.FechaInscripcion AS FechaInscripcion,
                I.FechaFinalizacion AS FechaFinalizacion

            FROM Cursos C

            INNER JOIN Inscripciones I
                ON C.CursoID = I.CursoID

            INNER JOIN Usuarios U
                ON I.UsuarioID = U.UsuarioID

            WHERE C.DocenteID = ?
              AND I.Estado IN ('ACTIVA', 'FINALIZADA')
              AND U.Rol = 'ESTUDIANTE'

            ORDER BY
                C.Nombre ASC,
                U.Nombre ASC
            """;

        List<Map<String, Object>> estudiantes =
                jdbcTemplate.queryForList(sql, docenteId);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("totalEstudiantes", estudiantes.size());
        respuesta.put("estudiantes", estudiantes);

        return respuesta;
    }

    // =====================================================
    // SEGUIMIENTO ACADÉMICO
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerSeguimiento(Long docenteId) {

        validarDocente(docenteId);

        String sql = """
            SELECT
                U.UsuarioID AS UsuarioID,
                U.Nombre AS NombreEstudiante,
                U.Correo AS Correo,

                C.CursoID AS CursoID,
                C.Nombre AS NombreCurso,
                C.Categoria AS CategoriaCurso,

                I.InscripcionID AS InscripcionID,
                I.Estado AS EstadoInscripcion,

                COALESCE(I.PorcentajeAvance, 0)
                    AS PorcentajeAvance,

                I.FechaInscripcion AS FechaInscripcion,
                I.FechaFinalizacion AS FechaFinalizacion,

                COALESCE(TE.TotalEvaluaciones, 0)
                    AS TotalEvaluaciones,

                COALESCE(EA.EvaluacionesAprobadas, 0)
                    AS EvaluacionesAprobadas

            FROM Cursos C

            INNER JOIN Inscripciones I
                ON C.CursoID = I.CursoID

            INNER JOIN Usuarios U
                ON I.UsuarioID = U.UsuarioID

            OUTER APPLY (
                SELECT COUNT(*) AS TotalEvaluaciones
                FROM Evaluaciones E
                WHERE E.CursoID = C.CursoID
                  AND E.TipoRegistro = 'EVALUACION'
                  AND E.Estado = 'PUBLICADA'
                  AND E.NotaMinima IS NOT NULL
            ) TE

            OUTER APPLY (
                SELECT COUNT(*) AS EvaluacionesAprobadas
                FROM Evaluaciones E
                WHERE E.CursoID = C.CursoID
                  AND E.TipoRegistro = 'EVALUACION'
                  AND E.Estado = 'PUBLICADA'
                  AND E.NotaMinima IS NOT NULL

                  AND EXISTS (
                      SELECT 1
                      FROM Evaluaciones INTENTO
                      WHERE INTENTO.TipoRegistro = 'INTENTO'
                        AND INTENTO.EvaluacionPadreID = E.EvaluacionID
                        AND INTENTO.InscripcionID = I.InscripcionID
                        AND INTENTO.UsuarioID = I.UsuarioID
                        AND INTENTO.Estado = 'FINALIZADA'
                        AND INTENTO.PuntajeObtenido >= E.NotaMinima
                  )
            ) EA

            WHERE C.DocenteID = ?
              AND I.Estado IN ('ACTIVA', 'FINALIZADA')
              AND U.Rol = 'ESTUDIANTE'

            ORDER BY
                C.Nombre ASC,
                U.Nombre ASC
            """;

        List<Map<String, Object>> seguimiento =
                jdbcTemplate.queryForList(sql, docenteId);

        // =================================================
        // CALCULAR RESUMEN GENERAL
        // =================================================

        Set<Long> estudiantesUnicos = new HashSet<>();

        int totalActivos = 0;
        int totalFinalizados = 0;

        BigDecimal sumaAvance = BigDecimal.ZERO;

        for (Map<String, Object> fila : seguimiento) {

            Object usuarioID = fila.get("UsuarioID");

            if (usuarioID instanceof Number) {
                estudiantesUnicos.add(
                    ((Number) usuarioID).longValue()
                );
            }

            String estado = String.valueOf(
                fila.get("EstadoInscripcion")
            );

            if ("ACTIVA".equalsIgnoreCase(estado)) {
                totalActivos++;
            }

            if ("FINALIZADA".equalsIgnoreCase(estado)) {
                totalFinalizados++;
            }

            Object avance = fila.get("PorcentajeAvance");

            if (avance instanceof Number) {
                sumaAvance = sumaAvance.add(
                    BigDecimal.valueOf(
                        ((Number) avance).doubleValue()
                    )
                );
            }
        }

        BigDecimal promedioAvance = BigDecimal.ZERO;

        if (!seguimiento.isEmpty()) {
            promedioAvance = sumaAvance.divide(
                BigDecimal.valueOf(seguimiento.size()),
                2,
                RoundingMode.HALF_UP
            );
        }

        // =================================================
        // RESPUESTA
        // =================================================

        Map<String, Object> resumen = new HashMap<>();

        resumen.put(
            "totalEstudiantes",
            estudiantesUnicos.size()
        );

        resumen.put(
            "totalInscripciones",
            seguimiento.size()
        );

        resumen.put(
            "inscripcionesActivas",
            totalActivos
        );

        resumen.put(
            "inscripcionesFinalizadas",
            totalFinalizados
        );

        resumen.put(
            "promedioAvance",
            promedioAvance
        );

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("resumen", resumen);
        respuesta.put("seguimiento", seguimiento);

        return respuesta;
    }
}
