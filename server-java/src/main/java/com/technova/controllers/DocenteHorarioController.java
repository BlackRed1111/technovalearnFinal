package com.technova.controllers;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.technova.dto.HorarioRequestDTO;
import com.technova.services.HorarioService;

@RestController
@RequestMapping("/api/docente/horarios")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class DocenteHorarioController {

    private final HorarioService horarioService;

    public DocenteHorarioController(HorarioService horarioService) {
        this.horarioService = horarioService;
    }

    // =====================================================
    // LISTAR HORARIOS DEL DOCENTE
    // GET /api/docente/horarios/{docenteID}
    // =====================================================

    @GetMapping("/{docenteID}")
    public ResponseEntity<Map<String, Object>> obtenerHorarios(
            @PathVariable Long docenteID) {

        return ResponseEntity.ok(
                horarioService.obtenerHorariosDocente(docenteID)
        );
    }

    // =====================================================
    // CREAR HORARIO
    // POST /api/docente/horarios/{docenteID}/cursos/{cursoID}
    // =====================================================

    @PostMapping("/{docenteID}/cursos/{cursoID}")
    public ResponseEntity<Map<String, Object>> crearHorario(
            @PathVariable Long docenteID,
            @PathVariable Long cursoID,
            @RequestBody HorarioRequestDTO datos) {

        return ResponseEntity.ok(
                horarioService.crearHorario(
                        docenteID,
                        cursoID,
                        datos
                )
        );
    }

    // =====================================================
    // ACTUALIZAR HORARIO
    // PUT /api/docente/horarios/{horarioID}/docente/{docenteID}
    // =====================================================

    @PutMapping("/{horarioID}/docente/{docenteID}")
    public ResponseEntity<Map<String, Object>> actualizarHorario(
            @PathVariable Long horarioID,
            @PathVariable Long docenteID,
            @RequestBody HorarioRequestDTO datos) {

        return ResponseEntity.ok(
                horarioService.actualizarHorario(
                        horarioID,
                        docenteID,
                        datos
                )
        );
    }

    // =====================================================
    // ACTIVAR O CANCELAR HORARIO
    // PATCH /api/docente/horarios/{horarioID}/docente/{docenteID}/estado
    // =====================================================

    @PatchMapping("/{horarioID}/docente/{docenteID}/estado")
    public ResponseEntity<Map<String, Object>> cambiarEstado(
            @PathVariable Long horarioID,
            @PathVariable Long docenteID,
            @RequestParam String estado) {

        return ResponseEntity.ok(
                horarioService.cambiarEstadoHorario(
                        horarioID,
                        docenteID,
                        estado
                )
        );
    }
}