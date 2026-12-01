
package com.technova.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.technova.dto.MentoriaRequestDTO;
import com.technova.services.MentoriaService;

@RestController
@RequestMapping("/api/mentorias")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class MentoriaController {

    private final MentoriaService mentoriaService;

    public MentoriaController(MentoriaService mentoriaService) {
        this.mentoriaService = mentoriaService;
    }

    // ==========================================
    // ESTUDIANTE: EN VIVO Y ANTERIORES
    // ==========================================

    @GetMapping
    public ResponseEntity<Map<String, Object>> obtenerMentoriasEstudiante() {

        Map<String, Object> datos =
            mentoriaService.obtenerMentoriasEstudiante();

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", datos);

        return ResponseEntity.ok(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: LISTAR
    // ==========================================

    @GetMapping("/administrador/{administradorID}")
    public ResponseEntity<Map<String, Object>> obtenerMentoriasAdministrador(
            @PathVariable Long administradorID) {

        List<Map<String, Object>> mentorias =
            mentoriaService.obtenerMentoriasAdministrador(
                administradorID
            );

        Map<String, Object> datos = new HashMap<>();
        datos.put("mentorias", mentorias);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", datos);

        return ResponseEntity.ok(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: CREAR
    // ==========================================

    @PostMapping("/administrador/{administradorID}")
    public ResponseEntity<Map<String, Object>> crearMentoria(
            @PathVariable Long administradorID,
            @RequestBody MentoriaRequestDTO datos) {

        Map<String, Object> mentoria =
            mentoriaService.crearMentoria(
                administradorID,
                datos
            );

        Map<String, Object> contenido = new HashMap<>();
        contenido.put("mentoria", mentoria);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", contenido);
        respuesta.put("message", "Mentoría creada correctamente");

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: EDITAR
    // ==========================================

    @PutMapping("/{mentoriaID}/administrador/{administradorID}")
    public ResponseEntity<Map<String, Object>> actualizarMentoria(
            @PathVariable Long mentoriaID,
            @PathVariable Long administradorID,
            @RequestBody MentoriaRequestDTO datos) {

        Map<String, Object> mentoria =
            mentoriaService.actualizarMentoria(
                mentoriaID,
                administradorID,
                datos
            );

        Map<String, Object> contenido = new HashMap<>();
        contenido.put("mentoria", mentoria);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", contenido);
        respuesta.put("message", "Mentoría actualizada correctamente");

        return ResponseEntity.ok(respuesta);
    }

    // ==========================================
    // ADMINISTRADOR: CAMBIAR ESTADO
    // ==========================================

    @PatchMapping("/{mentoriaID}/administrador/{administradorID}/estado")
    public ResponseEntity<Map<String, Object>> cambiarEstado(
            @PathVariable Long mentoriaID,
            @PathVariable Long administradorID,
            @RequestParam String estado) {

        Map<String, Object> mentoria =
            mentoriaService.cambiarEstado(
                mentoriaID,
                administradorID,
                estado
            );

        Map<String, Object> contenido = new HashMap<>();
        contenido.put("mentoria", mentoria);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", contenido);
        respuesta.put("message", "Estado de la mentoría actualizado");

        return ResponseEntity.ok(respuesta);
    }
}
