import { useState } from "react";
import { Login } from "./Login";

export function App() {
  const [mailSesion, setMailSesion] = useState<string | null>(null);

  if (!mailSesion) {
    return <Login onIngreso={setMailSesion} />;
  }

  return (
    <main className="login">
      <h1>Hola, Nati</h1>
      <p>Entraste como {mailSesion}</p>
    </main>
  );
}
