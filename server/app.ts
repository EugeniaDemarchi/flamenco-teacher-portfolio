import express from "express";
import { healthRouter } from "./routes/health.routes";
import { obrasRouter } from "./routes/obras.routes"; // nuevo
import { asegurarConexion } from "./middlewares/conexion-base"; // nuevo
import {
  manejarErrores,
  rutaNoEncontrada,
} from "./middlewares/manejador-errores";

export const app = express();

app.use(express.json());
app.use("/api", healthRouter);
app.use("/api/obras", asegurarConexion); // nuevo
app.use("/api", obrasRouter); // nuevo
app.use(rutaNoEncontrada);
app.use(manejarErrores);
