import type { RequestHandler } from "express";
import { verificarSesion } from "../services/auth.service";

// Protege una ruta: sin una sesión válida responde 401 (especificación 11.3).
// Si la sesión es válida, deja el usuario en res.locals.usuario para el controlador.
export const requerirSesion: RequestHandler = async (req, res, next) => {
  res.locals.usuario = await verificarSesion(req.cookies?.sesion);
  next();
};
