
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MsalProvider } from "@azure/msal-react";
import { PublicClientApplication } from "@azure/msal-browser";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import { msalConfig } from "./config/msalConfig";

import "./index.css";
import "./styles/Login.css";
import "./styles/Registro.css";

const msalInstance = new PublicClientApplication(msalConfig);

async function iniciarAplicacion() {
  try {
    await msalInstance.initialize();

    createRoot(document.getElementById("root")).render(
      <StrictMode>
        <MsalProvider instance={msalInstance}>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </MsalProvider>
      </StrictMode>
    );
  } catch (error) {
    console.error("Error al inicializar Microsoft Authentication:", error);
  }
}

iniciarAplicacion();
