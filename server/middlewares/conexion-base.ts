import type { RequestHandler } from "express";
import mongoose from "mongoose";
import { conectarBaseDeDatos } from "../config/base-de-datos";

// Conecta a la base solo si todavía no hay conexión (1 = conectada).
export const asegurarConexion: RequestHandler = async (_req, _res, next) => {
  if (mongoose.connection.readyState !== 1) {
    await conectarBaseDeDatos();
  }
  next();
};
