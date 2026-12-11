import { useState } from "react";

interface InicioProps {
  mail: string;
  onSalir: () => void;
}

// Pantalla de inicio del panel. Por ahora, saludo y cierre de sesión;
// las secciones (Obras, Clases, Shows, Mensajes) se suman en las próximas historias.
export function Inicio({ mail, onSalir }: InicioProps) {
  const [saliendo, setSaliendo] = useState(false);

  async function cerrarSesion() {
    setSaliendo(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Aunque falle la red, se vuelve al login: la cookie vence sola a los 7 días
    } finally {
      onSalir();
    }
  }

  return (
    <main className="inicio">
      <header className="inicio__encabezado">
        <h1>Hola, Nati</h1>
        <button type="button" className="btn btn--outline" onClick={cerrarSesion} disabled={saliendo}>
          {saliendo ? "Saliendo…" : "Cerrar sesión"}
        </button>
      </header>
      <p>Entraste como {mail}</p>
    </main>
  );
}
