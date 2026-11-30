import { InferSchemaType, Schema, model, models, Model } from "mongoose";
import { imagenSchema } from "./imagen.schema";

const URL_YOUTUBE =
  /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/;
const MAXIMO_GALERIA = 12;

const obraSchema = new Schema(
  {
    titulo: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, immutable: true }, // 7.2: slug fijo
    rol: { type: String, required: true, trim: true, maxlength: 80 },
    descripcionCorta: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    descripcionLarga: { type: String, trim: true, maxlength: 5000 },
    imagenPortada: { type: imagenSchema, required: true },
    imgPpal: { type: imagenSchema },
    galeria: {
      type: [imagenSchema],
      default: [],
      validate: {
        validator: (galeria: unknown[]) => galeria.length <= MAXIMO_GALERIA,
        message: `La galería admite hasta ${MAXIMO_GALERIA} imágenes.`,
      },
    },
    video: {
      type: String,
      match: [URL_YOUTUBE, "El video debe ser una URL de YouTube."],
    },
    anio: {
      type: Number,
      min: 1990,
      validate: {
        validator: (anio: number) =>
          Number.isInteger(anio) && anio <= new Date().getFullYear() + 1,
        message:
          "El año debe ser un número entero, como máximo el año que viene.",
      },
    },
  },
  { timestamps: true }, // agrega createdAt y updatedAt
);

export type Obra = InferSchemaType<typeof obraSchema>;

// Si el modelo ya existe (por ejemplo, al recargar los tests), se reusa en vez de crearlo de nuevo.
export const ObraModel: Model<Obra> = models.Obra ?? model("Obra", obraSchema);
