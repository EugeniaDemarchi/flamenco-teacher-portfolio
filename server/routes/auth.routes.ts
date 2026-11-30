import { Router } from "express";
import { login, logout, obtenerSesion } from "../controllers/auth.controller";
import { requerirSesion } from "../middlewares/requerir-sesion";

const authRouter = Router();

authRouter.post("/auth/login", login);
authRouter.post("/auth/logout", logout);
authRouter.get("/auth/sesion", requerirSesion, obtenerSesion);

export { authRouter };
