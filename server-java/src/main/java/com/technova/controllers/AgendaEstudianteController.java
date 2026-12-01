
package com.technova.controllers;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.technova.services.AgendaEstudianteService;

@RestController
@RequestMapping("/api/estudiante/agenda")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class AgendaEstudianteController {

    private final AgendaEstudianteService agendaEstudianteService;

    public AgendaEstudianteController(
        AgendaEstudianteService agendaEstudianteService
    ) {
        this.agendaEstudianteService = agendaEstudianteService;
    }

    @GetMapping("/{usuarioID}")
    public ResponseEntity<?> obtenerAgenda(
        @PathVariable Long usuarioID
    ) {
        try {
            Map<String, Object> resultado =
                agendaEstudianteService.obtenerAgenda(usuarioID);

            return ResponseEntity.ok(resultado);

        } catch (RuntimeException e) {

            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(Map.of("mensaje", e.getMessage()));
        }
    }
}
