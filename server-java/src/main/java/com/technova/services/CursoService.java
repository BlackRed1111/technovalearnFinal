
package com.technova.services;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.CursoDTO;

@Service
public class CursoService {

    private final JdbcTemplate jdbcTemplate;

    public CursoService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private void validarDocente(Long docenteId) {
        String sql = """
            SELECT COUNT(*)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'DOCENTE'
              AND Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sql, Integer.class, docenteId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El docente no existe o su cuenta no está activa"
            );
        }
    }

    private void validarAdministrador(Long administradorId) {
        String sql = """
            SELECT COUNT(*)
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'ADMINISTRADOR'
              AND Estado = 'ACTIVO'
            """;

        Integer existe = jdbcTemplate.queryForObject(
            sql, Integer.class, administradorId
        );

        if (existe == null || existe == 0) {
            throw new IllegalArgumentException(
                "El administrador no existe o su cuenta no está activa"
            );
        }
    }

    @Transactional
    public Map<String, Object> crearCurso(
            Long docenteId,
            CursoDTO datos) {

        validarDocente(docenteId);

        String nombre = datos.getNombre().trim();

        String acceso = datos.getAcceso();

        if (acceso == null || acceso.isBlank()) {
            acceso = "PUBLICO";
        }

        acceso = acceso.trim().toUpperCase();

        if (!acceso.equals("PUBLICO") && !acceso.equals("PRIVADO")) {
            throw new IllegalArgumentException(
                "El acceso del curso debe ser PUBLICO o PRIVADO"
            );
        }

        String sql = """
            INSERT INTO Cursos (
                DocenteID,
                Nombre,
                Descripcion,
                Categoria,
                ImagenURL,
                Estado,
                Acceso
            )
            OUTPUT
                INSERTED.CursoID,
                INSERTED.DocenteID,
                INSERTED.Nombre,
                INSERTED.Descripcion,
                INSERTED.Categoria,
                INSERTED.ImagenURL,
                INSERTED.Estado,
                INSERTED.Acceso,
                INSERTED.FechaCreacion
            VALUES (?, ?, ?, ?, ?, 'BORRADOR', ?)
            """;

        Map<String, Object> curso = jdbcTemplate.queryForMap(
            sql,
            docenteId,
            nombre,
            datos.getDescripcion(),
            datos.getCategoria(),
            datos.getImagenURL(),
            acceso
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Curso creado correctamente en estado BORRADOR");
        respuesta.put("curso", curso);

        return respuesta;
    }

    @Transactional
    public Map<String, Object> actualizarCurso(
            Long cursoId,
            Long docenteId,
            CursoDTO datos) {

        validarDocente(docenteId);

        String nombre = datos.getNombre().trim();

        String acceso = datos.getAcceso();

        if (acceso == null || acceso.isBlank()) {
            acceso = "PUBLICO";
        }

        acceso = acceso.trim().toUpperCase();

        if (!acceso.equals("PUBLICO") && !acceso.equals("PRIVADO")) {
            throw new IllegalArgumentException(
                "El acceso del curso debe ser PUBLICO o PRIVADO"
            );
        }

        String sqlActualizar = """
            UPDATE Cursos
            SET
                Nombre = ?,
                Descripcion = ?,
                Categoria = ?,
                ImagenURL = ?,
                Acceso = ?,
                FechaActualizacion = SYSDATETIME()
            WHERE CursoID = ?
              AND DocenteID = ?
            """;

        int filasActualizadas = jdbcTemplate.update(
            sqlActualizar,
            nombre,
            datos.getDescripcion(),
            datos.getCategoria(),
            datos.getImagenURL(),
            acceso,
            cursoId,
            docenteId
        );

        if (filasActualizadas == 0) {
            throw new IllegalArgumentException(
                "El curso no existe o no pertenece a este docente"
            );
        }

        Map<String, Object> cursoActualizado = consultarCurso(
            cursoId,
            docenteId
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", "Curso actualizado correctamente");
        respuesta.put("curso", cursoActualizado);

        return respuesta;
    }

    @Transactional
    public Map<String, Object> cambiarEstadoCurso(
            Long cursoId,
            Long docenteId,
            String nuevoEstado) {

        validarDocente(docenteId);

        nuevoEstado = validarEstadoCurso(nuevoEstado);

        actualizarEstadoCurso(cursoId, nuevoEstado, null, docenteId);

        Map<String, Object> cursoActualizado = consultarCurso(
            cursoId,
            docenteId
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", obtenerMensajeEstado(nuevoEstado));
        respuesta.put("curso", cursoActualizado);

        return respuesta;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarCursosAdministrador(
            Long administradorId) {

        validarAdministrador(administradorId);

        String sql = """
            SELECT
                c.CursoID AS CursoID,
                c.DocenteID AS DocenteID,
                u.Nombre AS NombreDocente,
                u.Correo AS CorreoDocente,
                c.Nombre AS Nombre,
                c.Descripcion AS Descripcion,
                c.Categoria AS Categoria,
                c.ImagenURL AS ImagenURL,
                c.Estado AS Estado,
                c.Acceso AS Acceso,
                c.FechaCreacion AS FechaCreacion,
                c.FechaActualizacion AS FechaActualizacion,
                c.FechaPublicacion AS FechaPublicacion,

                (
                    SELECT COUNT(DISTINCT i.UsuarioID)
                    FROM Inscripciones i
                    WHERE i.CursoID = c.CursoID
                ) AS totalEstudiantes

            FROM Cursos c
            INNER JOIN Usuarios u
                ON u.UsuarioID = c.DocenteID

            ORDER BY c.FechaCreacion DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }

    @Transactional
    public Map<String, Object> cambiarEstadoCursoAdministrador(
            Long cursoId,
            Long administradorId,
            String nuevoEstado) {

        validarAdministrador(administradorId);

        nuevoEstado = validarEstadoCurso(nuevoEstado);

        actualizarEstadoCurso(cursoId, nuevoEstado, null, null);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("message", obtenerMensajeEstado(nuevoEstado));

        return respuesta;
    }

    private String validarEstadoCurso(String nuevoEstado) {

        if (nuevoEstado == null || nuevoEstado.isBlank()) {
            throw new IllegalArgumentException(
                "Debes indicar el nuevo estado del curso"
            );
        }

        nuevoEstado = nuevoEstado.trim().toUpperCase();

        if (!nuevoEstado.equals("BORRADOR")
                && !nuevoEstado.equals("PUBLICADO")
                && !nuevoEstado.equals("RETIRADO")) {

            throw new IllegalArgumentException(
                "El estado debe ser BORRADOR, PUBLICADO o RETIRADO"
            );
        }

        return nuevoEstado;
    }

    private void actualizarEstadoCurso(
            Long cursoId,
            String nuevoEstado,
            Long docenteId,
            Long propietarioDocenteId) {

        String sql;

        int filasActualizadas;

        if (propietarioDocenteId != null) {

            sql = """
                UPDATE Cursos
                SET
                    Estado = ?,
                    FechaPublicacion = CASE
                        WHEN ? = 'PUBLICADO' THEN SYSDATETIME()
                        ELSE FechaPublicacion
                    END,
                    FechaActualizacion = SYSDATETIME()
                WHERE CursoID = ?
                  AND DocenteID = ?
                """;

            filasActualizadas = jdbcTemplate.update(
                sql,
                nuevoEstado,
                nuevoEstado,
                cursoId,
                propietarioDocenteId
            );

        } else {

            sql = """
                UPDATE Cursos
                SET
                    Estado = ?,
                    FechaPublicacion = CASE
                        WHEN ? = 'PUBLICADO' THEN SYSDATETIME()
                        ELSE FechaPublicacion
                    END,
                    FechaActualizacion = SYSDATETIME()
                WHERE CursoID = ?
                """;

            filasActualizadas = jdbcTemplate.update(
                sql,
                nuevoEstado,
                nuevoEstado,
                cursoId
            );
        }

        if (filasActualizadas == 0) {
            throw new IllegalArgumentException(
                "El curso que intentas modificar no existe"
            );
        }
    }

    private String obtenerMensajeEstado(String estado) {
        return switch (estado) {
            case "PUBLICADO" -> "Curso publicado correctamente";
            case "BORRADOR" -> "El curso volvió a estado borrador";
            case "RETIRADO" -> "Curso retirado correctamente";
            default -> "Estado actualizado correctamente";
        };
    }

    private Map<String, Object> consultarCurso(
            Long cursoId,
            Long docenteId) {

        String sql = """
            SELECT
                CursoID AS CursoID,
                DocenteID AS DocenteID,
                Nombre AS Nombre,
                Descripcion AS Descripcion,
                Categoria AS Categoria,
                ImagenURL AS ImagenURL,
                Estado AS Estado,
                Acceso AS Acceso,
                FechaCreacion AS FechaCreacion,
                FechaActualizacion AS FechaActualizacion,
                FechaPublicacion AS FechaPublicacion
            FROM Cursos
            WHERE CursoID = ?
              AND DocenteID = ?
            """;

        return jdbcTemplate.queryForMap(
            sql,
            cursoId,
            docenteId
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarCursos(Long docenteId) {

        validarDocente(docenteId);

        String sql = """
            SELECT
                c.CursoID AS CursoID,
                c.DocenteID AS DocenteID,
                c.Nombre AS Nombre,
                c.Descripcion AS Descripcion,
                c.Categoria AS Categoria,
                c.ImagenURL AS ImagenURL,
                c.Estado AS Estado,
                c.Acceso AS Acceso,
                c.FechaCreacion AS FechaCreacion,
                c.FechaActualizacion AS FechaActualizacion,
                c.FechaPublicacion AS FechaPublicacion,

                (
                    SELECT COUNT(DISTINCT i.UsuarioID)
                    FROM Inscripciones i
                    WHERE i.CursoID = c.CursoID
                ) AS totalEstudiantes

            FROM Cursos c
            WHERE c.DocenteID = ?
            ORDER BY c.FechaCreacion DESC
            """;

        return jdbcTemplate.queryForList(sql, docenteId);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listarCursosPublicos() {

        String sql = """
            SELECT
                c.CursoID AS CursoID,
                c.DocenteID AS DocenteID,
                c.Nombre AS Nombre,
                c.Descripcion AS Descripcion,
                c.Categoria AS Categoria,
                c.ImagenURL AS ImagenURL,
                c.Estado AS Estado,
                c.Acceso AS Acceso,
                c.FechaCreacion AS FechaCreacion,
                c.FechaPublicacion AS FechaPublicacion,

                (
                    SELECT COUNT(DISTINCT i.UsuarioID)
                    FROM Inscripciones i
                    WHERE i.CursoID = c.CursoID
                ) AS totalEstudiantes

            FROM Cursos c
            WHERE c.Estado = 'PUBLICADO'
              AND c.Acceso = 'PUBLICO'
            ORDER BY c.FechaPublicacion DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }
}
