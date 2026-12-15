
package com.technova.controllers;

import java.util.HashMap;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.technova.dto.CursoDTO;
import com.technova.services.CursoService;

@RestController
@RequestMapping("/api/cursos")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class CursoController {

    private final CursoService cursoService;

    public CursoController(CursoService cursoService) {
        this.cursoService = cursoService;
    }

    @PostMapping("/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> crearCurso(
            @PathVariable Long docenteId,
            @Valid @RequestBody CursoDTO datos) {

        Map<String, Object> respuesta =
            cursoService.crearCurso(docenteId, datos);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(respuesta);
    }

    @PutMapping("/{cursoId}/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> actualizarCurso(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @Valid @RequestBody CursoDTO datos) {

        Map<String, Object> respuesta =
            cursoService.actualizarCurso(cursoId, docenteId, datos);

        return ResponseEntity.ok(respuesta);
    }

    @PatchMapping("/{cursoId}/docente/{docenteId}/estado")
    public ResponseEntity<Map<String, Object>> cambiarEstadoCurso(
            @PathVariable Long cursoId,
            @PathVariable Long docenteId,
            @RequestParam String estado) {

        Map<String, Object> respuesta =
            cursoService.cambiarEstadoCurso(
                cursoId,
                docenteId,
                estado
            );

        return ResponseEntity.ok(respuesta);
    }

    @GetMapping("/docente/{docenteId}")
    public ResponseEntity<Map<String, Object>> listarCursos(
            @PathVariable Long docenteId) {

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put(
            "cursos",
            cursoService.listarCursos(docenteId)
        );

        return ResponseEntity.ok(respuesta);
    }

    @GetMapping("/publicos")
    public ResponseEntity<Map<String, Object>> listarCursosPublicos() {

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put(
            "cursos",
            cursoService.listarCursosPublicos()
        );

        return ResponseEntity.ok(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: LISTAR TODOS LOS CURSOS
    // ==========================================

    @GetMapping("/administrador/{administradorId}")
    public ResponseEntity<Map<String, Object>> listarCursosAdministrador(
            @PathVariable Long administradorId) {

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put(
            "cursos",
            cursoService.listarCursosAdministrador(administradorId)
        );

        return ResponseEntity.ok(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: CAMBIAR ESTADO DE CUALQUIER CURSO
    // ==========================================

    @PatchMapping("/{cursoId}/administrador/{administradorId}/estado")
    public ResponseEntity<Map<String, Object>> cambiarEstadoCursoAdministrador(
            @PathVariable Long cursoId,
            @PathVariable Long administradorId,
            @RequestParam String estado) {

        Map<String, Object> respuesta =
            cursoService.cambiarEstadoCursoAdministrador(
                cursoId,
                administradorId,
                estado
            );

        return ResponseEntity.ok(respuesta);
    }
}
