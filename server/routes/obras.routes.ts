import { Router } from "express";
import { obtenerObra, obtenerObras } from "../controllers/obras.controller";

const obrasRouter = Router();

obrasRouter.get("/obras", obtenerObras);
obrasRouter.get("/obras/:slug", obtenerObra);

export { obrasRouter };
