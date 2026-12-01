
package com.technova.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ContenidoDTO {

    @NotBlank(message = "El tipo de contenido es obligatorio")
    private String tipoContenido;

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 180, message = "El título no puede superar los 180 caracteres")
    private String titulo;

    private String descripcion;

    private String textoContenido;

    private String archivoURL;

    @Size(max = 255, message = "El nombre del archivo es demasiado largo")
    private String nombreArchivo;

    @Size(max = 100, message = "El tipo de archivo es demasiado largo")
    private String tipoArchivo;

    private Long tamanoArchivo;

    private Integer orden;

    private Long contenidoPadreID;

    public String getTipoContenido() {
        return tipoContenido;
    }

    public void setTipoContenido(String tipoContenido) {
        this.tipoContenido = tipoContenido;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getTextoContenido() {
        return textoContenido;
    }

    public void setTextoContenido(String textoContenido) {
        this.textoContenido = textoContenido;
    }

    public String getArchivoURL() {
        return archivoURL;
    }

    public void setArchivoURL(String archivoURL) {
        this.archivoURL = archivoURL;
    }

    public String getNombreArchivo() {
        return nombreArchivo;
    }

    public void setNombreArchivo(String nombreArchivo) {
        this.nombreArchivo = nombreArchivo;
    }

    public String getTipoArchivo() {
        return tipoArchivo;
    }

    public void setTipoArchivo(String tipoArchivo) {
        this.tipoArchivo = tipoArchivo;
    }

    public Long getTamanoArchivo() {
        return tamanoArchivo;
    }

    public void setTamanoArchivo(Long tamanoArchivo) {
        this.tamanoArchivo = tamanoArchivo;
    }

    public Integer getOrden() {
        return orden;
    }

    public void setOrden(Integer orden) {
        this.orden = orden;
    }

    public Long getContenidoPadreID() {
        return contenidoPadreID;
    }

    public void setContenidoPadreID(Long contenidoPadreID) {
        this.contenidoPadreID = contenidoPadreID;
    }
}
