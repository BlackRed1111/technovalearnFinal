
package com.technova.controllers;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.technova.services.PuntosEstudianteService;

@RestController
@RequestMapping("/api/estudiante/puntos")
public class PuntosEstudianteController {

    private final PuntosEstudianteService puntosEstudianteService;

    public PuntosEstudianteController(
        PuntosEstudianteService puntosEstudianteService
    ) {
        this.puntosEstudianteService = puntosEstudianteService;
    }

    @GetMapping("/{usuarioID}")
    public ResponseEntity<?> obtenerPuntos(
        @PathVariable Long usuarioID
    ) {
        try {
            Map<String, Object> resultado =
                puntosEstudianteService.obtenerPuntos(usuarioID);

            return ResponseEntity.ok(resultado);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(Map.of("mensaje", e.getMessage()));

        } catch (Exception e) {
            return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "mensaje",
                    "No se pudo obtener la información de puntos."
                ));
        }
    }
}
