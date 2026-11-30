export function Login() {
  return (
    <main className="login">
      <h1 className="login__titulo">Panel de Natalia</h1>
      <form action="" className="login__formulario">
        <label htmlFor="mail">Mail</label>
        <input id="mail" type="email" autoComplete="username" />

        <label htmlFor="contrasena">Contraseña</label>
        <input
          id="contrasena"
          type="password"
          autoComplete="current-password"
        />
        <button type="submit" className="btn btn--light">
          Entrar
        </button>
      </form>
    </main>
  );
}
