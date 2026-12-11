import { useEffect, useState } from "react";
import { Inicio } from "./Inicio";
import { Login } from "./Login";

export function App() {
  const [mailSesion, setMailSesion] = useState<string | null>(null);
  const [verificando, setVerificando] = useState(true); // mientras pregunta a la API si hay sesión

  // Al abrir el panel (o recargar), pregunta si la cookie de sesión sigue siendo válida.
  useEffect(() => {
    let cancelado = false;

    async function verificarSesion() {
      try {
        const respuesta = await fetch("/api/auth/sesion");
        if (respuesta.ok) {
          const datos: { mail: string } = await respuesta.json();
          if (!cancelado) setMailSesion(datos.mail);
        }
        // 401: no hay sesión, se muestra el login
      } catch {
        // Sin conexión: también se muestra el login, que avisa del error al enviar
      } finally {
        if (!cancelado) setVerificando(false);
      }
    }

    void verificarSesion();

    // Limpieza: si el componente desaparece antes de la respuesta, no se toca su estado
    return () => {
      cancelado = true;
    };
  }, []);

  if (verificando) {
    return <p className="cargando">Cargando…</p>;
  }

  if (!mailSesion) {
    return <Login onIngreso={setMailSesion} />;
  }

  return <Inicio mail={mailSesion} onSalir={() => setMailSesion(null)} />;
}
