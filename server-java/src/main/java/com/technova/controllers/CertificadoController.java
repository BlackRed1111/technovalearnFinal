
package com.technova.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.technova.services.CertificadoService;

@RestController
@RequestMapping("/api/certificados")
@CrossOrigin(origins = "https://technova-g3ejhkaegnhgbwcz.brazilsouth-01.azurewebsites.net")
public class CertificadoController {

    private final CertificadoService certificadoService;

    public CertificadoController(
            CertificadoService certificadoService) {

        this.certificadoService = certificadoService;
    }

    // =====================================================
    // LISTAR CERTIFICADOS DEL ESTUDIANTE
    // =====================================================

    @GetMapping("/estudiante/{usuarioID}")
    public ResponseEntity<List<Map<String, Object>>>
            listarCertificadosEstudiante(
                    @PathVariable Long usuarioID) {

        List<Map<String, Object>> certificados =
                certificadoService.listarCertificadosEstudiante(
                        usuarioID
                );

        return ResponseEntity.ok(certificados);
    }

    // =====================================================
    // DESCARGAR CERTIFICADO PDF
    // =====================================================

    @GetMapping("/{certificadoID}/descargar/{usuarioID}")
    public ResponseEntity<byte[]> descargarCertificado(
            @PathVariable Long certificadoID,
            @PathVariable Long usuarioID) {

        Map<String, Object> certificado =
                certificadoService.descargarCertificado(
                        certificadoID,
                        usuarioID
                );

        byte[] contenido =
                (byte[]) certificado.get("ArchivoContenido");

        String nombreArchivo =
                String.valueOf(certificado.get("NombreArchivo"));

        ContentDisposition disposicion =
                ContentDisposition.attachment()
                        .filename(nombreArchivo)
                        .build();

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(disposicion);
        headers.setContentLength(contenido.length);
        headers.setCacheControl("no-store");

        return new ResponseEntity<>(
                contenido,
                headers,
                HttpStatus.OK
        );
    }

    // =====================================================
    // VERIFICAR CERTIFICADO PÚBLICAMENTE
    // =====================================================

    @GetMapping("/verificar/{codigo}")
    public ResponseEntity<Map<String, Object>> verificarCertificado(
            @PathVariable String codigo) {

        Map<String, Object> resultado =
                certificadoService.verificarCertificado(codigo);

        return ResponseEntity.ok(resultado);
    }
}
