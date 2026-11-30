import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app";
import { ObraModel } from "../models/obra.model";
import {
  detenerBaseEnMemoria,
  iniciarBaseEnMemoria,
  vaciarBaseEnMemoria,
} from "./helpers/base-en-memoria";
import { datosDeObra } from "./helpers/obras-de-prueba";

// Hooks fuera de los describe: valen para todo el archivo
beforeAll(iniciarBaseEnMemoria, 120_000);
afterEach(vaciarBaseEnMemoria);
afterAll(detenerBaseEnMemoria);

describe("GET /api/obras", () => {
  it("devuelve 200 con las obras en orden alfabético en español", async () => {
    await ObraModel.create([
      datosDeObra({ titulo: "Zapateo", slug: "zapateo" }),
      datosDeObra({ titulo: "Ñaña", slug: "nana" }),
      datosDeObra({ titulo: "Árbol de luz", slug: "arbol-de-luz" }),
      datosDeObra({ titulo: "Nube", slug: "nube" }),
    ]);

    const respuesta = await request(app).get("/api/obras");

    expect(respuesta.status).toBe(200);
    const titulos = respuesta.body.map(
      (obra: { titulo: string }) => obra.titulo,
    );
    expect(titulos).toEqual(["Árbol de luz", "Nube", "Ñaña", "Zapateo"]);
  });

  it("devuelve 200 con una lista vacía si no hay obras", async () => {
    const respuesta = await request(app).get("/api/obras");

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });
});

describe("GET /api/obras/:slug", () => {
  it("devuelve 200 con la obra si el slug existe", async () => {
    await ObraModel.create(datosDeObra());

    const respuesta = await request(app).get("/api/obras/apariciones");

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.titulo).toBe("Apariciones");
    expect(respuesta.body.slug).toBe("apariciones");
  });

  it("devuelve 404 si el slug no existe", async () => {
    const respuesta = await request(app).get("/api/obras/no-existe");

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.error.codigo).toBe("NO_ENCONTRADO");
  });
});
