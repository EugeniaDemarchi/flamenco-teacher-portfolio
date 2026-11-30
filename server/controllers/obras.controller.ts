import type { Request, Response } from "express";
import { buscarObraPorSlug, listarObras } from "../services/obras.service";

export async function obtenerObras(_req: Request, res: Response) {
  const obras = await listarObras();
  res.status(200).json(obras);
}

export async function obtenerObra(
  req: Request<{ slug: string }>,
  res: Response,
) {
  const obra = await buscarObraPorSlug(req.params.slug);
  res.status(200).json(obra);
}
