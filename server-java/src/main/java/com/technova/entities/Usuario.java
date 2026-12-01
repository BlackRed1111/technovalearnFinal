
package com.technova.entities;

import java.time.LocalDateTime;

import org.hibernate.annotations.Nationalized;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "Usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UsuarioID")
    private Long usuarioID;

    @Nationalized
    @Column(name = "Nombre", length = 120, nullable = false)
    private String nombre;

    @Nationalized
    @Column(name = "Correo", length = 180, nullable = false)
    private String correo;

    @Nationalized
    @Column(name = "PasswordHash", length = 255)
    private String passwordHash;

    @Nationalized
    @Column(name = "Rol", length = 20, nullable = false)
    private String rol;

    @Nationalized
    @Column(name = "Estado", length = 15, nullable = false)
    private String estado;

    @Nationalized
    @Column(name = "FotoPerfil", length = 500)
    private String fotoPerfil;

    @Nationalized
    @Column(name = "Idioma", length = 5, nullable = false)
    private String idioma;

    @Nationalized
    @Column(name = "GoogleID", length = 255)
    private String googleID;

    @Column(name = "CorreoVerificado", nullable = false)
    private Boolean correoVerificado;

    @Nationalized
    @Column(name = "TokenRecuperacionHash", length = 255)
    private String tokenRecuperacionHash;

    @Column(name = "TokenRecuperacionExpira")
    private LocalDateTime tokenRecuperacionExpira;

    @Column(name = "FechaRegistro", nullable = false)
    private LocalDateTime fechaRegistro;

    @Column(name = "FechaActualizacion")
    private LocalDateTime fechaActualizacion;

    public Long getUsuarioID() {
        return usuarioID;
    }

    public void setUsuarioID(Long usuarioID) {
        this.usuarioID = usuarioID;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getCorreo() {
        return correo;
    }

    public void setCorreo(String correo) {
        this.correo = correo;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getRol() {
        return rol;
    }

    public void setRol(String rol) {
        this.rol = rol;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getFotoPerfil() {
        return fotoPerfil;
    }

    public void setFotoPerfil(String fotoPerfil) {
        this.fotoPerfil = fotoPerfil;
    }

    public String getIdioma() {
        return idioma;
    }

    public void setIdioma(String idioma) {
        this.idioma = idioma;
    }

    public String getGoogleID() {
        return googleID;
    }

    public void setGoogleID(String googleID) {
        this.googleID = googleID;
    }

    public Boolean getCorreoVerificado() {
        return correoVerificado;
    }

    public void setCorreoVerificado(Boolean correoVerificado) {
        this.correoVerificado = correoVerificado;
    }

    public String getTokenRecuperacionHash() {
        return tokenRecuperacionHash;
    }

    public void setTokenRecuperacionHash(String tokenRecuperacionHash) {
        this.tokenRecuperacionHash = tokenRecuperacionHash;
    }

    public LocalDateTime getTokenRecuperacionExpira() {
        return tokenRecuperacionExpira;
    }

    public void setTokenRecuperacionExpira(LocalDateTime tokenRecuperacionExpira) {
        this.tokenRecuperacionExpira = tokenRecuperacionExpira;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(LocalDateTime fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public LocalDateTime getFechaActualizacion() {
        return fechaActualizacion;
    }

    public void setFechaActualizacion(LocalDateTime fechaActualizacion) {
        this.fechaActualizacion = fechaActualizacion;
    }
}
