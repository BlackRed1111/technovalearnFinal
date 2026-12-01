
package com.technova.services;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EstudianteService {

    private final JdbcTemplate jdbcTemplate;
    private final CursoProgresoService cursoProgresoService;
    private final ObjectMapper objectMapper;

    public EstudianteService(
            JdbcTemplate jdbcTemplate,
            CursoProgresoService cursoProgresoService,
            ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.cursoProgresoService = cursoProgresoService;
        this.objectMapper = objectMapper;
    }

    // =====================================================
    // DASHBOARD DEL ESTUDIANTE
    // =====================================================

    @Transactional
    public Map<String, Object> obtenerDashboard(Long usuarioID) {

        validarEstudiante(usuarioID);
        actualizarProgresoDeCursosInscritos(usuarioID);

        String sql = """
            SELECT
                I.InscripcionID AS InscripcionID,
                C.CursoID AS CursoID,
                C.Nombre AS NombreCurso,
                C.ImagenURL AS ImagenURL,
                C.Categoria AS Categoria,
                C.Descripcion AS Descripcion,
                I.Estado AS EstadoInscripcion,
                COALESCE(I.PorcentajeAvance, 0) AS PorcentajeAvance
            FROM Inscripciones I
            INNER JOIN Cursos C
                ON I.CursoID = C.CursoID
            WHERE I.UsuarioID = ?
              AND I.Estado IN ('ACTIVA', 'FINALIZADA')
            ORDER BY I.FechaInscripcion DESC
            """;

        List<Map<String, Object>> cursos =
                jdbcTemplate.queryForList(sql, usuarioID);

        long totalCursos = cursos.size();

        long cursosActivos = cursos.stream()
                .filter(c -> "ACTIVA".equalsIgnoreCase(
                        String.valueOf(c.get("EstadoInscripcion"))))
                .count();

        long cursosFinalizados = cursos.stream()
                .filter(c -> "FINALIZADA".equalsIgnoreCase(
                        String.valueOf(c.get("EstadoInscripcion"))))
                .count();

        double avancePromedio = cursos.stream()
                .mapToDouble(c -> {
                    Object valor = c.get("PorcentajeAvance");
                    return valor instanceof Number
                            ? ((Number) valor).doubleValue()
                            : 0;
                })
                .average()
                .orElse(0);

        Map<String, Object> resumen = new HashMap<>();
        resumen.put("totalCursos", totalCursos);
        resumen.put("cursosActivos", cursosActivos);
        resumen.put("cursosFinalizados", cursosFinalizados);
        resumen.put("avancePromedio", avancePromedio);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("resumen", resumen);
        respuesta.put("cursos", cursos);

        return respuesta;
    }

    // =====================================================
    // VALIDAR ESTUDIANTE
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
                sql,
                Integer.class,
                usuarioID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "El estudiante no existe o no se encuentra activo."
            );
        }
    }

    // =====================================================
    // VALIDAR INSCRIPCIÓN DEL ESTUDIANTE
    // =====================================================

    private void validarInscripcionCurso(
            Long usuarioID,
            Long cursoID) {

        validarEstudiante(usuarioID);

        String sql = """
            SELECT COUNT(1)
            FROM Inscripciones
            WHERE UsuarioID = ?
              AND CursoID = ?
              AND Estado IN ('ACTIVA', 'FINALIZADA')
            """;

        Integer cantidad = jdbcTemplate.queryForObject(
                sql,
                Integer.class,
                usuarioID,
                cursoID
        );

        if (cantidad == null || cantidad == 0) {
            throw new IllegalArgumentException(
                    "No tienes una inscripción activa o finalizada en este curso."
            );
        }
    }

    // =====================================================
    // ACTUALIZAR PROGRESO DE TODOS LOS CURSOS INSCRITOS
    // =====================================================

    private void actualizarProgresoDeCursosInscritos(Long usuarioID) {

        List<Long> cursos = jdbcTemplate.query("""
            SELECT CursoID
            FROM Inscripciones
            WHERE UsuarioID = ?
              AND Estado IN ('ACTIVA', 'FINALIZADA')
            """,
            (rs, rowNum) -> rs.getLong("CursoID"),
            usuarioID
        );

        for (Long cursoID : cursos) {
            cursoProgresoService.recalcularProgreso(
                    usuarioID,
                    cursoID
            );
        }
    }

    // =====================================================
    // LISTAR CURSOS DISPONIBLES
    // =====================================================

    @Transactional
    public Map<String, Object> obtenerCursosDisponibles(Long usuarioID) {

        validarEstudiante(usuarioID);
        actualizarProgresoDeCursosInscritos(usuarioID);

        String sql = """
            SELECT
                C.CursoID AS CursoID,
                C.Nombre AS NombreCurso,
                C.Descripcion AS Descripcion,
                C.Categoria AS Categoria,
                C.ImagenURL AS ImagenURL,
                C.FechaPublicacion AS FechaPublicacion,
                D.Nombre AS NombreDocente,
                I.InscripcionID AS InscripcionID,
                I.Estado AS EstadoInscripcion,
                COALESCE(I.PorcentajeAvance, 0) AS PorcentajeAvance
            FROM Cursos C
            INNER JOIN Usuarios D
                ON C.DocenteID = D.UsuarioID
            LEFT JOIN Inscripciones I
                ON I.CursoID = C.CursoID
               AND I.UsuarioID = ?
            WHERE C.Estado = 'PUBLICADO'
              AND C.Acceso = 'PUBLICO'
            ORDER BY C.FechaPublicacion DESC
            """;

        List<Map<String, Object>> cursos =
                jdbcTemplate.queryForList(sql, usuarioID);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("totalCursos", cursos.size());
        respuesta.put("cursos", cursos);

        return respuesta;
    }

    // =====================================================
    // INSCRIBIR ESTUDIANTE EN UN CURSO
    // =====================================================

    @Transactional
    public Map<String, Object> inscribirseEnCurso(
            Long usuarioID,
            Long cursoID) {

        validarEstudiante(usuarioID);

        String sqlCurso = """
            SELECT COUNT(1)
            FROM Cursos
            WHERE CursoID = ?
              AND Estado = 'PUBLICADO'
              AND Acceso = 'PUBLICO'
            """;

        Integer cursoExiste = jdbcTemplate.queryForObject(
                sqlCurso,
                Integer.class,
                cursoID
        );

        if (cursoExiste == null || cursoExiste == 0) {
            throw new IllegalArgumentException(
                    "El curso no existe, no está publicado o no está disponible públicamente."
            );
        }

        String sqlInscripcion = """
            SELECT InscripcionID, Estado
            FROM Inscripciones
            WHERE UsuarioID = ?
              AND CursoID = ?
            """;

        List<Map<String, Object>> inscripciones =
                jdbcTemplate.queryForList(
                        sqlInscripcion,
                        usuarioID,
                        cursoID
                );

        if (inscripciones.isEmpty()) {

            String sqlInsertar = """
                INSERT INTO Inscripciones (
                    UsuarioID,
                    CursoID,
                    Estado,
                    FechaInscripcion,
                    PorcentajeAvance
                )
                VALUES (?, ?, 'ACTIVA', SYSDATETIME(), 0)
                """;

            try {
                jdbcTemplate.update(
                        sqlInsertar,
                        usuarioID,
                        cursoID
                );
            } catch (DataIntegrityViolationException e) {
                throw new IllegalArgumentException(
                        "Ya existe una inscripción para este curso."
                );
            }

            Map<String, Object> respuesta = new HashMap<>();
            respuesta.put("success", true);
            respuesta.put("message", "Te has inscrito correctamente en el curso.");
            respuesta.put("estado", "ACTIVA");

            return respuesta;
        }

        Map<String, Object> inscripcion = inscripciones.get(0);
        String estado = String.valueOf(inscripcion.get("Estado"));

        if ("CANCELADA".equalsIgnoreCase(estado)) {

            String sqlReactivar = """
                UPDATE Inscripciones
                SET Estado = 'ACTIVA',
                    FechaInscripcion = SYSDATETIME(),
                    FechaFinalizacion = NULL
                WHERE UsuarioID = ?
                  AND CursoID = ?
                  AND Estado = 'CANCELADA'
                """;

            jdbcTemplate.update(
                    sqlReactivar,
                    usuarioID,
                    cursoID
            );

            Map<String, Object> respuesta = new HashMap<>();
            respuesta.put("success", true);
            respuesta.put("message", "Tu inscripción ha sido reactivada correctamente.");
            respuesta.put("estado", "ACTIVA");

            return respuesta;
        }

        if ("ACTIVA".equalsIgnoreCase(estado)) {
            throw new IllegalArgumentException(
                    "Ya estás inscrito en este curso."
            );
        }

        if ("FINALIZADA".equalsIgnoreCase(estado)) {
            throw new IllegalArgumentException(
                    "Ya has finalizado este curso."
            );
        }

        throw new IllegalArgumentException(
                "No se pudo completar la inscripción."
        );
    }

    // =====================================================
    // OBTENER MÓDULOS, LECCIONES Y ARCHIVOS DEL CURSO
    // =====================================================

    @Transactional
    public Map<String, Object> obtenerContenidosCurso(
            Long usuarioID,
            Long cursoID) {

        validarInscripcionCurso(usuarioID, cursoID);

        Map<String, Object> progreso =
                cursoProgresoService.recalcularProgreso(
                        usuarioID,
                        cursoID
                );

        String sqlCurso = """
            SELECT
                CursoID AS CursoID,
                Nombre AS NombreCurso,
                Descripcion AS Descripcion,
                Categoria AS Categoria,
                ImagenURL AS ImagenURL
            FROM Cursos
            WHERE CursoID = ?
            """;

        List<Map<String, Object>> cursos =
                jdbcTemplate.queryForList(sqlCurso, cursoID);

        if (cursos.isEmpty()) {
            throw new IllegalArgumentException(
                    "El curso solicitado no existe."
            );
        }

        String sqlContenidos = """
            SELECT
                ContenidoID AS ContenidoID,
                CursoID AS CursoID,
                ContenidoPadreID AS ContenidoPadreID,
                TipoContenido AS TipoContenido,
                Titulo AS Titulo,
                Descripcion AS Descripcion,
                TextoContenido AS TextoContenido,
                NombreArchivo AS NombreArchivo,
                ArchivoURL AS ArchivoURL,
                TipoArchivo AS TipoArchivo,
                TamanoArchivo AS TamanoArchivo,
                Orden AS Orden,
                FechaCreacion AS FechaCreacion
            FROM Contenidos
            WHERE CursoID = ?
              AND Estado = 'ACTIVO'
            ORDER BY
                CASE TipoContenido
                    WHEN 'MODULO' THEN 1
                    WHEN 'LECCION' THEN 2
                    WHEN 'ARCHIVO' THEN 3
                    ELSE 4
                END,
                ISNULL(ContenidoPadreID, 0),
                Orden,
                ContenidoID
            """;

        List<Map<String, Object>> contenidos =
                jdbcTemplate.queryForList(
                        sqlContenidos,
                        cursoID
                );

        Set<Long> idsCompletados = obtenerIdsCompletados(progreso);

        for (Map<String, Object> contenido : contenidos) {

            String tipo = String.valueOf(
                    contenido.get("TipoContenido")
            );

            Object idObjeto = contenido.get("ContenidoID");

            Long contenidoID = idObjeto instanceof Number
                    ? ((Number) idObjeto).longValue()
                    : Long.parseLong(idObjeto.toString());

            boolean esActividad =
                    "LECCION".equalsIgnoreCase(tipo)
                    || "ARCHIVO".equalsIgnoreCase(tipo);

            contenido.put(
                    "Completado",
                    esActividad && idsCompletados.contains(contenidoID)
            );
        }

Map<String, Object> curso = new HashMap<>(cursos.get(0));

curso.put(
        "PorcentajeAvance",
        progreso.get("porcentajeAvance")
);

curso.put(
        "EstadoInscripcion",
        progreso.get("estadoInscripcion")
);

Map<String, Object> respuesta = new HashMap<>();
respuesta.put("success", true);
respuesta.put("curso", curso);
respuesta.put("contenidos", contenidos);
        respuesta.put("progreso", progreso);
        respuesta.put(
                "porcentajeAvance",
                progreso.get("porcentajeAvance")
        );
        respuesta.put(
                "cursoFinalizado",
                progreso.get("cursoFinalizado")
        );

        return respuesta;
    }

    // =====================================================
    // OBTENER IDENTIFICADORES DE CONTENIDOS COMPLETADOS
    // =====================================================

    private Set<Long> obtenerIdsCompletados(
            Map<String, Object> progreso) {

        Set<Long> ids = new HashSet<>();

        Object valor = progreso.get("contenidosCompletadosIDs");

        if (valor instanceof List<?> lista) {
            for (Object item : lista) {
                if (item instanceof Number numero) {
                    ids.add(numero.longValue());
                }
            }
        }

        return ids;
    }

    // =====================================================
    // DESCARGAR ARCHIVO DEL CURSO
    // =====================================================

    @Transactional(readOnly = true)
    public Map<String, Object> descargarArchivoCurso(
            Long usuarioID,
            Long cursoID,
            Long archivoID) {

        validarInscripcionCurso(usuarioID, cursoID);

        String sql = """
            SELECT
                ContenidoID AS ContenidoID,
                CursoID AS CursoID,
                ContenidoPadreID AS ContenidoPadreID,
                NombreArchivo AS NombreArchivo,
                TipoArchivo AS TipoArchivo,
                TamanoArchivo AS TamanoArchivo,
                ArchivoContenido AS ArchivoContenido
            FROM Contenidos
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND TipoContenido = 'ARCHIVO'
              AND Estado = 'ACTIVO'
            """;

        List<Map<String, Object>> resultados =
                jdbcTemplate.queryForList(
                        sql,
                        archivoID,
                        cursoID
                );

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                    "El archivo no existe o no pertenece a este curso."
            );
        }

        Map<String, Object> archivo = resultados.get(0);

        if (archivo.get("ArchivoContenido") == null) {
            throw new IllegalArgumentException(
                    "El archivo no tiene contenido almacenado."
            );
        }

        return archivo;
    }
}
