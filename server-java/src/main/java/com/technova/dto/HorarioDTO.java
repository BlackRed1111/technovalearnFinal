
package com.technova.dto;

import java.time.LocalDateTime;

public record HorarioDTO(
        Long horarioID,
        Long cursoID,
        String nombreCurso,
        Long docenteID,
        String nombreDocente,
        String titulo,
        String descripcion,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin,
        String estado
) {
}
