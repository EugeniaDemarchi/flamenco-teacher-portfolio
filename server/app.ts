import cookieParser from "cookie-parser";
import express from "express";
import { asegurarConexion } from "./middlewares/conexion-base";
import { manejarErrores, rutaNoEncontrada } from "./middlewares/manejador-errores";
import { authRouter } from "./routes/auth.routes";
import { healthRouter } from "./routes/health.routes";
import { obrasRouter } from "./routes/obras.routes";

export const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api", healthRouter);

// Las rutas que usan la base se conectan antes de responder
app.use(["/api/obras", "/api/auth"], asegurarConexion);
app.use("/api", obrasRouter);
app.use("/api", authRouter);

app.use(rutaNoEncontrada);
app.use(manejarErrores);
