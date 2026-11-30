import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ObraModel } from "../models/obra.model";
import {
  detenerBaseEnMemoria,
  iniciarBaseEnMemoria,
  vaciarBaseEnMemoria,
} from "./helpers/base-en-memoria";
import { datosDeObra } from "./helpers/obras-de-prueba";

describe("modelo Obra", () => {
  beforeAll(iniciarBaseEnMemoria, 120_000);
  afterEach(vaciarBaseEnMemoria);
  afterAll(detenerBaseEnMemoria);

  it("guarda una obra válida y la imagen toma el encuadre automático", async () => {
    const obra = await ObraModel.create(datosDeObra());
    expect(obra.imagenPortada.encuadre).toBe("auto");
    expect(obra.galeria).toEqual([]);
  });

  it("rechaza una obra sin título", async () => {
    await expect(
      ObraModel.create(datosDeObra({ titulo: undefined })),
    ).rejects.toThrow("titulo");
  });

  it("rechaza una galería de más de 12 imágenes", async () => {
    const imagen = datosDeObra().imagenPortada;
    const galeria = Array.from({ length: 13 }, () => imagen);
    await expect(ObraModel.create(datosDeObra({ galeria }))).rejects.toThrow(
      "12",
    );
  });
});
