import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import {
  conectarBaseDeDatos,
  desconectarBaseDeDatos,
} from "../../config/base-de-datos";

let servidor: MongoMemoryServer | undefined;

export async function iniciarBaseEnMemoria() {
  servidor = await MongoMemoryServer.create();
  await conectarBaseDeDatos(servidor.getUri());
}

export async function vaciarBaseEnMemoria() {
  const colecciones = Object.values(mongoose.connection.collections);
  await Promise.all(colecciones.map((coleccion) => coleccion.deleteMany({})));
}

export async function detenerBaseEnMemoria() {
  await desconectarBaseDeDatos();
  await servidor?.stop(); // si el servidor no llegó a arrancar, no hay nada que detener
}
