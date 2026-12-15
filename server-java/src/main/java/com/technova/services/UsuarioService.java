
package com.technova.services;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.technova.dto.LoginUsuarioDTO;
import com.technova.dto.RegistroUsuarioDTO;
import com.technova.dto.MicrosoftLoginDTO;
import com.technova.entities.Usuario;
import com.technova.repositories.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtDecoder microsoftJwtDecoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtDecoder microsoftJwtDecoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.microsoftJwtDecoder = microsoftJwtDecoder;
    }

    // REGISTRO TRADICIONAL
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

    // INICIO DE SESIÓN TRADICIONAL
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

        return construirRespuesta(usuario, "Inicio de sesión correcto");
    }

    // INICIO DE SESIÓN Y REGISTRO CON MICROSOFT
    @Transactional
    public Map<String, Object> iniciarSesionMicrosoft(
            MicrosoftLoginDTO datos) {

        // 1. Validar criptográficamente el token de Microsoft.
        Jwt token;

        try {
            token = microsoftJwtDecoder.decode(datos.getIdToken());
        } catch (JwtException | IllegalArgumentException e) {
            throw new IllegalArgumentException(
                "No se pudo validar tu identidad de Microsoft. Inicia sesión nuevamente."
            );
        }

        // 2. Obtener el identificador estable de Microsoft.
        String microsoftID = token.getSubject();

        if (microsoftID == null || microsoftID.isBlank()) {
            throw new IllegalArgumentException(
                "Microsoft no proporcionó un identificador válido"
            );
        }

        // 3. Recuperar el correo proporcionado por Microsoft.
        String correo = token.getClaimAsString("preferred_username");

        if (correo == null || correo.isBlank()) {
            correo = token.getClaimAsString("email");
        }

        if (correo == null || correo.isBlank() ||
            !correo.contains("@")) {

            throw new IllegalArgumentException(
                "No se pudo obtener un correo válido de tu cuenta Microsoft"
            );
        }

        correo = correo.trim().toLowerCase();

        // 4. Buscar primero por identificador Microsoft.
        Usuario usuario = usuarioRepository
            .findByGoogleID(microsoftID)
            .orElse(null);

        if (usuario != null) {

            if (!"ACTIVO".equals(usuario.getEstado())) {
                throw new IllegalArgumentException(
                    "Tu cuenta no está activa. Contacta con el administrador"
                );
            }

            return construirRespuesta(
                usuario,
                "Inicio de sesión con Microsoft correcto"
            );
        }

        // 5. No vincular automáticamente cuentas existentes por correo.
        if (usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalArgumentException(
                "Este correo ya tiene una cuenta en TechNova Learn. " +
                "Inicia sesión con tu método tradicional antes de solicitar la vinculación con Microsoft."
            );
        }

        // 6. Crear una cuenta nueva como ESTUDIANTE.
        String nombre = token.getClaimAsString("name");

        if (nombre == null || nombre.isBlank()) {
            nombre = "Usuario Microsoft";
        }

        Usuario nuevoUsuario = new Usuario();

        nuevoUsuario.setNombre(nombre.trim());
        nuevoUsuario.setCorreo(correo);

        // No se necesita contraseña para autenticación Microsoft.
        nuevoUsuario.setPasswordHash(null);

        nuevoUsuario.setRol("ESTUDIANTE");
        nuevoUsuario.setEstado("ACTIVO");
        nuevoUsuario.setIdioma("es");

        // preferred_username no garantiza por sí solo un correo verificado.
        nuevoUsuario.setCorreoVerificado(false);

        // Reutilizamos la columna existente.
        nuevoUsuario.setGoogleID(microsoftID);

        nuevoUsuario.setFechaRegistro(LocalDateTime.now());

        try {
            Usuario guardado = usuarioRepository.saveAndFlush(nuevoUsuario);

            return construirRespuesta(
                guardado,
                "Cuenta creada correctamente con Microsoft"
            );

        } catch (DataIntegrityViolationException e) {
            throw new IllegalArgumentException(
                "No se pudo crear la cuenta. Es posible que el correo o identificador ya esté registrado."
            );
        }
    }

    // CONSTRUIR RESPUESTA DE AUTENTICACIÓN
    private Map<String, Object> construirRespuesta(
            Usuario usuario,
            String mensaje) {

        Map<String, Object> respuesta = new HashMap<>();

        respuesta.put("success", true);
        respuesta.put("message", mensaje);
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
