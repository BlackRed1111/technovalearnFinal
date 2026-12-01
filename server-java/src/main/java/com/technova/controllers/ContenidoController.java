
package com.technova.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.technova.dto.ContenidoDTO;
import com.technova.services.ContenidoService;

@RestController
@RequestMapping("/api/cursos/{cursoId}/contenidos")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class ContenidoController {

    private final ContenidoService contenidoService;

    public ContenidoController(ContenidoService contenidoService) {
        this.contenidoService = contenidoService;
    }

    @PostMapping("/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> crearContenido(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @Valid @RequestBody ContenidoDTO datos) {

        Map<String, Object> respuesta =
            contenidoService.crearContenido(
                cursoId,
                docenteId,
                datos
            );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(respuesta);
    }

    @GetMapping("/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> listarContenidos(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId) {

        List<Map<String, Object>> contenidos =
            contenidoService.listarContenidos(
                cursoId,
                docenteId
            );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("success", true);
        respuesta.put("contenidos", contenidos);

        return ResponseEntity.ok(respuesta);
    }

    @PostMapping(
        value = "/docente/{docenteId}/archivo",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> subirArchivo(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @RequestParam Long contenidoPadreId,
            @RequestParam("archivo") MultipartFile archivo) {

        Map<String, Object> respuesta =
            contenidoService.subirArchivo(
                cursoId,
                docenteId,
                contenidoPadreId,
                archivo
            );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(respuesta);
    }

    @GetMapping(
        "/docente/{docenteId}/archivos/{archivoId}"
    )
    public ResponseEntity<byte[]> descargarArchivo(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @PathVariable Long archivoId) {

        Map<String, Object> archivo =
            contenidoService.obtenerArchivo(
                archivoId,
                cursoId,
                docenteId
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

    @PutMapping("/{contenidoId}/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> actualizarContenido(
            @PathVariable Long cursoId,
            @PathVariable Long contenidoId,
            @PathVariable Long docenteId,
            @Valid @RequestBody ContenidoDTO datos) {

        Map<String, Object> respuesta =
            contenidoService.actualizarContenido(
                contenidoId,
                cursoId,
                docenteId,
                datos
            );

        return ResponseEntity.ok(respuesta);
    }

    @DeleteMapping("/{contenidoId}/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> desactivarContenido(
            @PathVariable Long cursoId,
            @PathVariable Long contenidoId,
            @PathVariable Long docenteId) {

        Map<String, Object> respuesta =
            contenidoService.desactivarContenido(
                contenidoId,
                cursoId,
                docenteId
            );

        return ResponseEntity.ok(respuesta);
    }
}
