
package com.technova.dto;

import jakarta.validation.constraints.NotBlank;

public class MicrosoftLoginDTO {

    @NotBlank(message = "El token de Microsoft es obligatorio")
    private String idToken;

    public String getIdToken() {
        return idToken;
    }

    public void setIdToken(String idToken) {
        this.idToken = idToken;
    }
}
