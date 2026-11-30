import type { CookieOptions, Request, Response } from "express";
import { ErrorApi } from "../errors/error-api";
import { DURACION_SESION_MS, iniciarSesion } from "../services/auth.service";

const NOMBRE_COOKIE = "sesion";

// 11.2: httpOnly (el JavaScript de la página no la lee), Secure (solo HTTPS),
// SameSite=Strict (no viaja desde otros sitios: frena CSRF) y solo para /api.
const OPCIONES_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/api",
};

interface CuerpoLogin {
  mail?: unknown;
  contrasena?: unknown;
}

export async function login(req: Request<object, unknown, CuerpoLogin>, res: Response) {
  const { mail, contrasena } = req.body ?? {};
  if (typeof mail !== "string" || typeof contrasena !== "string" || !mail || !contrasena) {
    throw new ErrorApi("VALIDACION", "Faltan el mail o la contraseña.", [
      { campo: "mail", mensaje: "Es obligatorio." },
      { campo: "contrasena", mensaje: "Es obligatoria." },
    ]);
  }

  const token = await iniciarSesion(mail, contrasena);
  res.cookie(NOMBRE_COOKIE, token, { ...OPCIONES_COOKIE, maxAge: DURACION_SESION_MS });
  res.status(200).json({ mail: mail.trim().toLowerCase() }); // el token viaja solo en la cookie
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(NOMBRE_COOKIE, OPCIONES_COOKIE);
  res.status(204).end();
}

// Llega acá solo si requerirSesion dejó pasar el pedido.
export function obtenerSesion(_req: Request, res: Response) {
  res.status(200).json({ mail: res.locals.usuario.mail });
}
