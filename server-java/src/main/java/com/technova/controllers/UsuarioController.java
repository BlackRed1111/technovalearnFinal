
package com.technova.controllers;

import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.dto.LoginUsuarioDTO;
import com.technova.dto.RegistroUsuarioDTO;
import com.technova.dto.MicrosoftLoginDTO;
import com.technova.services.UsuarioService;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net"
    }
)
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // REGISTRO TRADICIONAL
    @PostMapping("/registro")
    public ResponseEntity<Map<String, Object>> registrar(
            @Valid @RequestBody RegistroUsuarioDTO datos) {

        Map<String, Object> respuesta =
                usuarioService.registrar(datos);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(respuesta);
    }

    // INICIO DE SESIÓN TRADICIONAL
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> iniciarSesion(
            @Valid @RequestBody LoginUsuarioDTO datos) {

        Map<String, Object> respuesta =
                usuarioService.iniciarSesion(datos);

        return ResponseEntity.ok(respuesta);
    }

    // INICIO DE SESIÓN Y REGISTRO CON MICROSOFT
    @PostMapping("/microsoft")
    public ResponseEntity<Map<String, Object>> iniciarSesionMicrosoft(
            @Valid @RequestBody MicrosoftLoginDTO datos) {

        Map<String, Object> respuesta =
                usuarioService.iniciarSesionMicrosoft(datos);

        return ResponseEntity.ok(respuesta);
    }

    // ACTUALIZAR NOMBRE DEL ESTUDIANTE
    @PutMapping("/{usuarioID}/nombre")
    public ResponseEntity<Map<String, Object>> actualizarNombre(
            @PathVariable Long usuarioID,
            @RequestBody Map<String, String> datos) {

        Map<String, Object> respuesta =
                usuarioService.actualizarNombre(
                    usuarioID,
                    datos.get("nombre")
                );

        return ResponseEntity.ok(respuesta);
    }
}
