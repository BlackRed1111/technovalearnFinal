
package com.technova.services;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.LoginUsuarioDTO;
import com.technova.dto.RegistroUsuarioDTO;
import com.technova.entities.Usuario;
import com.technova.repositories.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // REGISTRO DE USUARIOS
    @Transactional
    public Map<String, Object> registrar(RegistroUsuarioDTO datos) {

        String correo = datos.getCorreo().trim().toLowerCase();

        if (usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalArgumentException(
                "El correo electrónico ya está registrado"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(datos.getNombre().trim());
        usuario.setCorreo(correo);

        usuario.setPasswordHash(
            passwordEncoder.encode(datos.getPassword())
        );

        usuario.setRol("ESTUDIANTE");
        usuario.setEstado("ACTIVO");
        usuario.setIdioma("es");
        usuario.setCorreoVerificado(false);
        usuario.setFechaRegistro(LocalDateTime.now());

        try {
            Usuario guardado = usuarioRepository.save(usuario);

            Map<String, Object> respuesta = new HashMap<>();

            respuesta.put("usuarioID", guardado.getUsuarioID());
            respuesta.put("nombre", guardado.getNombre());
            respuesta.put("correo", guardado.getCorreo());
            respuesta.put("rol", guardado.getRol());
            respuesta.put("estado", guardado.getEstado());
            respuesta.put("message", "Usuario registrado correctamente");

            return respuesta;

        } catch (DataIntegrityViolationException e) {
            throw new IllegalArgumentException(
                "El correo electrónico ya está registrado"
            );
        }
    }

    // INICIO DE SESIÓN
    @Transactional(readOnly = true)
    public Map<String, Object> iniciarSesion(LoginUsuarioDTO datos) {

        String correo = datos.getCorreo().trim().toLowerCase();

        Usuario usuario = usuarioRepository.findByCorreo(correo)
            .orElseThrow(() ->
                new IllegalArgumentException(
                    "Correo o contraseña incorrectos"
                )
            );

        if (usuario.getPasswordHash() == null ||
            !passwordEncoder.matches(
                datos.getPassword(),
                usuario.getPasswordHash()
            )) {

            throw new IllegalArgumentException(
                "Correo o contraseña incorrectos"
            );
        }

        if (!"ACTIVO".equals(usuario.getEstado())) {
            throw new IllegalArgumentException(
                "Tu cuenta no está activa. Contacta con el administrador"
            );
        }

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("message", "Inicio de sesión correcto");
        respuesta.put("usuarioID", usuario.getUsuarioID());
        respuesta.put("nombre", usuario.getNombre());
        respuesta.put("correo", usuario.getCorreo());
        respuesta.put("rol", usuario.getRol());
        respuesta.put("estado", usuario.getEstado());
        respuesta.put("fotoPerfil", usuario.getFotoPerfil());
        respuesta.put("idioma", usuario.getIdioma());

        return respuesta;
    }

    // ACTUALIZAR NOMBRE DEL USUARIO
    
    // ACTUALIZAR NOMBRE DEL USUARIO
    @Transactional
    public Map<String, Object> actualizarNombre(
            Long usuarioID,
            String nombre) {

        if (nombre == null || nombre.trim().isEmpty()) {
            throw new IllegalArgumentException(
                "El nombre no puede estar vacío"
            );
        }

        String nombreLimpio = nombre.trim();

        if (nombreLimpio.length() > 120) {
            throw new IllegalArgumentException(
                "El nombre no puede superar los 120 caracteres"
            );
        }

        Usuario usuario = usuarioRepository.findById(usuarioID)
            .orElseThrow(() ->
                new IllegalArgumentException(
                    "No se encontró el usuario"
                )
            );

        if (!"ACTIVO".equals(usuario.getEstado())) {
            throw new IllegalArgumentException(
                "La cuenta no está activa"
            );
        }

        String rol = usuario.getRol();

        if (!"ESTUDIANTE".equals(rol) &&
            !"DOCENTE".equals(rol)) {

            throw new IllegalArgumentException(
                "Esta operación solo está disponible para estudiantes y docentes"
            );
        }

        usuario.setNombre(nombreLimpio);
        usuario.setFechaActualizacion(LocalDateTime.now());

        Usuario actualizado = usuarioRepository.save(usuario);

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("message", "Nombre actualizado correctamente");
        respuesta.put("usuarioID", actualizado.getUsuarioID());
        respuesta.put("nombre", actualizado.getNombre());

        return respuesta;
    }

}
