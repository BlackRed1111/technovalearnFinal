
package com.technova.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

@Configuration
public class MicrosoftTokenConfig {

    private static final String PERSONAL_TENANT_ID =
        "9188040d-6c67-4c5b-b112-36a304b66dad";

    @Value("${microsoft.client-id:}")
    private String clientId;

    @Value("${microsoft.issuer}")
    private String issuer;

    @Value("${microsoft.jwk-set-uri}")
    private String jwkSetUri;

    @Bean
    public JwtDecoder microsoftJwtDecoder() {

        NimbusJwtDecoder decoder =
            NimbusJwtDecoder.withJwkSetUri(jwkSetUri).build();

        // Validar firma, emisor y vigencia.
        OAuth2TokenValidator<Jwt> issuerValidator =
            JwtValidators.createDefaultWithIssuer(issuer);

        // Validar audiencia: debe pertenecer a TechNova Learn.
        OAuth2TokenValidator<Jwt> audienceValidator = jwt -> {

            if (clientId == null || clientId.isBlank()) {
                return invalidToken(
                    "No está configurado el Client ID de Microsoft"
                );
            }

            if (jwt.getAudience() == null ||
                !jwt.getAudience().contains(clientId)) {

                return invalidToken(
                    "El token no pertenece a TechNova Learn"
                );
            }

            return OAuth2TokenValidatorResult.success();
        };

        // Restringir la autenticación a cuentas personales.
        OAuth2TokenValidator<Jwt> tenantValidator = jwt -> {

            String tenantId = jwt.getClaimAsString("tid");

            if (!PERSONAL_TENANT_ID.equalsIgnoreCase(tenantId)) {
                return invalidToken(
                    "Solo se permiten cuentas personales de Microsoft"
                );
            }

            return OAuth2TokenValidatorResult.success();
        };

        decoder.setJwtValidator(
            new DelegatingOAuth2TokenValidator<>(
                issuerValidator,
                audienceValidator,
                tenantValidator
            )
        );

        return decoder;
    }

    private OAuth2TokenValidatorResult invalidToken(String description) {

        return OAuth2TokenValidatorResult.failure(
            new OAuth2Error(
                "invalid_token",
                description,
                null
            )
        );
    }
}
