
package com.technova.services;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.technova.dto.ContenidoDTO;

@Service
public class ContenidoService {

    private static final long TAMANO_MAXIMO_ARCHIVO = 10L * 1024 * 1024;

    private static final List<String> EXTENSIONES_PERMITIDAS = List.of(
        "pdf",
        "doc",
        "docx",
        "ppt",
        "pptx",
        "jpg",
        "jpeg",
        "png",
        "webp"
    );

    private final JdbcTemplate jdbcTemplate;

    public ContenidoService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private void validarDocenteYCurso(Long docenteId, Long cursoId) {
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

    private String validarTipo(String tipo) {
        if (tipo == null || tipo.isBlank()) {
            throw new IllegalArgumentException(
                "El tipo de contenido es obligatorio"
            );
        }

        String tipoNormalizado = tipo.trim().toUpperCase(Locale.ROOT);

        if (!tipoNormalizado.equals("MODULO")
                && !tipoNormalizado.equals("LECCION")
                && !tipoNormalizado.equals("ARCHIVO")) {
            throw new IllegalArgumentException(
                "El tipo debe ser MODULO, LECCION o ARCHIVO"
            );
        }

        return tipoNormalizado;
    }

    private void validarOrden(Integer orden) {
        if (orden != null && orden <= 0) {
            throw new IllegalArgumentException(
                "El orden debe ser mayor que cero"
            );
        }
    }

    private void validarTamano(Long tamano) {
        if (tamano != null && tamano < 0) {
            throw new IllegalArgumentException(
                "El tamaño del archivo no puede ser negativo"
            );
        }
    }

    private void validarPadre(
            Long cursoId,
            Long padreId,
            String tipoContenido,
            Long contenidoId) {

        if (tipoContenido.equals("MODULO")) {
            if (padreId != null) {
                throw new IllegalArgumentException(
                    "Un módulo no puede tener un contenido padre"
                );
            }
            return;
        }

        if (padreId == null) {
            throw new IllegalArgumentException(
                tipoContenido.equals("LECCION")
                    ? "Una lección debe pertenecer a un módulo"
                    : "Un archivo debe pertenecer a un módulo o una lección"
            );
        }

        if (contenidoId != null && contenidoId.equals(padreId)) {
            throw new IllegalArgumentException(
                "Un contenido no puede ser su propio padre"
            );
        }

        String sql = """
            SELECT TipoContenido
            FROM Contenidos
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND Estado = 'ACTIVO'
            """;

        List<String> tiposPadre = jdbcTemplate.query(
            sql,
            (rs, rowNum) -> rs.getString("TipoContenido"),
            padreId,
            cursoId
        );

        if (tiposPadre.isEmpty()) {
            throw new IllegalArgumentException(
                "El contenido padre no existe, está inactivo o pertenece a otro curso"
            );
        }

        String tipoPadre = tiposPadre.get(0);

        if (tipoContenido.equals("LECCION")
                && !tipoPadre.equals("MODULO")) {
            throw new IllegalArgumentException(
                "Una lección solamente puede pertenecer a un módulo"
            );
        }

        if (tipoContenido.equals("ARCHIVO")
                && !tipoPadre.equals("MODULO")
                && !tipoPadre.equals("LECCION")) {
            throw new IllegalArgumentException(
                "Un archivo debe pertenecer a un módulo o una lección"
            );
        }
    }

    private String obtenerNombreArchivo(MultipartFile archivo) {
        String nombre = archivo.getOriginalFilename();

        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException(
                "El archivo debe tener un nombre válido"
            );
        }

        // Evita conservar rutas enviadas por el cliente.
        nombre = nombre.replace("\\", "/");
        nombre = nombre.substring(nombre.lastIndexOf('/') + 1).trim();

        if (nombre.isBlank() || nombre.length() > 255) {
            throw new IllegalArgumentException(
                "El nombre del archivo no es válido o supera los 255 caracteres"
            );
        }

        return nombre;
    }

    private String validarExtension(String nombreArchivo) {
        int punto = nombreArchivo.lastIndexOf('.');

        if (punto < 0 || punto == nombreArchivo.length() - 1) {
            throw new IllegalArgumentException(
                "El archivo debe tener una extensión válida"
            );
        }

        String extension = nombreArchivo
            .substring(punto + 1)
            .toLowerCase(Locale.ROOT);

        if (!EXTENSIONES_PERMITIDAS.contains(extension)) {
            throw new IllegalArgumentException(
                "Formato no permitido. Utiliza PDF, Word, PowerPoint o imágenes JPG, PNG y WEBP"
            );
        }

        return extension;
    }

    @Transactional
    public Map<String, Object> crearContenido(
            Long cursoId,
            Long docenteId,
            ContenidoDTO datos) {

        validarDocenteYCurso(docenteId, cursoId);

        String tipo = validarTipo(datos.getTipoContenido());

        if (datos.getTitulo() == null || datos.getTitulo().isBlank()) {
            throw new IllegalArgumentException(
                "El título del contenido es obligatorio"
            );
        }

        validarOrden(datos.getOrden());
        validarTamano(datos.getTamanoArchivo());

        validarPadre(
            cursoId,
            datos.getContenidoPadreID(),
            tipo,
            null
        );

        int orden = datos.getOrden() == null ? 1 : datos.getOrden();

        String sql = """
            INSERT INTO Contenidos (
                CursoID,
                ContenidoPadreID,
                TipoContenido,
                Titulo,
                Descripcion,
                TextoContenido,
                ArchivoURL,
                NombreArchivo,
                TipoArchivo,
                TamanoArchivo,
                Orden,
                Estado
            )
            OUTPUT
                INSERTED.ContenidoID,
                INSERTED.CursoID,
                INSERTED.ContenidoPadreID,
                INSERTED.TipoContenido,
                INSERTED.Titulo,
                INSERTED.Descripcion,
                INSERTED.TextoContenido,
                INSERTED.ArchivoURL,
                INSERTED.NombreArchivo,
                INSERTED.TipoArchivo,
                INSERTED.TamanoArchivo,
                INSERTED.Orden,
                INSERTED.Estado,
                INSERTED.FechaCreacion
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVO')
            """;

        Map<String, Object> contenido = jdbcTemplate.queryForMap(
            sql,
            cursoId,
            datos.getContenidoPadreID(),
            tipo,
            datos.getTitulo().trim(),
            datos.getDescripcion(),
            datos.getTextoContenido(),
            datos.getArchivoURL(),
            datos.getNombreArchivo(),
            datos.getTipoArchivo(),
            datos.getTamanoArchivo(),
            orden
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Contenido creado correctamente");
        respuesta.put("contenido", contenido);

        return respuesta;
    }

    @Transactional
    public Map<String, Object> subirArchivo(
            Long cursoId,
            Long docenteId,
            Long contenidoPadreId,
            MultipartFile archivo) {

        validarDocenteYCurso(docenteId, cursoId);

        if (archivo == null || archivo.isEmpty()) {
            throw new IllegalArgumentException(
                "Debes seleccionar un archivo"
            );
        }

        if (archivo.getSize() > TAMANO_MAXIMO_ARCHIVO) {
            throw new IllegalArgumentException(
                "El archivo supera el límite permitido de 10 MB"
            );
        }

        String nombreArchivo = obtenerNombreArchivo(archivo);
        validarExtension(nombreArchivo);

        validarPadre(
            cursoId,
            contenidoPadreId,
            "ARCHIVO",
            null
        );

        byte[] contenidoArchivo;

        try {
            contenidoArchivo = archivo.getBytes();
        } catch (IOException e) {
            throw new IllegalArgumentException(
                "No se pudo leer el archivo seleccionado"
            );
        }

        String tipoArchivo = archivo.getContentType();

        if (tipoArchivo == null || tipoArchivo.isBlank()) {
            tipoArchivo = "application/octet-stream";
        }

        Integer siguienteOrden = jdbcTemplate.queryForObject(
            """
            SELECT ISNULL(MAX(Orden), 0) + 1
            FROM Contenidos
            WHERE ContenidoPadreID = ?
              AND TipoContenido = 'ARCHIVO'
              AND Estado = 'ACTIVO'
            """,
            Integer.class,
            contenidoPadreId
        );

        String titulo = nombreArchivo.length() > 180
            ? nombreArchivo.substring(0, 180)
            : nombreArchivo;

        String sql = """
            INSERT INTO Contenidos (
                CursoID,
                ContenidoPadreID,
                TipoContenido,
                Titulo,
                NombreArchivo,
                TipoArchivo,
                TamanoArchivo,
                ArchivoContenido,
                Orden,
                Estado
            )
            OUTPUT
                INSERTED.ContenidoID,
                INSERTED.CursoID,
                INSERTED.ContenidoPadreID,
                INSERTED.TipoContenido,
                INSERTED.Titulo,
                INSERTED.NombreArchivo,
                INSERTED.TipoArchivo,
                INSERTED.TamanoArchivo,
                INSERTED.Orden,
                INSERTED.Estado,
                INSERTED.FechaCreacion
            VALUES (?, ?, 'ARCHIVO', ?, ?, ?, ?, ?, ?, 'ACTIVO')
            """;

        Map<String, Object> archivoGuardado = jdbcTemplate.queryForMap(
            sql,
            cursoId,
            contenidoPadreId,
            titulo,
            nombreArchivo,
            tipoArchivo,
            archivo.getSize(),
            contenidoArchivo,
            siguienteOrden == null ? 1 : siguienteOrden
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Archivo guardado correctamente");
        respuesta.put("archivo", archivoGuardado);

        return respuesta;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> obtenerArchivo(
            Long archivoId,
            Long cursoId,
            Long docenteId) {

        validarDocenteYCurso(docenteId, cursoId);

        String sql = """
            SELECT
                ContenidoID AS ContenidoID,
                CursoID AS CursoID,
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

        List<Map<String, Object>> resultados = jdbcTemplate.queryForList(
            sql,
            archivoId,
            cursoId
        );

        if (resultados.isEmpty()) {
            throw new IllegalArgumentException(
                "El archivo no existe o no pertenece a este curso"
            );
        }

        Map<String, Object> archivo = resultados.get(0);

        if (archivo.get("ArchivoContenido") == null) {
            throw new IllegalArgumentException(
                "El archivo no tiene contenido almacenado"
            );
        }

        return archivo;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarContenidos(
            Long cursoId,
            Long docenteId) {

        validarDocenteYCurso(docenteId, cursoId);

        String sql = """
            SELECT
                ContenidoID AS ContenidoID,
                CursoID AS CursoID,
                ContenidoPadreID AS ContenidoPadreID,
                TipoContenido AS TipoContenido,
                Titulo AS Titulo,
                Descripcion AS Descripcion,
                TextoContenido AS TextoContenido,
                ArchivoURL AS ArchivoURL,
                NombreArchivo AS NombreArchivo,
                TipoArchivo AS TipoArchivo,
                TamanoArchivo AS TamanoArchivo,
                Orden AS Orden,
                Estado AS Estado,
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

        return jdbcTemplate.queryForList(sql, cursoId);
    }

    @Transactional
    public Map<String, Object> actualizarContenido(
            Long contenidoId,
            Long cursoId,
            Long docenteId,
            ContenidoDTO datos) {

        validarDocenteYCurso(docenteId, cursoId);

        String tipo = validarTipo(datos.getTipoContenido());

        if (datos.getTitulo() == null || datos.getTitulo().isBlank()) {
            throw new IllegalArgumentException(
                "El título del contenido es obligatorio"
            );
        }

        validarOrden(datos.getOrden());
        validarTamano(datos.getTamanoArchivo());

        String sqlExiste = """
            SELECT COUNT(*)
            FROM Contenidos
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sqlExiste,
            Integer.class,
            contenidoId,
            cursoId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El contenido no existe o pertenece a otro curso"
            );
        }

        validarPadre(
            cursoId,
            datos.getContenidoPadreID(),
            tipo,
            contenidoId
        );

        int orden = datos.getOrden() == null ? 1 : datos.getOrden();

        String sql = """
            UPDATE Contenidos
            SET
                ContenidoPadreID = ?,
                TipoContenido = ?,
                Titulo = ?,
                Descripcion = ?,
                TextoContenido = ?,
                ArchivoURL = ?,
                NombreArchivo = ?,
                TipoArchivo = ?,
                TamanoArchivo = ?,
                Orden = ?
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND Estado = 'ACTIVO'
            """;

        jdbcTemplate.update(
            sql,
            datos.getContenidoPadreID(),
            tipo,
            datos.getTitulo().trim(),
            datos.getDescripcion(),
            datos.getTextoContenido(),
            datos.getArchivoURL(),
            datos.getNombreArchivo(),
            datos.getTipoArchivo(),
            datos.getTamanoArchivo(),
            orden,
            contenidoId,
            cursoId
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Contenido actualizado correctamente");

        return respuesta;
    }

    @Transactional
    public Map<String, Object> desactivarContenido(
            Long contenidoId,
            Long cursoId,
            Long docenteId) {

        validarDocenteYCurso(docenteId, cursoId);

        String sqlExiste = """
            SELECT COUNT(*)
            FROM Contenidos
            WHERE ContenidoID = ?
              AND CursoID = ?
              AND Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sqlExiste,
            Integer.class,
            contenidoId,
            cursoId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El contenido no existe o ya está inactivo"
            );
        }

        String sqlHijos = """
            SELECT COUNT(*)
            FROM Contenidos
            WHERE ContenidoPadreID = ?
              AND Estado = 'ACTIVO'
            """;

        Integer hijos = jdbcTemplate.queryForObject(
            sqlHijos,
            Integer.class,
            contenidoId
        );

        if (hijos != null && hijos > 0) {
            throw new IllegalArgumentException(
                "Primero debes desactivar los contenidos que pertenecen a este elemento"
            );
        }

        String sql = """
            UPDATE Contenidos
            SET Estado = 'INACTIVO'
            WHERE ContenidoID = ?
              AND CursoID = ?
            """;

        jdbcTemplate.update(sql, contenidoId, cursoId);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Contenido desactivado correctamente");

        return respuesta;
    }
}
