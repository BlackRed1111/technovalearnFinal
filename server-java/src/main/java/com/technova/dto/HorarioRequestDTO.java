package com.technova.dto;

import java.time.LocalDateTime;

public record HorarioRequestDTO(
        String titulo,
        String descripcion,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin
) {
}