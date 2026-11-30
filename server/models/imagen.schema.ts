import { Schema } from "mongoose";

export const ENCUADRES = ["auto", "arriba", "centro", "abajo"];

export const imagenSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    ancho: { type: Number, required: true, min: 1 },
    alto: { type: Number, required: true, min: 1 },
    alt: { type: String, trim: true },
    encuadre: { type: String, enum: ENCUADRES, default: "auto" },
  },
  { _id: false }, // una imagen es parte de la obra, no necesita ID propio
);
