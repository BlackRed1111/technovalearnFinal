
package com.technova.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EvaluacionEstudianteService {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private final CursoProgresoService cursoProgresoService;

    public EvaluacionEstudianteService(
            JdbcTemplate jdbcTemplate,
            ObjectMapper objectMapper,
            CursoProgresoService cursoProgresoService) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
        this.cursoProgresoService = cursoProgresoService;
    }

    // =====================================================
    // LISTAR EVALUACIONES PUBLICADAS
    // =====================================================

    public List<Map<String, Object>> listarEvaluaciones(
            Long usuarioID,
            Long cursoID) {

        validarEstudiante(usuarioID);
        Long inscripcionID = obtenerInscripcionID(usuarioID, cursoID);

        List<Map<String, Object>> evaluaciones = jdbcTemplate.queryForList("""
            SELECT
                E.EvaluacionID,
                E.CursoID,
                E.Titulo,
                E.Descripcion,
                E.TiempoLimiteMinutos,
                E.PuntajeMaximo,
                E.NotaMinima,
                E.FechaInicio,
                E.FechaFin,
                (
                    SELECT COUNT(*)
                    FROM Evaluaciones I
                    WHERE I.TipoRegistro = 'INTENTO'
                      AND I.EvaluacionPadreID = E.EvaluacionID
                      AND I.UsuarioID = ?
                      AND I.InscripcionID = ?
                ) AS IntentosRealizados,
                (
                    SELECT TOP 1 I.PuntajeObtenido
                    FROM Evaluaciones I
                    WHERE I.TipoRegistro = 'INTENTO'
                      AND I.EvaluacionPadreID = E.EvaluacionID
                      AND I.UsuarioID = ?
                      AND I.InscripcionID = ?
                      AND I.Estado = 'FINALIZADA'
                    ORDER BY I.FechaCreacion DESC
                ) AS UltimoPuntaje,
                (
                    SELECT MAX(I.PuntajeObtenido)
                    FROM Evaluaciones I
                    WHERE I.TipoRegistro = 'INTENTO'
                      AND I.EvaluacionPadreID = E.EvaluacionID
                      AND I.UsuarioID = ?
                      AND I.InscripcionID = ?
                      AND I.Estado = 'FINALIZADA'
                ) AS MejorPuntaje,
                (
                    SELECT TOP 1 I.FechaCreacion
                    FROM Evaluaciones I
                    WHERE I.TipoRegistro = 'INTENTO'
                      AND I.EvaluacionPadreID = E.EvaluacionID
                      AND I.UsuarioID = ?
                      AND I.InscripcionID = ?
                    ORDER BY I.FechaCreacion DESC
                ) AS FechaUltimoIntento
            FROM Evaluaciones E
            WHERE E.CursoID = ?
              AND E.TipoRegistro = 'EVALUACION'
              AND E.Estado = 'PUBLICADA'
            ORDER BY E.FechaCreacion DESC
            """,
            usuarioID, inscripcionID,
            usuarioID, inscripcionID,
            usuarioID, inscripcionID,
            usuarioID, inscripcionID,
            cursoID
        );

        LocalDateTime ahora = LocalDateTime.now();

        for (Map<String, Object> evaluacion : evaluaciones) {

            LocalDateTime inicio = convertirFecha(
                    evaluacion.get("FechaInicio")
            );

            LocalDateTime fin = convertirFecha(
                    evaluacion.get("FechaFin")
            );

            boolean dentroDelPeriodo =
                    (inicio == null || !ahora.isBefore(inicio))
                    && (fin == null || !ahora.isAfter(fin));

            evaluacion.put("IntentosRestantes", null);
            evaluacion.put("IntentosIlimitados", true);
            evaluacion.put("Disponible", dentroDelPeriodo);

            Object mejorPuntajeObjeto = evaluacion.get("MejorPuntaje");
            Object notaMinimaObjeto = evaluacion.get("NotaMinima");

            boolean aprobada = false;

            if (mejorPuntajeObjeto != null && notaMinimaObjeto != null) {
                BigDecimal mejorPuntaje = new BigDecimal(
                        mejorPuntajeObjeto.toString()
                );

                BigDecimal notaMinima = new BigDecimal(
                        notaMinimaObjeto.toString()
                );

                aprobada = mejorPuntaje.compareTo(notaMinima) >= 0;
            }

            evaluacion.put("Aprobada", aprobada);

            evaluacion.put(
                    "EstadoEvaluacion",
                    aprobada ? "APROBADA" : "PENDIENTE"
            );

            evaluacion.put(
                    "EstadoDisponibilidad",
                    dentroDelPeriodo ? "DISPONIBLE" : "FUERA_DE_FECHA"
            );
        }

        return evaluaciones;
    }

    // =====================================================
    // OBTENER PREGUNTAS DE UNA EVALUACIÓN
    // =====================================================

    public Map<String, Object> obtenerEvaluacion(
            Long usuarioID,
            Long cursoID,
            Long evaluacionID) {

        validarEstudiante(usuarioID);
        obtenerInscripcionID(usuarioID, cursoID);

        Map<String, Object> evaluacion = obtenerEvaluacionPublicada(
                cursoID,
                evaluacionID,
                false
        );

        JsonNode contenido = leerJSON(
                (String) evaluacion.get("ContenidoJSON")
        );

        JsonNode preguntasJSON = contenido.path("preguntas");

        List<Map<String, Object>> preguntas = new ArrayList<>();

        for (int i = 0; i < preguntasJSON.size(); i++) {
            JsonNode preguntaJSON = preguntasJSON.get(i);

            Map<String, Object> pregunta = new HashMap<>();
            pregunta.put("indice", i);
            pregunta.put(
                    "enunciado",
                    preguntaJSON.path("enunciado").asText()
            );

            List<String> opciones = new ArrayList<>();
            JsonNode opcionesJSON = preguntaJSON.path("opciones");

            for (JsonNode opcion : opcionesJSON) {
                opciones.add(opcion.asText());
            }

            pregunta.put("opciones", opciones);
            preguntas.add(pregunta);
        }

        Map<String, Object> resultado = new HashMap<>();
        resultado.put("evaluacionID", evaluacionID);
        resultado.put("titulo", evaluacion.get("Titulo"));
        resultado.put("descripcion", evaluacion.get("Descripcion"));
        resultado.put(
                "tiempoLimiteMinutos",
                evaluacion.get("TiempoLimiteMinutos")
        );
        resultado.put("puntajeMaximo", evaluacion.get("PuntajeMaximo"));
        resultado.put("preguntas", preguntas);

        return resultado;
    }

    // =====================================================
    // INICIAR O RECUPERAR INTENTO
    // =====================================================

    @Transactional
    public Map<String, Object> iniciarEvaluacion(
            Long usuarioID,
            Long cursoID,
            Long evaluacionID) {

        validarEstudiante(usuarioID);

        Long inscripcionID = obtenerInscripcionID(usuarioID, cursoID);

        Map<String, Object> evaluacion = obtenerEvaluacionPublicada(
                cursoID,
                evaluacionID,
                true
        );

        validarPeriodo(evaluacion);

        Integer tiempoLimite = evaluacion.get("TiempoLimiteMinutos") == null
                ? null
                : ((Number) evaluacion.get("TiempoLimiteMinutos")).intValue();

        JsonNode contenido = leerJSON(
                (String) evaluacion.get("ContenidoJSON")
        );

        int totalPreguntas = contenido.path("preguntas").size();

        if (totalPreguntas == 0) {
            throw new RuntimeException(
                    "La evaluación no contiene preguntas."
            );
        }

        BigDecimal puntajeMaximo = obtenerPuntajeMaximo(
                evaluacion.get("PuntajeMaximo"),
                totalPreguntas
        );

        BigDecimal notaMinima = evaluacion.get("NotaMinima") == null
                ? null
                : new BigDecimal(
                        evaluacion.get("NotaMinima").toString()
                );

        validarPuntajes(puntajeMaximo, notaMinima);

        List<Map<String, Object>> intentosActivos = jdbcTemplate.queryForList("""
            SELECT TOP 1
                EvaluacionID,
                FechaCreacion
            FROM Evaluaciones WITH (UPDLOCK, ROWLOCK)
            WHERE TipoRegistro = 'INTENTO'
              AND EvaluacionPadreID = ?
              AND InscripcionID = ?
              AND UsuarioID = ?
              AND Estado = 'EN_CURSO'
            ORDER BY FechaCreacion DESC
            """, evaluacionID, inscripcionID, usuarioID);

        if (!intentosActivos.isEmpty()) {
            Map<String, Object> intentoActivo = intentosActivos.get(0);

            Long intentoID = ((Number) intentoActivo.get("EvaluacionID"))
                    .longValue();

            Integer segundosRestantes = calcularSegundosRestantes(
                    intentoActivo.get("FechaCreacion"),
                    tiempoLimite
            );

            if (segundosRestantes == null || segundosRestantes > 0) {
                Map<String, Object> respuesta = new HashMap<>();
                respuesta.put("intentoID", intentoID);
                respuesta.put("tiempoLimiteMinutos", tiempoLimite);
                respuesta.put("segundosRestantes", segundosRestantes);
                respuesta.put("recuperado", true);
                respuesta.put("mensaje", "Se recuperó tu intento en curso.");

                return respuesta;
            }

            finalizarIntentoPorTiempo(
                    intentoID,
                    puntajeMaximo,
                    notaMinima
            );
        }

        // Los intentos son ilimitados.
        Long nuevoIntentoID = jdbcTemplate.queryForObject("""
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
            OUTPUT INSERTED.EvaluacionID
            VALUES (
                ?, 'INTENTO', ?, ?, ?, ?, NULL, NULL, NULL,
                NULL, NULL, ?, NULL, ?, 'EN_CURSO',
                NULL, NULL, SYSDATETIME()
            )
            """,
            Long.class,
            cursoID,
            evaluacionID,
            inscripcionID,
            usuarioID,
            evaluacion.get("Titulo"),
            puntajeMaximo,
            notaMinima
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("intentoID", nuevoIntentoID);
        respuesta.put("tiempoLimiteMinutos", tiempoLimite);
        respuesta.put(
                "segundosRestantes",
                tiempoLimite == null ? null : tiempoLimite * 60
        );
        respuesta.put("recuperado", false);
        respuesta.put("mensaje", "La evaluación ha comenzado.");

        return respuesta;
    }

    // =====================================================
    // ENVIAR Y CALIFICAR EVALUACIÓN
    // =====================================================

    @Transactional
    public Map<String, Object> enviarEvaluacion(
            Long usuarioID,
            Long cursoID,
            Long evaluacionID,
            Long intentoID,
            List<Map<String, Object>> respuestasEnviadas) {

        validarEstudiante(usuarioID);

        Long inscripcionID = obtenerInscripcionID(usuarioID, cursoID);

        Map<String, Object> evaluacion = obtenerEvaluacionPublicada(
                cursoID,
                evaluacionID,
                true
        );

        Map<String, Object> intento = jdbcTemplate.queryForMap("""
            SELECT *
            FROM Evaluaciones WITH (UPDLOCK, ROWLOCK)
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'INTENTO'
              AND EvaluacionPadreID = ?
              AND InscripcionID = ?
              AND UsuarioID = ?
            """,
            intentoID,
            cursoID,
            evaluacionID,
            inscripcionID,
            usuarioID
        );

        if (!"EN_CURSO".equals(intento.get("Estado"))) {
            throw new RuntimeException(
                    "Este intento ya fue enviado o finalizado."
            );
        }

        Integer tiempoLimite = evaluacion.get("TiempoLimiteMinutos") == null
                ? null
                : ((Number) evaluacion.get("TiempoLimiteMinutos")).intValue();

        Integer segundosRestantes = calcularSegundosRestantes(
                intento.get("FechaCreacion"),
                tiempoLimite
        );

        JsonNode contenido = leerJSON(
                (String) evaluacion.get("ContenidoJSON")
        );

        JsonNode preguntas = contenido.path("preguntas");

        int totalPreguntas = preguntas.size();

        BigDecimal puntajeMaximo = obtenerPuntajeMaximo(
                evaluacion.get("PuntajeMaximo"),
                totalPreguntas
        );

        BigDecimal notaMinima = evaluacion.get("NotaMinima") == null
                ? null
                : new BigDecimal(
                        evaluacion.get("NotaMinima").toString()
                );

        validarPuntajes(puntajeMaximo, notaMinima);

        if (segundosRestantes != null && segundosRestantes <= 0) {
            finalizarIntentoPorTiempo(
                    intentoID,
                    puntajeMaximo,
                    notaMinima
            );

            Map<String, Object> resultadoTiempo = new HashMap<>();
            resultadoTiempo.put("intentoID", intentoID);
            resultadoTiempo.put("titulo", evaluacion.get("Titulo"));
            resultadoTiempo.put("preguntasCorrectas", 0);
            resultadoTiempo.put("totalPreguntas", totalPreguntas);
            resultadoTiempo.put("puntajeObtenido", BigDecimal.ZERO);
            resultadoTiempo.put("puntajeMaximo", puntajeMaximo);
            resultadoTiempo.put("notaMinima", notaMinima);
            resultadoTiempo.put(
                    "aprobado",
                    notaMinima == null ? null : false
            );
            resultadoTiempo.put("tiempoAgotado", true);
            resultadoTiempo.put(
                    "mensaje",
                    "El tiempo terminó. La evaluación se cerró automáticamente."
            );

            return resultadoTiempo;
        }

        JsonNode respuestasCorrectasJSON =
                leerJSON((String) evaluacion.get("RespuestasJSON"))
                        .path("respuestas");

        Map<Integer, Integer> claveRespuestas = new HashMap<>();

        for (JsonNode respuesta : respuestasCorrectasJSON) {
            int pregunta = respuesta.path("pregunta").asInt(-1);
            int opcionCorrecta = respuesta.path("opcionCorrecta").asInt(-1);

            claveRespuestas.put(pregunta, opcionCorrecta);
        }

        List<Map<String, Object>> respuestas =
                respuestasEnviadas == null
                        ? new ArrayList<>()
                        : respuestasEnviadas;

        Set<Integer> preguntasRespondidas = new HashSet<>();
        List<Map<String, Object>> respuestasGuardadas = new ArrayList<>();

        int correctas = 0;

        for (Map<String, Object> respuesta : respuestas) {

            if (respuesta.get("pregunta") == null
                    || respuesta.get("opcionSeleccionada") == null) {
                throw new RuntimeException(
                        "Una respuesta enviada está incompleta."
                );
            }

            int indicePregunta = Integer.parseInt(
                    respuesta.get("pregunta").toString()
            );

            int indiceOpcion = Integer.parseInt(
                    respuesta.get("opcionSeleccionada").toString()
            );

            if (indicePregunta < 0 || indicePregunta >= totalPreguntas) {
                throw new RuntimeException(
                        "Se recibió una pregunta no válida."
                );
            }

            if (!preguntasRespondidas.add(indicePregunta)) {
                throw new RuntimeException(
                        "Se recibió más de una respuesta para la misma pregunta."
                );
            }

            JsonNode opciones = preguntas
                    .get(indicePregunta)
                    .path("opciones");

            if (indiceOpcion < 0 || indiceOpcion >= opciones.size()) {
                throw new RuntimeException(
                        "Se recibió una opción no válida."
                );
            }

            Map<String, Object> respuestaGuardada = new HashMap<>();
            respuestaGuardada.put("pregunta", indicePregunta);
            respuestaGuardada.put(
                    "opcionSeleccionada",
                    indiceOpcion
            );

            respuestasGuardadas.add(respuestaGuardada);

            if (claveRespuestas.getOrDefault(
                    indicePregunta,
                    -1
            ) == indiceOpcion) {
                correctas++;
            }
        }

        BigDecimal puntajeObtenido = BigDecimal.ZERO;

        if (totalPreguntas > 0) {
            puntajeObtenido = puntajeMaximo
                    .multiply(BigDecimal.valueOf(correctas))
                    .divide(
                            BigDecimal.valueOf(totalPreguntas),
                            2,
                            RoundingMode.HALF_UP
                    );
        }

        boolean aprobado = notaMinima != null
                && puntajeObtenido.compareTo(notaMinima) >= 0;

        String respuestasJSON;

        try {
            Map<String, Object> objetoRespuestas = new HashMap<>();
            objetoRespuestas.put("respuestas", respuestasGuardadas);

            respuestasJSON = objectMapper.writeValueAsString(
                    objetoRespuestas
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "No se pudieron procesar las respuestas."
            );
        }

        jdbcTemplate.update("""
            UPDATE Evaluaciones
            SET RespuestasJSON = ?,
                PuntajeMaximo = ?,
                PuntajeObtenido = ?,
                NotaMinima = ?,
                Estado = 'FINALIZADA'
            WHERE EvaluacionID = ?
              AND TipoRegistro = 'INTENTO'
              AND Estado = 'EN_CURSO'
            """,
            respuestasJSON,
            puntajeMaximo,
            puntajeObtenido,
            notaMinima,
            intentoID
        );

        // Actualizar el progreso del curso tras calificar.
        cursoProgresoService.recalcularProgreso(
                usuarioID,
                cursoID
        );

        Map<String, Object> resultado = new HashMap<>();
        resultado.put("intentoID", intentoID);
        resultado.put("titulo", evaluacion.get("Titulo"));
        resultado.put("preguntasCorrectas", correctas);
        resultado.put("totalPreguntas", totalPreguntas);
        resultado.put(
                "preguntasRespondidas",
                respuestasGuardadas.size()
        );
        resultado.put("puntajeObtenido", puntajeObtenido);
        resultado.put("puntajeMaximo", puntajeMaximo);
        resultado.put("notaMinima", notaMinima);
        resultado.put(
                "aprobado",
                notaMinima == null ? null : aprobado
        );
        resultado.put("tiempoAgotado", false);
        resultado.put(
                "mensaje",
                "Tu evaluación fue enviada y calificada correctamente."
        );

        return resultado;
    }

    // =====================================================
    // VALIDAR ESTUDIANTE
    // =====================================================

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

    // =====================================================
    // OBTENER INSCRIPCIÓN
    // =====================================================

    private Long obtenerInscripcionID(
            Long usuarioID,
            Long cursoID) {

        List<Long> inscripciones = jdbcTemplate.query("""
            SELECT InscripcionID
            FROM Inscripciones
            WHERE UsuarioID = ?
              AND CursoID = ?
              AND Estado IN ('ACTIVA', 'FINALIZADA')
            """,
            (rs, rowNum) -> rs.getLong("InscripcionID"),
            usuarioID,
            cursoID
        );

        if (inscripciones.isEmpty()) {
            throw new RuntimeException(
                    "No tienes una inscripción válida en este curso."
            );
        }

        return inscripciones.get(0);
    }

    // =====================================================
    // OBTENER EVALUACIÓN PUBLICADA
    // =====================================================

    private Map<String, Object> obtenerEvaluacionPublicada(
            Long cursoID,
            Long evaluacionID,
            boolean bloquear) {

        String bloqueo = bloquear
                ? " WITH (UPDLOCK, ROWLOCK) "
                : " ";

        List<Map<String, Object>> resultados = jdbcTemplate.queryForList("""
            SELECT
                EvaluacionID,
                CursoID,
                Titulo,
                Descripcion,
                ContenidoJSON,
                RespuestasJSON,
                TiempoLimiteMinutos,
                PuntajeMaximo,
                NotaMinima,
                FechaInicio,
                FechaFin
            FROM Evaluaciones
            """ + bloqueo + """
            WHERE EvaluacionID = ?
              AND CursoID = ?
              AND TipoRegistro = 'EVALUACION'
              AND Estado = 'PUBLICADA'
            """,
            evaluacionID,
            cursoID
        );

        if (resultados.isEmpty()) {
            throw new RuntimeException(
                    "La evaluación no existe o no está publicada."
            );
        }

        return resultados.get(0);
    }

    // =====================================================
    // VALIDAR PERIODO
    // =====================================================

    private void validarPeriodo(Map<String, Object> evaluacion) {

        LocalDateTime ahora = LocalDateTime.now();

        LocalDateTime inicio = convertirFecha(
                evaluacion.get("FechaInicio")
        );

        LocalDateTime fin = convertirFecha(
                evaluacion.get("FechaFin")
        );

        if (inicio != null && ahora.isBefore(inicio)) {
            throw new RuntimeException(
                    "La evaluación todavía no está disponible."
            );
        }

        if (fin != null && ahora.isAfter(fin)) {
            throw new RuntimeException(
                    "El plazo para resolver esta evaluación ha terminado."
            );
        }
    }

    // =====================================================
    // CONVERTIR FECHAS
    // =====================================================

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

        return Timestamp.valueOf(
                fecha.toString()
        ).toLocalDateTime();
    }

    // =====================================================
    // LEER JSON
    // =====================================================

    private JsonNode leerJSON(String json) {

        if (json == null || json.isBlank()) {
            throw new RuntimeException(
                    "La evaluación no tiene contenido válido."
            );
        }

        try {
            return objectMapper.readTree(json);
        } catch (Exception e) {
            throw new RuntimeException(
                    "No se pudo leer el contenido de la evaluación."
            );
        }
    }

    // =====================================================
    // OBTENER PUNTAJE MÁXIMO
    // =====================================================

    private BigDecimal obtenerPuntajeMaximo(
            Object puntajeConfigurado,
            int totalPreguntas) {

        if (puntajeConfigurado == null) {
            return BigDecimal.valueOf(totalPreguntas)
                    .setScale(2, RoundingMode.HALF_UP);
        }

        return new BigDecimal(
                puntajeConfigurado.toString()
        ).setScale(2, RoundingMode.HALF_UP);
    }

    // =====================================================
    // VALIDAR PUNTAJES
    // =====================================================

    private void validarPuntajes(
            BigDecimal puntajeMaximo,
            BigDecimal notaMinima) {

        if (puntajeMaximo.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException(
                    "El puntaje máximo no es válido."
            );
        }

        if (notaMinima != null
                && notaMinima.compareTo(puntajeMaximo) > 0) {
            throw new RuntimeException(
                    "La nota mínima supera el puntaje máximo de la evaluación."
            );
        }
    }

    // =====================================================
    // CALCULAR SEGUNDOS RESTANTES
    // =====================================================

    private Integer calcularSegundosRestantes(
            Object fechaInicio,
            Integer tiempoLimiteMinutos) {

        if (tiempoLimiteMinutos == null) {
            return null;
        }

        LocalDateTime inicio = convertirFecha(fechaInicio);

        if (inicio == null) {
            throw new RuntimeException(
                    "No se pudo determinar el inicio del intento."
            );
        }

        Integer segundosTranscurridos = jdbcTemplate.queryForObject("""
            SELECT DATEDIFF(SECOND, ?, SYSDATETIME())
            """,
            Integer.class,
            Timestamp.valueOf(inicio)
        );

        int duracionSegundos = tiempoLimiteMinutos * 60;

        int transcurridos = segundosTranscurridos == null
                ? 0
                : segundosTranscurridos;

        return Math.max(
                0,
                duracionSegundos - transcurridos
        );
    }

    // =====================================================
    // FINALIZAR INTENTO POR TIEMPO AGOTADO
    // =====================================================

    private void finalizarIntentoPorTiempo(
            Long intentoID,
            BigDecimal puntajeMaximo,
            BigDecimal notaMinima) {

        jdbcTemplate.update("""
            UPDATE Evaluaciones
            SET RespuestasJSON = '{"respuestas":[]}',
                PuntajeMaximo = ?,
                PuntajeObtenido = 0,
                NotaMinima = ?,
                Estado = 'FINALIZADA'
            WHERE EvaluacionID = ?
              AND TipoRegistro = 'INTENTO'
              AND Estado = 'EN_CURSO'
            """,
            puntajeMaximo,
            notaMinima,
            intentoID
        );
    }
}
