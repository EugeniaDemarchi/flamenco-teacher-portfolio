import { useState, type FormEvent } from "react";

interface LoginProps {
  onIngreso: (mail: string) => void; // App pasa que hacer si el login esta ok
}

export function Login({ onIngreso }: LoginProps) {
  //Estado: datos que cambian, y al cambiar hacen que React los vuelva a dibujar.

  const [mail, setMail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviando] = useState(false);

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // para que el navegador no recargue la pagina
    setError(null);
    setEnviando(true);

    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ mail, contrasena }),
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => null);
        setError(
          datos?.error?.mensaje ?? "No se pudo iniciar sesión. Probá de nuevo",
        );
        return;
      }

      const datos: { mail: string } = await respuesta.json();
      onIngreso(datos.mail);
    } catch {
      setError(
        "No hay conexión con el servidor. Revisá tu conexión y probá de nuevo ",
      );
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
        <input
          id="contrasena"
          type="password"
          autoComplete="current-password"
          required
          value={contrasena}
          onChange={(evento) => setContrasena(evento.target.value)}
        />

        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--light" disabled={enviado}>
          {enviado ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
