
        package com.technova.services;

        import java.awt.Color;
        import java.io.ByteArrayOutputStream;
        import java.io.IOException;
        import java.time.LocalDate;
        import java.time.format.DateTimeFormatter;
        import java.util.EnumMap;
        import java.util.HashMap;
        import java.util.List;
        import java.util.Locale;
        import java.util.Map;
        import java.util.UUID;

        import org.apache.pdfbox.pdmodel.PDDocument;
        import org.apache.pdfbox.pdmodel.PDPage;
        import org.apache.pdfbox.pdmodel.PDPageContentStream;
        import org.apache.pdfbox.pdmodel.common.PDRectangle;
        import org.apache.pdfbox.pdmodel.font.PDType1Font;
        import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
        import org.apache.pdfbox.pdmodel.graphics.image.PDImageXObject;

        import org.springframework.beans.factory.annotation.Value;
        import org.springframework.jdbc.core.JdbcTemplate;
        import org.springframework.stereotype.Service;
        import org.springframework.transaction.annotation.Transactional;

        import com.google.zxing.BarcodeFormat;
        import com.google.zxing.EncodeHintType;
        import com.google.zxing.WriterException;
        import com.google.zxing.client.j2se.MatrixToImageWriter;
        import com.google.zxing.common.BitMatrix;
        import com.google.zxing.qrcode.QRCodeWriter;
        import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

        @Service
        public class CertificadoService {

        private final JdbcTemplate jdbcTemplate;

        @Value("${app.certificados.url-verificacion:https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net/verificar-certificado}")
        private String urlVerificacion;

        public CertificadoService(JdbcTemplate jdbcTemplate) {
                this.jdbcTemplate = jdbcTemplate;
        }

        // =====================================================
        // EMITIR CERTIFICADO AUTOMÁTICAMENTE
        // =====================================================

        @Transactional
        public Long emitirSiCorresponde(
                Long usuarioID,
                Long cursoID,
                Long inscripcionID) {

                List<Map<String, Object>> datosLista = jdbcTemplate.queryForList("""
                SELECT
                        I.InscripcionID,
                        CONVERT(varchar(10), I.FechaFinalizacion, 23)
                        AS FechaFinalizacion,
                        U.Nombre AS NombreEstudiante,
                        C.Nombre AS NombreCurso
                FROM Inscripciones I
                INNER JOIN Usuarios U
                        ON U.UsuarioID = I.UsuarioID
                INNER JOIN Cursos C
                        ON C.CursoID = I.CursoID
                WHERE I.InscripcionID = ?
                AND I.UsuarioID = ?
                AND I.CursoID = ?
                AND I.Estado = 'FINALIZADA'
                AND I.PorcentajeAvance >= 100
                AND I.FechaFinalizacion IS NOT NULL
                """,
                inscripcionID,
                usuarioID,
                cursoID
                );

                if (datosLista.isEmpty()) {
                return null;
                }

                Map<String, Object> datos = datosLista.get(0);

                String nombreEstudiante =
                        String.valueOf(datos.get("NombreEstudiante"));

                String nombreCurso =
                        String.valueOf(datos.get("NombreCurso"));

                LocalDate fechaFinalizacion = LocalDate.parse(
                        String.valueOf(datos.get("FechaFinalizacion"))
                );

                // Bloqueo para evitar emisiones simultáneas
                // para una misma inscripción.
                List<Map<String, Object>> certificadosExistentes =
                        jdbcTemplate.queryForList("""
                        SELECT
                                CertificadoID,
                                CodigoVerificacion
                        FROM Certificados WITH (UPDLOCK, HOLDLOCK)
                        WHERE InscripcionID = ?
                        """,
                        inscripcionID
                        );

                Long certificadoID = null;
                UUID codigoVerificacion;

                if (!certificadosExistentes.isEmpty()) {

                Map<String, Object> existente =
                        certificadosExistentes.get(0);

                certificadoID = ((Number)
                        existente.get("CertificadoID")).longValue();

                Object codigoExistente =
                        existente.get("CodigoVerificacion");

                codigoVerificacion = codigoExistente == null
                        ? UUID.randomUUID()
                        : UUID.fromString(String.valueOf(codigoExistente));

                } else {
                codigoVerificacion = UUID.randomUUID();
                }

                byte[] pdf;

                try {
                pdf = generarPDF(
                        nombreEstudiante,
                        nombreCurso,
                        fechaFinalizacion,
                        codigoVerificacion
                );
                } catch (Exception e) {
                throw new RuntimeException(
                        "No se pudo generar el PDF del certificado.",
                        e
                );
                }

                if (certificadoID != null) {

                // Si ya existía una solicitud o un certificado,
                // se actualiza el mismo registro.
                jdbcTemplate.update("""
                        UPDATE Certificados
                        SET Estado = 'EMITIDO',
                        CodigoVerificacion = ?,
                        FechaEmision = COALESCE(
                                FechaEmision,
                                SYSDATETIME()
                        ),
                        ArchivoContenido = ?
                        WHERE CertificadoID = ?
                        """,
                        codigoVerificacion,
                        pdf,
                        certificadoID
                );

                } else {

                // Certificado nuevo. CertificadoID y los demás
                // campos autogenerados se administran en SQL Server.
                jdbcTemplate.update("""
                        INSERT INTO Certificados (
                        InscripcionID,
                        Estado,
                        FechaSolicitud,
                        CodigoVerificacion,
                        FechaEmision,
                        ArchivoContenido
                        )
                        VALUES (
                        ?,
                        'EMITIDO',
                        SYSDATETIME(),
                        ?,
                        SYSDATETIME(),
                        ?
                        )
                        """,
                        inscripcionID,
                        codigoVerificacion,
                        pdf
                );

                certificadoID = jdbcTemplate.queryForObject("""
                        SELECT CertificadoID
                        FROM Certificados
                        WHERE InscripcionID = ?
                        """,
                        Long.class,
                        inscripcionID
                );
                }

                return certificadoID;
        }

        // =====================================================
        // LISTAR CERTIFICADOS DEL ESTUDIANTE
        // =====================================================

        public List<Map<String, Object>> listarCertificadosEstudiante(
                Long usuarioID) {

                return jdbcTemplate.queryForList("""
                SELECT
                        CE.CertificadoID,
                        CE.InscripcionID,
                        CE.Estado,
                        CE.FechaEmision,
                        CE.CodigoVerificacion,
                        C.CursoID,
                        C.Nombre AS NombreCurso
                FROM Certificados CE
                INNER JOIN Inscripciones I
                        ON I.InscripcionID = CE.InscripcionID
                INNER JOIN Cursos C
                        ON C.CursoID = I.CursoID
                WHERE I.UsuarioID = ?
                AND CE.Estado = 'EMITIDO'
                AND CE.ArchivoContenido IS NOT NULL
                ORDER BY CE.FechaEmision DESC
                """,
                usuarioID
                );
        }

        // =====================================================
        // DESCARGAR CERTIFICADO
        // =====================================================

        public Map<String, Object> descargarCertificado(
                Long certificadoID,
                Long usuarioID) {

                List<Map<String, Object>> resultados =
                        jdbcTemplate.queryForList("""
                        SELECT
                                CE.CertificadoID,
                                CE.ArchivoContenido
                        FROM Certificados CE
                        INNER JOIN Inscripciones I
                                ON I.InscripcionID = CE.InscripcionID
                        WHERE CE.CertificadoID = ?
                        AND I.UsuarioID = ?
                        AND CE.Estado = 'EMITIDO'
                        AND CE.ArchivoContenido IS NOT NULL
                        """,
                        certificadoID,
                        usuarioID
                        );

                if (resultados.isEmpty()) {
                throw new IllegalArgumentException(
                        "El certificado no existe o no tienes permiso para descargarlo."
                );
                }

                Map<String, Object> resultado = new HashMap<>();

                resultado.put(
                        "ArchivoContenido",
                        resultados.get(0).get("ArchivoContenido")
                );

                resultado.put(
                        "NombreArchivo",
                        "Certificado-TechNova-"
                                + certificadoID
                                + ".pdf"
                );

                resultado.put("TipoArchivo", "application/pdf");

                return resultado;
        }

        // =====================================================
        // VERIFICACIÓN PÚBLICA
        // =====================================================

        public Map<String, Object> verificarCertificado(
                String codigo) {

                Map<String, Object> respuesta = new HashMap<>();

                UUID codigoUUID;

                try {
                codigoUUID = UUID.fromString(codigo);
                } catch (Exception e) {
                respuesta.put("valido", false);
                respuesta.put("mensaje", "Código de verificación inválido.");
                return respuesta;
                }

                List<Map<String, Object>> resultados =
                        jdbcTemplate.queryForList("""
                        SELECT
                                CE.CertificadoID,
                                CE.CodigoVerificacion,
                                CE.FechaEmision,
                                I.FechaFinalizacion,
                                U.Nombre AS NombreEstudiante,
                                C.Nombre AS NombreCurso
                        FROM Certificados CE
                        INNER JOIN Inscripciones I
                                ON I.InscripcionID = CE.InscripcionID
                        INNER JOIN Usuarios U
                                ON U.UsuarioID = I.UsuarioID
                        INNER JOIN Cursos C
                                ON C.CursoID = I.CursoID
                        WHERE CE.CodigoVerificacion = ?
                        AND CE.Estado = 'EMITIDO'
                        AND CE.ArchivoContenido IS NOT NULL
                        """,
                        codigoUUID
                        );

                if (resultados.isEmpty()) {
                respuesta.put("valido", false);
                respuesta.put(
                        "mensaje",
                        "No se encontró un certificado válido con ese código."
                );
                return respuesta;
                }

                Map<String, Object> certificado = resultados.get(0);

                respuesta.put("valido", true);
                respuesta.put(
                        "mensaje",
                        "Certificado auténtico emitido por TechNova Learn."
                );
                respuesta.put(
                        "certificadoID",
                        certificado.get("CertificadoID")
                );
                respuesta.put(
                        "codigoVerificacion",
                        certificado.get("CodigoVerificacion")
                );
                respuesta.put(
                        "nombreEstudiante",
                        certificado.get("NombreEstudiante")
                );
                respuesta.put(
                        "nombreCurso",
                        certificado.get("NombreCurso")
                );
                respuesta.put(
                        "fechaFinalizacion",
                        certificado.get("FechaFinalizacion")
                );
                respuesta.put(
                        "fechaEmision",
                        certificado.get("FechaEmision")
                );

                return respuesta;
        }

        // =====================================================
        // GENERAR PDF
        // =====================================================

        private byte[] generarPDF(
                String nombreEstudiante,
                String nombreCurso,
                LocalDate fechaFinalizacion,
                UUID codigoVerificacion)
                throws IOException, WriterException {

                PDRectangle formato = new PDRectangle(
                        PDRectangle.A4.getHeight(),
                        PDRectangle.A4.getWidth()
                );

                try (PDDocument documento = new PDDocument();
                ByteArrayOutputStream salida = new ByteArrayOutputStream()) {

                PDPage pagina = new PDPage(formato);
                documento.addPage(pagina);

                float ancho = formato.getWidth();
                float alto = formato.getHeight();

                PDType1Font normal = new PDType1Font(
                        Standard14Fonts.FontName.HELVETICA
                );

                PDType1Font negrita = new PDType1Font(
                        Standard14Fonts.FontName.HELVETICA_BOLD
                );

                try (PDPageContentStream contenido =
                        new PDPageContentStream(documento, pagina)) {

                        // Fondo blanco y marco institucional.
                        contenido.setStrokingColor(
                                new Color(87, 48, 145)
                        );
                        contenido.setLineWidth(4);
                        contenido.addRect(
                                25,
                                25,
                                ancho - 50,
                                alto - 50
                        );
                        contenido.stroke();

                        contenido.setStrokingColor(
                                new Color(190, 165, 225)
                        );
                        contenido.setLineWidth(1);
                        contenido.addRect(
                                35,
                                35,
                                ancho - 70,
                                alto - 70
                        );
                        contenido.stroke();

                        // Identidad institucional.
                        escribirCentrado(
                                contenido,
                                negrita,
                                "TECHNOVA LEARN",
                                28,
                                alto - 105,
                                ancho,
                                new Color(75, 38, 130)
                        );

                        escribirCentrado(
                                contenido,
                                normal,
                                "FORMACION - TECNOLOGIA - APRENDIZAJE",
                                10,
                                alto - 128,
                                ancho,
                                Color.DARK_GRAY
                        );

                        escribirCentrado(
                                contenido,
                                negrita,
                                "CERTIFICADO DE FINALIZACION",
                                25,
                                alto - 195,
                                ancho,
                                new Color(45, 45, 55)
                        );

                        escribirCentrado(
                                contenido,
                                normal,
                                "Se certifica que",
                                14,
                                alto - 240,
                                ancho,
                                Color.DARK_GRAY
                        );

                        escribirCentrado(
                                contenido,
                                negrita,
                                limpiarTexto(nombreEstudiante),
                                27,
                                alto - 290,
                                ancho,
                                new Color(75, 38, 130)
                        );

                        escribirCentrado(
                                contenido,
                                normal,
                                "ha completado satisfactoriamente el curso",
                                14,
                                alto - 330,
                                ancho,
                                Color.DARK_GRAY
                        );

                        escribirCentrado(
                                contenido,
                                negrita,
                                limpiarTexto(nombreCurso),
                                21,
                                alto - 370,
                                ancho,
                                new Color(45, 45, 55)
                        );

                        DateTimeFormatter formatoFecha =
                                DateTimeFormatter.ofPattern(
                                        "dd 'de' MMMM 'de' yyyy",
                                        new Locale("es", "PE")
                                );

                        String fecha = fechaFinalizacion.format(formatoFecha);

                        escribirCentrado(
                                contenido,
                                normal,
                                "Fecha de finalizacion: " + fecha,
                                12,
                                alto - 415,
                                ancho,
                                Color.DARK_GRAY
                        );

                        // Firma institucional.
                        contenido.setStrokingColor(
                                new Color(90, 90, 90)
                        );
                        contenido.setLineWidth(1);

                        contenido.moveTo(115, 115);
                        contenido.lineTo(330, 115);
                        contenido.stroke();

                        escribirCentradoEnRango(
                                contenido,
                                negrita,
                                "TECHNOVA LEARN",
                                11,
                                330,
                                115,
                                215
                        );

                        escribirCentradoEnRango(
                                contenido,
                                normal,
                                "Institucion emisora",
                                9,
                                330,
                                98,
                                215
                        );

                        // Código QR.
                        byte[] qrBytes = generarQR(
                                urlVerificacion
                                        + "?codigo="
                                        + codigoVerificacion
                        );

                        PDImageXObject imagenQR =
                                PDImageXObject.createFromByteArray(
                                        documento,
                                        qrBytes,
                                        "codigo-qr"
                                );

                        contenido.drawImage(
                                imagenQR,
                                ancho - 170,
                                85,
                                100,
                                100
                        );

                        // Código de verificación.
                        contenido.setNonStrokingColor(
                                Color.DARK_GRAY
                        );

                        contenido.beginText();
                        contenido.setFont(normal, 8);
                        contenido.newLineAtOffset(
                                ancho - 205,
                                70
                        );
                        contenido.showText("CODIGO DE VERIFICACION");
                        contenido.endText();

                        contenido.beginText();
                        contenido.setFont(negrita, 8);
                        contenido.newLineAtOffset(
                                ancho - 205,
                                56
                        );
                        contenido.showText(
                                codigoVerificacion.toString()
                        );
                        contenido.endText();
                }

                documento.save(salida);

                return salida.toByteArray();
                }
        }

        // =====================================================
        // GENERAR QR
        // =====================================================

        private byte[] generarQR(String texto)
                throws WriterException, IOException {

                Map<EncodeHintType, Object> opciones =
                        new EnumMap<>(EncodeHintType.class);

                opciones.put(
                        EncodeHintType.CHARACTER_SET,
                        "UTF-8"
                );

                opciones.put(
                        EncodeHintType.ERROR_CORRECTION,
                        ErrorCorrectionLevel.M
                );

                opciones.put(
                        EncodeHintType.MARGIN,
                        1
                );

                BitMatrix matriz = new QRCodeWriter().encode(
                        texto,
                        BarcodeFormat.QR_CODE,
                        300,
                        300,
                        opciones
                );

                ByteArrayOutputStream salida =
                        new ByteArrayOutputStream();

                MatrixToImageWriter.writeToStream(
                        matriz,
                        "PNG",
                        salida
                );

                return salida.toByteArray();
        }

        // =====================================================
        // ESCRIBIR TEXTO CENTRADO
        // =====================================================

        private void escribirCentrado(
                PDPageContentStream contenido,
                PDType1Font fuente,
                String texto,
                float tamano,
                float y,
                float anchoPagina,
                Color color)
                throws IOException {

                texto = limpiarTexto(texto);

                float anchoTexto =
                        fuente.getStringWidth(texto)
                        / 1000
                        * tamano;

                float x = (anchoPagina - anchoTexto) / 2;

                contenido.setNonStrokingColor(color);
                contenido.beginText();
                contenido.setFont(fuente, tamano);
                contenido.newLineAtOffset(x, y);
                contenido.showText(texto);
                contenido.endText();
        }

        private void escribirCentradoEnRango(
                PDPageContentStream contenido,
                PDType1Font fuente,
                String texto,
                float tamano,
                float centroX,
                float y,
                float anchoRango)
                throws IOException {

                texto = limpiarTexto(texto);

                float anchoTexto =
                        fuente.getStringWidth(texto)
                        / 1000
                        * tamano;

                float x = centroX
                        + (anchoRango - anchoTexto) / 2;

                contenido.beginText();
                contenido.setFont(fuente, tamano);
                contenido.newLineAtOffset(x, y);
                contenido.showText(texto);
                contenido.endText();
        }

        // =====================================================
        // LIMPIAR CARACTERES NO SOPORTADOS POR HELVETICA
        // =====================================================

        private String limpiarTexto(String texto) {

                if (texto == null) {
                return "";
                }

                return texto
                        .replace("–", "-")
                        .replace("—", "-")
                        .replace("“", "\"")
                        .replace("”", "\"")
                        .replace("‘", "'")
                        .replace("’", "'")
                        .replaceAll("[^\\u0020-\\u00FF]", "?");
        }
        }
