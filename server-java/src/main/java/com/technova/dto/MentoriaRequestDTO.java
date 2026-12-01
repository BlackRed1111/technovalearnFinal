
package com.technova.dto;

import java.time.LocalDateTime;

public record MentoriaRequestDTO(
    String titulo,
    String descripcion,
    String enlaceYouTube,
    LocalDateTime fechaInicio
) {}
