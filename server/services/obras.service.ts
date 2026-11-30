import { ErrorApi } from "../errors/error-api";
import { ObraModel } from "../models/obra.model";

export async function listarObras() {
  return ObraModel.find()
    .collation({ locale: "es" }) // orden en español: Á con la A, Ñ después de la N
    .sort({ titulo: 1 }) // 1 = ascendente (A → Z)
    .lean(); // objetos simples en vez de documentos de Mongoose: más livianos
}

export async function buscarObraPorSlug(slug: string) {
  const obra = await ObraModel.findOne({ slug }).lean();
  if (!obra) {
    throw new ErrorApi("NO_ENCONTRADO", "La obra no existe.");
  }
  return obra;
}
