// Crea el único usuario del panel, sin contraseña (especificación 11).
// Natalia elige la suya la primera vez, con "Olvidé mi contraseña".
// Uso: npm run crear-admin  (lee MONGODB_URI del archivo .env)
import { createInterface } from "node:readline/promises";
import { conectarBaseDeDatos, desconectarBaseDeDatos } from "../config/base-de-datos";
import { ErrorApi } from "../errors/error-api";
import { crearAdmin } from "../services/auth.service";

async function principal() {
  const consola = createInterface({ input: process.stdin, output: process.stdout });
  const mail = (await consola.question("Mail de la administradora: ")).trim();
  consola.close();

  if (!mail.includes("@")) {
    console.error("El mail no es válido.");
    process.exitCode = 1;
    return;
  }

  await conectarBaseDeDatos();
  try {
    const usuario = await crearAdmin(mail);
    console.log(`Usuario creado: ${usuario.mail}. Para elegir la contraseña, usar "Olvidé mi contraseña" en /admin.`);
  } catch (error) {
    console.error(error instanceof ErrorApi ? error.message : error);
    process.exitCode = 1;
  } finally {
    await desconectarBaseDeDatos();
  }
}

void principal();
