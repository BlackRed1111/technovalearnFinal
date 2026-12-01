
package com.technova.services;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class PuntosEstudianteService {

    private final JdbcTemplate jdbcTemplate;

    public PuntosEstudianteService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Object> obtenerPuntos(Long usuarioID) {

        validarEstudiante(usuarioID);

        String sql = """
            WITH IntentosClasificados AS (
                SELECT
                    I.UsuarioID,
                    I.EvaluacionPadreID,
                    CAST(
                        ROUND(
                            (I.PuntajeObtenido * 100.0)
                            / NULLIF(I.PuntajeMaximo, 0),
                            0
                        ) AS INT
                    ) AS Puntos,
                    ROW_NUMBER() OVER (
                        PARTITION BY I.UsuarioID, I.EvaluacionPadreID
                        ORDER BY
                            (I.PuntajeObtenido * 1.0)
                            / NULLIF(I.PuntajeMaximo, 0) DESC,
                            I.FechaCreacion DESC,
                            I.EvaluacionID DESC
                    ) AS NumeroIntento
                FROM Evaluaciones I
                INNER JOIN Evaluaciones E
                    ON E.EvaluacionID = I.EvaluacionPadreID
                WHERE
                    I.TipoRegistro = 'INTENTO'
                    AND I.Estado = 'FINALIZADA'
                    AND I.PuntajeObtenido IS NOT NULL
                    AND I.PuntajeMaximo > 0
                    AND E.TipoRegistro = 'EVALUACION'
                    AND E.Estado NOT IN ('BORRADOR', 'CANCELADA')
            ),
            PuntosPorEstudiante AS (
                SELECT
                    UsuarioID,
                    SUM(Puntos) AS PuntosGanados,
                    COUNT(*) AS EvaluacionesCompletadas,
                    CAST(AVG(CAST(Puntos AS DECIMAL(10,2))) AS DECIMAL(10,2))
                        AS PromedioPuntos
                FROM IntentosClasificados
                WHERE NumeroIntento = 1
                GROUP BY UsuarioID
            ),
            Ranking AS (
                SELECT
                    U.UsuarioID,
                    U.Nombre,
                    COALESCE(P.PuntosGanados, 0) AS PuntosGanados,
                    COALESCE(P.EvaluacionesCompletadas, 0)
                        AS EvaluacionesCompletadas,
                    COALESCE(P.PromedioPuntos, 0) AS PromedioPuntos,
                    DENSE_RANK() OVER (
                        ORDER BY COALESCE(P.PuntosGanados, 0) DESC
                    ) AS Posicion
                FROM Usuarios U
                LEFT JOIN PuntosPorEstudiante P
                    ON P.UsuarioID = U.UsuarioID
                WHERE
                    U.Rol = 'ESTUDIANTE'
                    AND U.Estado = 'ACTIVO'
            )
            SELECT
                UsuarioID,
                Nombre,
                PuntosGanados,
                EvaluacionesCompletadas,
                PromedioPuntos,
                Posicion
            FROM Ranking
            ORDER BY Posicion ASC, Nombre ASC
            """;

        List<Map<String, Object>> resultados =
            jdbcTemplate.queryForList(sql);

        Map<String, Object> estudianteActual = null;
        List<Map<String, Object>> mejoresEstudiantes = new ArrayList<>();

        for (Map<String, Object> fila : resultados) {

            Long id = ((Number) fila.get("UsuarioID")).longValue();

            if (id.equals(usuarioID)) {
                estudianteActual = fila;
            }

            if (mejoresEstudiantes.size() < 10) {
                mejoresEstudiantes.add(fila);
            }
        }

        if (estudianteActual == null) {
            throw new IllegalStateException(
                "No se encontraron los datos del estudiante."
            );
        }

        int puntosGanados = obtenerEntero(
            estudianteActual.get("PuntosGanados")
        );

        int evaluacionesCompletadas = obtenerEntero(
            estudianteActual.get("EvaluacionesCompletadas")
        );

        int posicion = obtenerEntero(
            estudianteActual.get("Posicion")
        );

        BigDecimal promedio = estudianteActual.get("PromedioPuntos")
            instanceof BigDecimal valor
                ? valor
                : BigDecimal.ZERO;

        Map<String, Object> nivel = calcularNivel(puntosGanados);

        Map<String, Object> resumen = new LinkedHashMap<>();
        resumen.put("puntosGanados", puntosGanados);
        resumen.put("puntosDisponibles", puntosGanados);
        resumen.put("evaluacionesCompletadas", evaluacionesCompletadas);
        resumen.put("promedioPuntos", promedio);
        resumen.put("posicion", posicion);
        resumen.put("totalEstudiantes", resultados.size());
        resumen.put("nivel", nivel.get("nombre"));
        resumen.put("siguienteNivel", nivel.get("siguienteNivel"));
        resumen.put("puntosParaSiguienteNivel",
            nivel.get("puntosParaSiguienteNivel"));

        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("resumen", resumen);
        respuesta.put("miPosicion", estudianteActual);
        respuesta.put("ranking", mejoresEstudiantes);

        return respuesta;
    }

    private void validarEstudiante(Long usuarioID) {

        List<Map<String, Object>> usuarios = jdbcTemplate.queryForList(
            """
            SELECT UsuarioID
            FROM Usuarios
            WHERE UsuarioID = ?
              AND Rol = 'ESTUDIANTE'
              AND Estado = 'ACTIVO'
            """,
            usuarioID
        );

        if (usuarios.isEmpty()) {
            throw new IllegalArgumentException(
                "El estudiante no existe o no se encuentra activo."
            );
        }
    }

    private int obtenerEntero(Object valor) {
        return valor instanceof Number numero
            ? numero.intValue()
            : 0;
    }

    private Map<String, Object> calcularNivel(int puntos) {

        String nombre;
        String siguienteNivel;
        int siguienteUmbral;

        if (puntos < 200) {
            nombre = "Novato";
            siguienteNivel = "Explorador";
            siguienteUmbral = 200;
        } else if (puntos < 500) {
            nombre = "Explorador";
            siguienteNivel = "Avanzado";
            siguienteUmbral = 500;
        } else if (puntos < 1000) {
            nombre = "Avanzado";
            siguienteNivel = "Experto";
            siguienteUmbral = 1000;
        } else if (puntos < 2000) {
            nombre = "Experto";
            siguienteNivel = "Maestro";
            siguienteUmbral = 2000;
        } else {
            nombre = "Maestro";
            siguienteNivel = "Nivel máximo";
            siguienteUmbral = 2000;
        }

        Map<String, Object> resultado = new LinkedHashMap<>();
        resultado.put("nombre", nombre);
        resultado.put("siguienteNivel", siguienteNivel);
        resultado.put(
            "puntosParaSiguienteNivel",
            Math.max(0, siguienteUmbral - puntos)
        );

        return resultado;
    }
}
