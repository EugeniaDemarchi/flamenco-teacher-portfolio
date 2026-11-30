export function datosDeObra(cambios: Record<string, unknown> = {}) {
  return {
    titulo: "Apariciones",
    slug: "apariciones",
    rol: "Directora e intérprete",
    descripcionCorta: "Obra de flamenco contemporáneo.",
    imagenPortada: {
      url: "https://res.cloudinary.com/demo/image/upload/apariciones.jpg",
      publicId: "obras/apariciones",
      ancho: 1600,
      alto: 1000,
    },
    ...cambios,
  };
}
