package com.technova.controllers;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.EvaluacionEstudianteService;

@RestController
@RequestMapping("/api/estudiante/cursos/{cursoID}/evaluaciones")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class EvaluacionEstudianteController {

    private final EvaluacionEstudianteService evaluacionEstudianteService;

    public EvaluacionEstudianteController(
            EvaluacionEstudianteService evaluacionEstudianteService) {
        this.evaluacionEstudianteService = evaluacionEstudianteService;
    }

    @GetMapping("/{usuarioID}")
    public ResponseEntity<?> listarEvaluaciones(
            @PathVariable Long cursoID,
            @PathVariable Long usuarioID) {

        try {
            return ResponseEntity.ok(
                    evaluacionEstudianteService.listarEvaluaciones(usuarioID, cursoID)
            );
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @GetMapping("/{evaluacionID}/{usuarioID}")
    public ResponseEntity<?> obtenerEvaluacion(
            @PathVariable Long cursoID,
            @PathVariable Long evaluacionID,
            @PathVariable Long usuarioID) {

        try {
            return ResponseEntity.ok(
                    evaluacionEstudianteService.obtenerEvaluacion(
                            usuarioID,
                            cursoID,
                            evaluacionID
                    )
            );
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping("/{evaluacionID}/iniciar/{usuarioID}")
    public ResponseEntity<?> iniciarEvaluacion(
            @PathVariable Long cursoID,
            @PathVariable Long evaluacionID,
            @PathVariable Long usuarioID) {

        try {
            return ResponseEntity.ok(
                    evaluacionEstudianteService.iniciarEvaluacion(
                            usuarioID,
                            cursoID,
                            evaluacionID
                    )
            );
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }

    @PostMapping("/{evaluacionID}/entrega/{usuarioID}")
    public ResponseEntity<?> enviarEvaluacion(
            @PathVariable Long cursoID,
            @PathVariable Long evaluacionID,
            @PathVariable Long usuarioID,
            @RequestBody Map<String, Object> datos) {

        try {
            if (datos == null || datos.get("intentoID") == null) {
                return ResponseEntity
                        .badRequest()
                        .body(Map.of("mensaje", "No se recibió el identificador del intento."));
            }

            Long intentoID = Long.valueOf(datos.get("intentoID").toString());

            List<Map<String, Object>> respuestas = new ArrayList<>();

            Object respuestasObjeto = datos.get("respuestas");

            if (respuestasObjeto instanceof List<?> lista) {
                for (Object elemento : lista) {
                    if (elemento instanceof Map<?, ?> mapa) {
                        Map<String, Object> respuesta = new HashMap<>();

                        for (Map.Entry<?, ?> entrada : mapa.entrySet()) {
                            respuesta.put(
                                    entrada.getKey().toString(),
                                    entrada.getValue()
                            );
                        }

                        respuestas.add(respuesta);
                    }
                }
            }

            return ResponseEntity.ok(
                    evaluacionEstudianteService.enviarEvaluacion(
                            usuarioID,
                            cursoID,
                            evaluacionID,
                            intentoID,
                            respuestas
                    )
            );

        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("mensaje", e.getMessage()));
        }
    }
}