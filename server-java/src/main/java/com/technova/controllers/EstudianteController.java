
package com.technova.controllers;

import java.util.Map;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.CursoProgresoService;
import com.technova.services.EstudianteService;

@RestController
@RequestMapping("/api/estudiante")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class EstudianteController {

    private final EstudianteService estudianteService;
    private final CursoProgresoService cursoProgresoService;

    public EstudianteController(
            EstudianteService estudianteService,
            CursoProgresoService cursoProgresoService) {
        this.estudianteService = estudianteService;
        this.cursoProgresoService = cursoProgresoService;
    }

    // =====================================================
    // DASHBOARD
    // =====================================================

    @GetMapping("/dashboard/{usuarioID}")
    public ResponseEntity<Map<String, Object>> obtenerDashboard(
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                estudianteService.obtenerDashboard(usuarioID);

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // CURSOS DISPONIBLES
    // =====================================================

    @GetMapping("/cursos/disponibles/{usuarioID}")
    public ResponseEntity<Map<String, Object>> obtenerCursosDisponibles(
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                estudianteService.obtenerCursosDisponibles(usuarioID);

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // INSCRIPCIÓN A UN CURSO
    // =====================================================

    @PostMapping("/cursos/{cursoID}/inscripcion/{usuarioID}")
    public ResponseEntity<Map<String, Object>> inscribirseEnCurso(
            @PathVariable Long cursoID,
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                estudianteService.inscribirseEnCurso(
                        usuarioID,
                        cursoID
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(respuesta);
    }

    // =====================================================
    // CONTENIDOS DEL CURSO PARA EL ESTUDIANTE
    // =====================================================

    @GetMapping("/cursos/{cursoID}/contenidos/{usuarioID}")
    public ResponseEntity<Map<String, Object>> obtenerContenidosCurso(
            @PathVariable Long cursoID,
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                estudianteService.obtenerContenidosCurso(
                        usuarioID,
                        cursoID
                );

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // MARCAR CONTENIDO COMO COMPLETADO
    // =====================================================

    @PostMapping(
        "/cursos/{cursoID}/contenidos/{contenidoID}/completar/{usuarioID}"
    )
    public ResponseEntity<Map<String, Object>> marcarContenidoCompletado(
            @PathVariable Long cursoID,
            @PathVariable Long contenidoID,
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                cursoProgresoService.marcarContenidoCompletado(
                        usuarioID,
                        cursoID,
                        contenidoID
                );

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // DESCARGAR ARCHIVO PARA EL ESTUDIANTE
    // =====================================================

    @GetMapping(
        "/cursos/{cursoID}/archivos/{archivoID}/descarga/{usuarioID}"
    )
    public ResponseEntity<byte[]> descargarArchivo(
            @PathVariable Long cursoID,
            @PathVariable Long archivoID,
            @PathVariable Long usuarioID) {

        Map<String, Object> archivo =
                estudianteService.descargarArchivoCurso(
                        usuarioID,
                        cursoID,
                        archivoID
                );

        byte[] contenido =
                (byte[]) archivo.get("ArchivoContenido");

        String nombreArchivo =
                String.valueOf(archivo.get("NombreArchivo"));

        String tipoArchivo =
                String.valueOf(archivo.get("TipoArchivo"));

        MediaType mediaType;

        try {
            mediaType = MediaType.parseMediaType(tipoArchivo);
        } catch (Exception e) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        ContentDisposition disposicion =
                ContentDisposition.attachment()
                        .filename(nombreArchivo)
                        .build();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(mediaType);
        headers.setContentDisposition(disposicion);
        headers.setContentLength(contenido.length);
        headers.setCacheControl("no-store");

        return new ResponseEntity<>(
                contenido,
                headers,
                HttpStatus.OK
        );
    }
}
