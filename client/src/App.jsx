
import { Navigate, Route, Routes } from "react-router-dom";

// ======================================================
// AUTENTICACIÓN Y PÁGINAS GENERALES
// ======================================================

import Inicio from "./pages/Inicio";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Dashboard from "./pages/Dashboard";
import RutaProtegida from "./components/RutaProtegida";

// ======================================================
// ADMINISTRADOR
// ======================================================

import AdminUsuarios from "./pages/AdminUsuarios";
import AdminMentorias from "./pages/AdminMentorias";
import AdminAjustes from "./pages/AdminAjustes";
import AdminLayout from "./layouts/AdminLayout";

// ======================================================
// ESTUDIANTE
// ======================================================

import EstudianteDashboard from "./pages/EstudianteDashboard";
import EstudianteCursos from "./pages/EstudianteCursos";
import EstudianteContenido from "./pages/EstudianteContenido";
import EstudiantePuntos from "./pages/EstudiantePuntos";
import EstudianteHorario from "./pages/EstudianteHorario";
import EstudianteMentorias from "./pages/EstudianteMentorias";
import EstudianteCertificaciones from "./pages/EstudianteCertificaciones";
import EstudianteAjustes from "./pages/EstudianteAjustes";
import VerificarCertificado from "./pages/VerificarCertificado";

// ======================================================
// DOCENTE
// ======================================================

import DocenteDashboard from "./pages/DocenteDashboard";
import DocenteCursos from "./pages/DocenteCursos";
import DocenteContenido from "./pages/DocenteContenido";
import DocenteEvaluaciones from "./pages/DocenteEvaluaciones";
import DocenteEvaluacionesInicio from "./pages/DocenteEvaluacionesInicio";
import DocenteEstudiantes from "./pages/DocenteEstudiantes";
import DocenteSeguimiento from "./pages/DocenteSeguimiento";
import DocenteAgenda from "./pages/DocenteAgenda";
import DocenteMentorias from "./pages/DocenteMentorias";
import DocenteAjustes from "./pages/DocenteAjustes";

// ======================================================
// LAYOUTS
// ======================================================

import EstudianteLayout from "./layouts/EstudianteLayout";
import DocenteLayout from "./layouts/DocenteLayout";

// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function App() {
    return (
        <Routes>

            {/* ================================================= */}
            {/* PÁGINA DE INICIO PÚBLICA */}
            {/* ================================================= */}

            <Route
                path="/"
                element={<Inicio />}
            />

            {/* ================================================= */}
            {/* AUTENTICACIÓN */}
            {/* ================================================= */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/registro"
                element={<Registro />}
            />

            {/* ================================================= */}
            {/* VERIFICACIÓN PÚBLICA DE CERTIFICADOS */}
            {/* ================================================= */}

            <Route
                path="/verificar-certificado"
                element={<VerificarCertificado />}
            />

            {/* ================================================= */}
            {/* ÁREA DEL ESTUDIANTE */}
            {/* ================================================= */}

            <Route
                path="/estudiante"
                element={
                    <RutaProtegida rolesPermitidos={["ESTUDIANTE"]}>
                        <EstudianteLayout />
                    </RutaProtegida>
                }
            >

                <Route
                    index
                    element={<EstudianteDashboard />}
                />

                <Route
                    path="cursos"
                    element={<EstudianteCursos />}
                />

                <Route
                    path="cursos/:cursoId/contenido"
                    element={<EstudianteContenido />}
                />

                <Route
                    path="agenda"
                    element={<EstudianteHorario />}
                />

                <Route
                    path="puntos"
                    element={<EstudiantePuntos />}
                />

                <Route
                    path="mentorias"
                    element={<EstudianteMentorias />}
                />

                <Route
                    path="certificaciones"
                    element={<EstudianteCertificaciones />}
                />

                <Route
                    path="ajustes"
                    element={<EstudianteAjustes />}
                />

            </Route>

            {/* ================================================= */}
            {/* ÁREA DEL DOCENTE */}
            {/* ================================================= */}

            <Route
                path="/docente"
                element={
                    <RutaProtegida rolesPermitidos={["DOCENTE"]}>
                        <DocenteLayout />
                    </RutaProtegida>
                }
            >

                <Route
                    index
                    element={<DocenteDashboard />}
                />

                <Route
                    path="cursos"
                    element={<DocenteCursos />}
                />

                <Route
                    path="cursos/:cursoId/contenido"
                    element={<DocenteContenido />}
                />

                <Route
                    path="evaluaciones"
                    element={<DocenteEvaluacionesInicio />}
                />

                <Route
                    path="evaluaciones/:cursoId"
                    element={<DocenteEvaluaciones />}
                />

                <Route
                    path="estudiantes"
                    element={<DocenteEstudiantes />}
                />

                <Route
                    path="seguimiento"
                    element={<DocenteSeguimiento />}
                />

                <Route
                    path="agenda"
                    element={<DocenteAgenda />}
                />

                <Route
                    path="mentorias"
                    element={<DocenteMentorias />}
                />

                <Route
                    path="ajustes"
                    element={<DocenteAjustes />}
                />

            </Route>

            {/* ================================================= */}
            {/* ÁREA DEL ADMINISTRADOR */}
            {/* ================================================= */}

            <Route
                path="/administrador"
                element={
                    <RutaProtegida rolesPermitidos={["ADMINISTRADOR"]}>
                        <AdminLayout />
                    </RutaProtegida>
                }
            >

                <Route
                    index
                    element={<Dashboard />}
                />

                <Route
                    path="usuarios"
                    element={<AdminUsuarios />}
                />

                <Route
                    path="mentorias"
                    element={<AdminMentorias />}
                />

                <Route
                    path="ajustes"
                    element={<AdminAjustes />}
                />

            </Route>

            {/* ================================================= */}
            {/* PÁGINA NO ENCONTRADA */}
            {/* ================================================= */}

            <Route
                path="*"
                element={
                    <main style={{ padding: "40px", textAlign: "center" }}>
                        <h1>404</h1>
                        <p>Página no encontrada.</p>
                    </main>
                }
            />

        </Routes>
    );
}
