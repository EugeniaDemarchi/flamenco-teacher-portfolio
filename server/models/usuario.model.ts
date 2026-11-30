import { InferSchemaType, Model, Schema, model, models } from "mongoose";

// Especificación 11.1. Hay un solo usuario (Natalia), creado con `npm run crear-admin`.
const usuarioSchema = new Schema(
  {
    mail: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // null hasta que Natalia elige su contraseña con la recuperación (11.2: alta sin contraseña)
    hashContrasena: { type: String, default: null },
    // Sube cada vez que cambia la contraseña: invalida los JWT emitidos antes
    versionSesion: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export type Usuario = InferSchemaType<typeof usuarioSchema>;

export const UsuarioModel: Model<Usuario> = models.Usuario ?? model("Usuario", usuarioSchema);
