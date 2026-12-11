// Base de datos para desarrollar en local, sin cuenta de Atlas y sin datos reales.
// Levanta un MongoDB en memoria en el puerto 27017, carga un usuario y dos obras de
// ejemplo, y queda corriendo hasta que se corta con Ctrl+C. Al cortarlo, se borra todo.
// Uso: npm run dev:db  (en una terminal aparte, antes de netlify dev)
import { MongoMemoryServer } from "mongodb-memory-server";
import { conectarBaseDeDatos, desconectarBaseDeDatos } from "../config/base-de-datos";
import { ObraModel } from "../models/obra.model";
import { UsuarioModel } from "../models/usuario.model";
import { hashearContrasena } from "../services/auth.service";

const PUERTO = 27018; // 27018 y no 27017, para no chocar con un MongoDB instalado en la compu
const NOMBRE_BASE = "natalia-dev";
const MAIL = "natalia@ejemplo.com";
const CONTRASENA = "bailo bulerias los martes";

function imagenDeEjemplo(nombre: string) {
  return {
    url: `https://res.cloudinary.com/demo/image/upload/${nombre}.jpg`,
    publicId: `obras/${nombre}`,
    ancho: 1600,
    alto: 1000,
  };
}

async function principal() {
  const servidor = await MongoMemoryServer.create({ instance: { port: PUERTO } });
  const uri = servidor.getUri(NOMBRE_BASE);

  // Si el puerto está ocupado (por ejemplo, por un MongoDB instalado en la compu),
  // mongodb-memory-server elige otro sin avisar, y la API terminaría usando la otra base.
  if (new URL(uri).port !== String(PUERTO)) {
    console.error(`
El puerto ${PUERTO} está ocupado: probablemente hay un MongoDB instalado y corriendo en esta compu.
La API se conectaría a esa base y no a la de desarrollo. Detené ese MongoDB y volvé a correr npm run dev:db.
(En Windows: Servicios → "MongoDB Server" → Detener.)`);
    await servidor.stop();
    process.exit(1);
  }

  await conectarBaseDeDatos(uri);

  await UsuarioModel.create({ mail: MAIL, hashContrasena: await hashearContrasena(CONTRASENA) });
  await ObraModel.create([
    {
      titulo: "Apariciones",
      slug: "apariciones",
      rol: "Directora e intérprete",
      descripcionCorta: "Obra de ejemplo para desarrollo.",
      imagenPortada: imagenDeEjemplo("apariciones"),
    },
    {
      titulo: "Abre flamenco",
      slug: "abre-flamenco",
      rol: "Intérprete",
      descripcionCorta: "Otra obra de ejemplo para desarrollo.",
      imagenPortada: imagenDeEjemplo("abre-flamenco"),
    },
  ]);

  console.log(`
Base de desarrollo lista en ${uri}
  Usuario:    ${MAIL}
  Contraseña: ${CONTRASENA}
  Datos de ejemplo: 2 obras
Dejá esta terminal abierta. Ctrl+C para cortarla (se borra todo).`);

  process.on("SIGINT", async () => {
    await desconectarBaseDeDatos();
    await servidor.stop();
    process.exit(0);
  });
}

void principal();
