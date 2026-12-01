
package com.technova.controllers;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class DatabaseController {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/database")
    public ResponseEntity<Map<String, Object>> checkDatabase() {

        Map<String, Object> response = new HashMap<>();

        try {
            String database = jdbcTemplate.queryForObject(
                "SELECT DB_NAME()",
                String.class
            );

            Integer totalUsuarios = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM Usuarios",
                Integer.class
            );

            response.put("success", true);
            response.put("message", "Conexion con Azure SQL exitosa");
            response.put("database", database);
            response.put("totalUsuarios", totalUsuarios);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            response.put("success", false);
            response.put("message", "Error al conectar con Azure SQL");
            response.put("error", e.getMessage());

            return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
        }
    }
}
