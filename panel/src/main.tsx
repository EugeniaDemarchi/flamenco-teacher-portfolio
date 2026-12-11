import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "../../CSS/entries/base.entry.css";
import "../../CSS/entries/components.entry.css"; // botones .btn del sitio
import "./panel.css";

const raiz = document.getElementById("raiz");
if (!raiz) {
  throw new Error("No se encontró el elemento #raiz.");
}

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
