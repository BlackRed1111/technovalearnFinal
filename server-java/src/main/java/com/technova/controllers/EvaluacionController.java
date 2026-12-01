
package com.technova.controllers;

import java.util.HashMap;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.technova.dto.EvaluacionDTO;
import com.technova.services.EvaluacionService;

@RestController
@RequestMapping("/api/cursos/{cursoId}/evaluaciones/docente/{docenteId}")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class EvaluacionController {

    private final EvaluacionService evaluacionService;

    public EvaluacionController(
            EvaluacionService evaluacionService) {

        this.evaluacionService = evaluacionService;
    }

    @GetMapping
    public ResponseEntity<?> listarEvaluaciones(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId) {

        try {
            Map<String, Object> respuesta = new HashMap<>();

            respuesta.put(
                "evaluaciones",
                evaluacionService.listarEvaluaciones(
                    docenteId,
                    cursoId
                )
            );

            return ResponseEntity.ok(respuesta);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> crearEvaluacion(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @Valid @RequestBody EvaluacionDTO dto) {

        try {
            Long evaluacionId = evaluacionService.crearEvaluacion(
                docenteId,
                cursoId,
                dto
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                    "mensaje", "Evaluación creada correctamente",
                    "evaluacionID", evaluacionId
                ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PutMapping("/{evaluacionId}")
    public ResponseEntity<?> actualizarEvaluacion(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @PathVariable Long evaluacionId,
            @Valid @RequestBody EvaluacionDTO dto) {

        try {
            evaluacionService.actualizarEvaluacion(
                docenteId,
                cursoId,
                evaluacionId,
                dto
            );

            return ResponseEntity.ok(Map.of(
                "mensaje", "Evaluación actualizada correctamente"
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PatchMapping("/{evaluacionId}/estado")
    public ResponseEntity<?> cambiarEstadoEvaluacion(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @PathVariable Long evaluacionId,
            @RequestBody Map<String, String> datos) {

        try {
            String nuevoEstado = datos.get("estado");

            evaluacionService.cambiarEstadoEvaluacion(
                docenteId,
                cursoId,
                evaluacionId,
                nuevoEstado
            );

            return ResponseEntity.ok(Map.of(
                "mensaje", "PUBLICADA".equalsIgnoreCase(nuevoEstado)
                    ? "Evaluación publicada correctamente"
                    : "Evaluación retirada correctamente",
                "estado", nuevoEstado.trim().toUpperCase()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @DeleteMapping("/{evaluacionId}")
    public ResponseEntity<?> eliminarEvaluacion(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @PathVariable Long evaluacionId) {

        try {
            evaluacionService.eliminarEvaluacion(
                docenteId,
                cursoId,
                evaluacionId
            );

            return ResponseEntity.ok(Map.of(
                "mensaje", "Evaluación eliminada correctamente"
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }
}
