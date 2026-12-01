
package com.technova.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.AdminUsuarioService;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class AdminUsuarioController {

    private final AdminUsuarioService adminUsuarioService;

    public AdminUsuarioController(
            AdminUsuarioService adminUsuarioService) {
        this.adminUsuarioService = adminUsuarioService;
    }

    // LISTAR USUARIOS
    @GetMapping("/gestion")
    public ResponseEntity<Map<String, Object>> obtenerUsuarios() {

        List<Map<String, Object>> usuarios =
                adminUsuarioService.obtenerUsuarios();

        Map<String, Object> datos = new HashMap<>();
        datos.put("usuarios", usuarios);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", datos);

        return ResponseEntity.ok(respuesta);
    }

    // ACTUALIZAR ROL
    @PatchMapping("/{usuarioId}/rol")
    public ResponseEntity<Map<String, Object>> actualizarRol(
            @PathVariable Long usuarioId,
            @RequestBody Map<String, String> datos) {

        String nuevoRol = datos.get("rol");

        Map<String, Object> usuario =
                adminUsuarioService.actualizarRol(
                    usuarioId,
                    nuevoRol
                );

        Map<String, Object> contenido = new HashMap<>();
        contenido.put("usuario", usuario);

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("data", contenido);
        respuesta.put("message", "Rol actualizado correctamente");

        return ResponseEntity.ok(respuesta);
    }
}
