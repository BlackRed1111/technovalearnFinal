
package com.technova.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Service
public class CursoProgresoService {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private final CertificadoService certificadoService;

    public CursoProgresoService(
            JdbcTemplate jdbcTemplate,
            ObjectMapper objectMapper,
            CertificadoService certificadoService) {

        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
        this.certificadoService = certificadoService;
    }

    // =====================================================
    // MARCAR CONTENIDO COMO COMPLETADO
    // =====================================================

    @Transactional
    public Map<String, Object> marcarContenidoCompletado(
            Long usuarioID,
            Long cursoID,
            Long contenidoID) {

        validarInscripcion(usuarioID, cursoID);

        List<Map<String, Object>> contenidos = jdbcTemplate.queryForList("""
            SELECT ContenidoID, TipoContenido
            FROM Contenidos
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND Estado = 'ACTIVO'
              AND TipoContenido IN ('LECCION', 'ARCHIVO')
            """, contenidoID, cursoID);

        if (contenidos.isEmpty()) {
            throw new IllegalArgumentException(
                    "El contenido no existe o no pertenece a este curso."
            );
        }

        Map<String, Object> inscripcion = obtenerInscripcion(
                usuarioID,
                cursoID,
                true
        );

        ObjectNode progreso = leerProgreso(
                inscripcion.get("ProgresoJSON")
        );

        ArrayNode completados = obtenerContenidosCompletados(progreso);

        boolean yaCompletado = false;

        for (JsonNode item : completados) {
            if (item.asLong() == contenidoID) {
                yaCompletado = true;
                break;
            }
        }

        if (!yaCompletado) {
            completados.add(contenidoID);
        }

        progreso.set("contenidosCompletados", completados);

        try {
            jdbcTemplate.update("""
                UPDATE Inscripciones
                SET ProgresoJSON = ?
                WHERE UsuarioID = ?
                  AND CursoID = ?
                  AND Estado IN ('ACTIVA', 'FINALIZADA')
                """,
                objectMapper.writeValueAsString(progreso),
                usuarioID,
                cursoID
            );
        } catch (Exception e) {
            throw new RuntimeException(
                    "No se pudo guardar el progreso del curso.",
                    e
            );
        }

        return recalcularProgreso(usuarioID, cursoID);
    }

    // =====================================================
    // RECALCULAR PROGRESO DEL CURSO
    // =====================================================

    @Transactional
    public Map<String, Object> recalcularProgreso(
            Long usuarioID,
            Long cursoID) {

        Map<String, Object> inscripcion = obtenerInscripcion(
                usuarioID,
                cursoID,
                true
        );

        ObjectNode progreso = leerProgreso(
                inscripcion.get("ProgresoJSON")
        );

        ArrayNode contenidosCompletados =
                obtenerContenidosCompletados(progreso);

        Set<Long> idsRegistrados = new HashSet<>();

        for (JsonNode item : contenidosCompletados) {
            if (item.canConvertToLong()) {
                idsRegistrados.add(item.asLong());
            }
        }

        // Obtener todos los contenidos obligatorios activos.
        List<Long> contenidosObligatorios = jdbcTemplate.query("""
            SELECT ContenidoID
            FROM Contenidos
            WHERE CursoID = ?
              AND Estado = 'ACTIVO'
              AND TipoContenido IN ('LECCION', 'ARCHIVO')
            """,
            (rs, rowNum) -> rs.getLong("ContenidoID"),
            cursoID
        );

        // Solo cuentan los elementos que todavía pertenecen
        // al curso y permanecen activos.
        Set<Long> contenidosActivos = new HashSet<>(
                contenidosObligatorios
        );

        idsRegistrados.retainAll(contenidosActivos);

        int contenidosCompletadosCount = idsRegistrados.size();
        int totalContenidos = contenidosObligatorios.size();

        // Evaluaciones obligatorias publicadas.
        Integer totalEvaluaciones = jdbcTemplate.queryForObject("""
            SELECT COUNT(*)
            FROM Evaluaciones
            WHERE CursoID = ?
              AND TipoRegistro = 'EVALUACION'
              AND Estado = 'PUBLICADA'
              AND NotaMinima IS NOT NULL
            """,
            Integer.class,
            cursoID
        );

        // Una evaluación se considera aprobada si existe
        // al menos un intento con nota igual o superior
        // a la nota mínima configurada.
        Integer evaluacionesAprobadas = jdbcTemplate.queryForObject("""
            SELECT COUNT(*)
            FROM Evaluaciones E
            WHERE E.CursoID = ?
              AND E.TipoRegistro = 'EVALUACION'
              AND E.Estado = 'PUBLICADA'
              AND E.NotaMinima IS NOT NULL
              AND EXISTS (
                  SELECT 1
                  FROM Evaluaciones I
                  WHERE I.TipoRegistro = 'INTENTO'
                    AND I.EvaluacionPadreID = E.EvaluacionID
                    AND I.InscripcionID = ?
                    AND I.UsuarioID = ?
                    AND I.Estado = 'FINALIZADA'
                    AND I.PuntajeObtenido >= E.NotaMinima
              )
            """,
            Integer.class,
            cursoID,
            inscripcion.get("InscripcionID"),
            usuarioID
        );

        int cantidadEvaluaciones = totalEvaluaciones == null
                ? 0 : totalEvaluaciones;

        int cantidadAprobadas = evaluacionesAprobadas == null
                ? 0 : evaluacionesAprobadas;

        int totalActividades =
                totalContenidos + cantidadEvaluaciones;

        int actividadesCompletadas =
                contenidosCompletadosCount + cantidadAprobadas;

        BigDecimal porcentaje = BigDecimal.ZERO;

        if (totalActividades > 0) {
            porcentaje = BigDecimal.valueOf(actividadesCompletadas)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(
                            BigDecimal.valueOf(totalActividades),
                            2,
                            RoundingMode.HALF_UP
                    );
        }

        boolean finalizado =
                totalActividades > 0
                && actividadesCompletadas == totalActividades;

        String estado = finalizado ? "FINALIZADA" : "ACTIVA";

        // Guardar porcentaje y estado de inscripción.
        jdbcTemplate.update("""
            UPDATE Inscripciones
            SET PorcentajeAvance = ?,
                Estado = ?,
                FechaFinalizacion = CASE
                    WHEN ? = 'FINALIZADA'
                        THEN COALESCE(FechaFinalizacion, SYSDATETIME())
                    ELSE NULL
                END,
                ProgresoJSON = ?
            WHERE InscripcionID = ?
            """,
            porcentaje,
            estado,
            estado,
            serializarProgreso(
                    progreso,
                    idsRegistrados
            ),
            inscripcion.get("InscripcionID")
        );

        // =================================================
        // EMITIR CERTIFICADO AUTOMÁTICAMENTE
        // =================================================

        Long certificadoID = null;

        if (finalizado) {
            certificadoID = certificadoService.emitirSiCorresponde(
                    usuarioID,
                    cursoID,
                    ((Number) inscripcion.get("InscripcionID")).longValue()
            );
        }

        Map<String, Object> resultado = new HashMap<>();

        resultado.put("cursoID", cursoID);
        resultado.put("porcentajeAvance", porcentaje);
        resultado.put("estadoInscripcion", estado);
        resultado.put("totalActividades", totalActividades);
        resultado.put("actividadesCompletadas", actividadesCompletadas);
        resultado.put("totalContenidos", totalContenidos);
        resultado.put("contenidosCompletados", contenidosCompletadosCount);
        resultado.put("totalEvaluaciones", cantidadEvaluaciones);
        resultado.put("evaluacionesAprobadas", cantidadAprobadas);
        resultado.put("cursoFinalizado", finalizado);

        resultado.put(
                "certificadoGenerado",
                certificadoID != null
        );

        resultado.put("certificadoID", certificadoID);

        List<Long> idsOrdenados = new ArrayList<>(idsRegistrados);
        resultado.put("contenidosCompletadosIDs", idsOrdenados);

        return resultado;
    }

    // =====================================================
    // OBTENER INSCRIPCIÓN
    // =====================================================

    private Map<String, Object> obtenerInscripcion(
            Long usuarioID,
            Long cursoID,
            boolean bloquear) {

        String bloqueo = bloquear
                ? " WITH (UPDLOCK, ROWLOCK) "
                : " ";

        List<Map<String, Object>> resultados =
                jdbcTemplate.queryForList("""
                    SELECT
                        InscripcionID,
                        ProgresoJSON,
                        PorcentajeAvance,
                        Estado
                    FROM Inscripciones
                    """ + bloqueo + """
                    WHERE UsuarioID = ?
                      AND CursoID = ?
                      AND Estado IN ('ACTIVA', 'FINALIZADA')
                    """,
                    usuarioID,
                    cursoID
                );

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                    "No tienes una inscripción válida en este curso."
            );
        }

        return resultados.get(0);
    }

    private void validarInscripcion(
            Long usuarioID,
            Long cursoID) {

        Integer cantidad = jdbcTemplate.queryForObject("""
            SELECT COUNT(*)
            FROM Inscripciones
            WHERE UsuarioID = ?
              AND CursoID = ?
              AND Estado IN ('ACTIVA', 'FINALIZADA')
            """,
            Integer.class,
            usuarioID,
            cursoID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "No tienes una inscripción válida en este curso."
            );
        }
    }

    // =====================================================
    // MANEJO DE PROGRESO JSON
    // =====================================================

    private ObjectNode leerProgreso(Object valor) {

        if (valor != null) {
            try {
                JsonNode nodo = objectMapper.readTree(
                        valor.toString()
                );

                if (nodo != null && nodo.isObject()) {
                    return (ObjectNode) nodo;
                }
            } catch (Exception ignored) {
                // Se inicializa una estructura válida.
            }
        }

        return objectMapper.createObjectNode();
    }

    private ArrayNode obtenerContenidosCompletados(
            ObjectNode progreso) {

        JsonNode nodo = progreso.get("contenidosCompletados");

        if (nodo instanceof ArrayNode array) {
            return array;
        }

        ArrayNode nuevo = objectMapper.createArrayNode();
        progreso.set("contenidosCompletados", nuevo);

        return nuevo;
    }

    private String serializarProgreso(
            ObjectNode progreso,
            Set<Long> ids) {

        ArrayNode array = objectMapper.createArrayNode();

        for (Long id : ids) {
            array.add(id);
        }

        progreso.set("contenidosCompletados", array);

        try {
            return objectMapper.writeValueAsString(progreso);
        } catch (Exception e) {
            throw new RuntimeException(
                    "No se pudo procesar el progreso del curso.",
                    e
            );
        }
    }
}
