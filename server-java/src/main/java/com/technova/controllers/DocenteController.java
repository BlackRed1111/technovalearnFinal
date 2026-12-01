
package com.technova.controllers;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.DocenteService;

@RestController
@RequestMapping("/api/docente")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class DocenteController {

    private final DocenteService docenteService;

    public DocenteController(DocenteService docenteService) {
        this.docenteService = docenteService;
    }

    // =====================================================
    // DASHBOARD DEL DOCENTE
    // =====================================================

    @GetMapping("/dashboard/{usuarioId}")
    public ResponseEntity<Map<String, Object>> obtenerDashboard(
            @PathVariable Long usuarioId) {

        Map<String, Object> datos =
                docenteService.obtenerDashboard(usuarioId);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("data", datos);

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // MIS ESTUDIANTES
    // =====================================================

    @GetMapping("/estudiantes/{docenteId}")
    public ResponseEntity<Map<String, Object>> obtenerEstudiantes(
            @PathVariable Long docenteId) {

        Map<String, Object> respuesta =
                docenteService.obtenerEstudiantes(docenteId);

        return ResponseEntity.ok(respuesta);
    }

    // =====================================================
    // SEGUIMIENTO ACADÉMICO
    // =====================================================

    @GetMapping("/seguimiento/{docenteId}")
    public ResponseEntity<Map<String, Object>> obtenerSeguimiento(
            @PathVariable Long docenteId) {

        Map<String, Object> respuesta =
                docenteService.obtenerSeguimiento(docenteId);

        return ResponseEntity.ok(respuesta);
    }
}
