import { useState, type FormEvent } from "react";

interface LoginProps {
  onIngreso: (mail: string) => void; // App pasa qué hacer si el login sale bien
}

export function Login({ onIngreso }: LoginProps) {
  // Estado: datos que cambian y que, al cambiar, hacen que React vuelva a dibujar
  const [mail, setMail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // para que el navegador no recargue la página
    setError(null);
    setEnviando(true);

    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mail, contrasena }),
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => null);
        setError(datos?.error?.mensaje ?? "No se pudo iniciar sesión. Probá de nuevo.");
        return;
      }

      const datos: { mail: string } = await respuesta.json();
      onIngreso(datos.mail);
    } catch {
      setError("No hay conexión con el servidor. Revisá tu conexión y probá de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <h1 className="login__titulo">Panel de Natalia</h1>

      <form className="login__formulario" onSubmit={manejarEnvio}>
        <label htmlFor="mail">Mail</label>
        <input
          id="mail"
          type="email"
          autoComplete="username"
          required
          value={mail}
          onChange={(evento) => setMail(evento.target.value)}
        />

        <label htmlFor="contrasena">Contraseña</label>
        <div className="campo-contrasena">
          <input
            id="contrasena"
            type={mostrarContrasena ? "text" : "password"}
            autoComplete="current-password"
            required
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
          />
          {/* Ojito (especificación 11.2): ver lo que se escribe evita errores con contraseñas largas */}
          <button
            type="button"
            className="campo-contrasena__ojo"
            aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={mostrarContrasena}
            onClick={() => setMostrarContrasena(!mostrarContrasena)}
          >
            <IconoOjo tachado={mostrarContrasena} />
          </button>
        </div>

        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--light" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>

        {/* La pantalla de recuperación llega con NR-24 */}
        <a className="login__olvide" href="/admin/recuperar">
          Olvidé mi contraseña
        </a>
      </form>
    </main>
  );
}

// Ojo abierto: la contraseña está oculta y se puede mostrar. Tachado: está visible.
function IconoOjo({ tachado }: { tachado: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {tachado && <path d="M4 4l16 16" />}
    </svg>
  );
}
