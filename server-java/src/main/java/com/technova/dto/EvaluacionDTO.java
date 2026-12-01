
package com.technova.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class EvaluacionDTO {

    @Size(max = 180, message = "El título no puede superar los 180 caracteres")
    private String titulo;

    private String descripcion;

    private String contenidoJSON;

    private String respuestasJSON;

    @Positive(message = "El tiempo límite debe ser mayor que cero")
    private Integer tiempoLimiteMinutos;

    @DecimalMin(value = "0.00", message = "El puntaje máximo no puede ser negativo")
    private BigDecimal puntajeMaximo;

    @DecimalMin(value = "0.00", message = "La nota mínima no puede ser negativa")
    private BigDecimal notaMinima;

    private LocalDateTime fechaInicio;

    private LocalDateTime fechaFin;

    public EvaluacionDTO() {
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

    public String getContenidoJSON() {
        return contenidoJSON;
    }

    public void setContenidoJSON(String contenidoJSON) {
        this.contenidoJSON = contenidoJSON;
    }

    public String getRespuestasJSON() {
        return respuestasJSON;
    }

    public void setRespuestasJSON(String respuestasJSON) {
        this.respuestasJSON = respuestasJSON;
    }

    public Integer getTiempoLimiteMinutos() {
        return tiempoLimiteMinutos;
    }

    public void setTiempoLimiteMinutos(Integer tiempoLimiteMinutos) {
        this.tiempoLimiteMinutos = tiempoLimiteMinutos;
    }

    public BigDecimal getPuntajeMaximo() {
        return puntajeMaximo;
    }

    public void setPuntajeMaximo(BigDecimal puntajeMaximo) {
        this.puntajeMaximo = puntajeMaximo;
    }

    public BigDecimal getNotaMinima() {
        return notaMinima;
    }

    public void setNotaMinima(BigDecimal notaMinima) {
        this.notaMinima = notaMinima;
    }

    public LocalDateTime getFechaInicio() {
        return fechaInicio;
    }

    public void setFechaInicio(LocalDateTime fechaInicio) {
        this.fechaInicio = fechaInicio;
    }

    public LocalDateTime getFechaFin() {
        return fechaFin;
    }

    public void setFechaFin(LocalDateTime fechaFin) {
        this.fechaFin = fechaFin;
    }
}
