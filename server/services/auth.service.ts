import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { obtenerSecretoJwt } from "../config/jwt";
import { ErrorApi } from "../errors/error-api";
import { UsuarioModel } from "../models/usuario.model";

const COSTO_BCRYPT = 12; // 11.2: lento a propósito, para que la fuerza bruta sea cara
export const DURACION_SESION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días
const MENSAJE_CREDENCIALES = "Mail o contraseña incorrectos.";
const MENSAJE_SESION = "Tenés que iniciar sesión.";

interface DatosToken {
  sub: string; // ID del usuario
  v: number; // versionSesion al momento de iniciar sesión
}

export function hashearContrasena(contrasena: string) {
  return bcrypt.hash(contrasena, COSTO_BCRYPT);
}

// Si el mail no existe, igual se compara contra un hash: así la respuesta tarda lo mismo
// y nadie puede averiguar qué mail tiene cuenta midiendo el tiempo.
let hashFicticio: Promise<string> | null = null;
function obtenerHashFicticio() {
  hashFicticio ??= hashearContrasena("contrasena-ficticia-para-igualar-tiempos");
  return hashFicticio;
}

function normalizarMail(mail: string) {
  return mail.trim().toLowerCase();
}

function firmarToken(idUsuario: string, versionSesion: number) {
  const datos: DatosToken = { sub: idUsuario, v: versionSesion };
  return jwt.sign(datos, obtenerSecretoJwt(), { algorithm: "HS256", expiresIn: "7d" });
}

// Devuelve el JWT si el mail y la contraseña son correctos.
export async function iniciarSesion(mail: string, contrasena: string) {
  const usuario = await UsuarioModel.findOne({ mail: normalizarMail(mail) });
  const hash = usuario?.hashContrasena ?? (await obtenerHashFicticio());
  const coincide = await bcrypt.compare(contrasena, hash);

  // Mismo mensaje para mail inexistente, contraseña incorrecta o usuario sin contraseña (11.2)
  if (!usuario || !usuario.hashContrasena || !coincide) {
    throw new ErrorApi("NO_AUTENTICADO", MENSAJE_CREDENCIALES);
  }
  return firmarToken(usuario.id, usuario.versionSesion);
}

// Valida el JWT de la cookie y devuelve el usuario. Cualquier falla → 401.
export async function verificarSesion(token: string | undefined) {
  if (!token) {
    throw new ErrorApi("NO_AUTENTICADO", MENSAJE_SESION);
  }

  let datos: DatosToken;
  try {
    datos = jwt.verify(token, obtenerSecretoJwt(), { algorithms: ["HS256"] }) as unknown as DatosToken;
  } catch {
    // Firma inválida, token vencido o mal formado
    throw new ErrorApi("NO_AUTENTICADO", MENSAJE_SESION);
  }

  const usuario = await UsuarioModel.findById(datos.sub);
  if (!usuario || usuario.versionSesion !== datos.v) {
    // El usuario ya no existe, o cambió la contraseña después de emitir este token
    throw new ErrorApi("NO_AUTENTICADO", MENSAJE_SESION);
  }
  return usuario;
}

// Usado por `npm run crear-admin`: crea el usuario sin contraseña (11, alta sin contraseña).
export async function crearAdmin(mail: string) {
  const mailNormalizado = normalizarMail(mail);
  const existe = await UsuarioModel.exists({ mail: mailNormalizado });
  if (existe) {
    throw new ErrorApi("CONFLICTO", "Ya existe un usuario con ese mail.");
  }
  return UsuarioModel.create({ mail: mailNormalizado });
}
