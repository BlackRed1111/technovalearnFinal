
package com.technova.controllers;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.HorarioService;

@RestController
@RequestMapping("/api/estudiante/horarios")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class HorarioController {

    private final HorarioService horarioService;

    public HorarioController(HorarioService horarioService) {
        this.horarioService = horarioService;
    }

    // =====================================================
    // OBTENER HORARIO DEL ESTUDIANTE
    // =====================================================

    @GetMapping("/{usuarioID}")
    public ResponseEntity<Map<String, Object>> obtenerHorario(
            @PathVariable Long usuarioID) {

        Map<String, Object> respuesta =
                horarioService.obtenerHorario(usuarioID);

        return ResponseEntity.ok(respuesta);
    }
}
