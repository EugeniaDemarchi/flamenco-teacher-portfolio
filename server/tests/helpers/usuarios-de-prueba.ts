import { UsuarioModel } from "../../models/usuario.model";
import { hashearContrasena } from "../../services/auth.service";

export const SECRETO_DE_PRUEBA = "secreto-solo-para-tests-con-mas-de-32-caracteres";
export const MAIL_DE_PRUEBA = "natalia@ejemplo.com";
export const CONTRASENA_DE_PRUEBA = "bailo bulerias los martes";

// bcrypt con costo 12 tarda unos 300 ms: el hash se calcula una sola vez y se reusa.
let hash: Promise<string> | null = null;

export async function crearUsuarioDePrueba(cambios: Record<string, unknown> = {}) {
  hash ??= hashearContrasena(CONTRASENA_DE_PRUEBA);
  return UsuarioModel.create({ mail: MAIL_DE_PRUEBA, hashContrasena: await hash, ...cambios });
}

// Supertest no reenvía cookies Secure por HTTP: se toma la cookie de la respuesta
// y se manda a mano en el pedido siguiente.
export function cookieDeSesion(setCookie: string[] | undefined) {
  const cookie = setCookie?.find((c) => c.startsWith("sesion="));
  if (!cookie) {
    throw new Error("La respuesta no trae la cookie de sesión.");
  }
  return cookie.split(";")[0];
}
