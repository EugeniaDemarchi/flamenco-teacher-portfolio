import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app";
import { UsuarioModel } from "../models/usuario.model";
import { crearAdmin } from "../services/auth.service";
import { detenerBaseEnMemoria, iniciarBaseEnMemoria, vaciarBaseEnMemoria } from "./helpers/base-en-memoria";
import {
  CONTRASENA_DE_PRUEBA,
  MAIL_DE_PRUEBA,
  SECRETO_DE_PRUEBA,
  cookieDeSesion,
  crearUsuarioDePrueba,
} from "./helpers/usuarios-de-prueba";

beforeAll(async () => {
  process.env.JWT_SECRETO = SECRETO_DE_PRUEBA;
  await iniciarBaseEnMemoria();
}, 120_000);
afterEach(vaciarBaseEnMemoria);
afterAll(detenerBaseEnMemoria);

function login(mail: string, contrasena: string) {
  return request(app).post("/api/auth/login").send({ mail, contrasena });
}

describe("POST /api/auth/login", () => {
  it("con mail y contraseña correctos responde 200 y deja la cookie de sesión segura", async () => {
    await crearUsuarioDePrueba();

    const respuesta = await login(MAIL_DE_PRUEBA, CONTRASENA_DE_PRUEBA);

    expect(respuesta.status).toBe(200);
    const cookie = respuesta.get("Set-Cookie")?.find((c) => c.startsWith("sesion="));
    expect(cookie).toBeDefined();
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Path=/api");
    expect(cookie).toContain("Max-Age=604800"); // 7 días en segundos
    expect(JSON.stringify(respuesta.body)).not.toContain(cookieDeSesion(respuesta.get("Set-Cookie")).slice(7));
  });

  it("acepta el mail con mayúsculas", async () => {
    await crearUsuarioDePrueba();
    const respuesta = await login("Natalia@Ejemplo.com", CONTRASENA_DE_PRUEBA);
    expect(respuesta.status).toBe(200);
  });

  it("con la contraseña incorrecta responde 401 con el mensaje genérico", async () => {
    await crearUsuarioDePrueba();
    const respuesta = await login(MAIL_DE_PRUEBA, "otra contraseña cualquiera");
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error.mensaje).toBe("Mail o contraseña incorrectos.");
  });

  it("con un mail inexistente responde 401 con el mismo mensaje", async () => {
    const respuesta = await login("nadie@ejemplo.com", CONTRASENA_DE_PRUEBA);
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error.mensaje).toBe("Mail o contraseña incorrectos.");
  });

  it("si el usuario todavía no eligió contraseña responde 401 con el mismo mensaje", async () => {
    await crearUsuarioDePrueba({ hashContrasena: null });
    const respuesta = await login(MAIL_DE_PRUEBA, CONTRASENA_DE_PRUEBA);
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error.mensaje).toBe("Mail o contraseña incorrectos.");
  });

  it("sin mail o sin contraseña responde 400", async () => {
    const respuesta = await request(app).post("/api/auth/login").send({ mail: MAIL_DE_PRUEBA });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error.codigo).toBe("VALIDACION");
  });
});

describe("POST /api/auth/logout", () => {
  it("responde 204 y deja la cookie vencida, aunque no haya sesión", async () => {
    const respuesta = await request(app).post("/api/auth/logout");
    expect(respuesta.status).toBe(204);
    const cookie = respuesta.get("Set-Cookie")?.find((c) => c.startsWith("sesion="));
    expect(cookie).toContain("Expires=Thu, 01 Jan 1970");
  });
});

describe("GET /api/auth/sesion", () => {
  it("con una sesión válida responde 200 con el mail", async () => {
    await crearUsuarioDePrueba();
    const respuestaLogin = await login(MAIL_DE_PRUEBA, CONTRASENA_DE_PRUEBA);

    const respuesta = await request(app)
      .get("/api/auth/sesion")
      .set("Cookie", cookieDeSesion(respuestaLogin.get("Set-Cookie")));

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.mail).toBe(MAIL_DE_PRUEBA);
  });

  it("sin cookie responde 401 (también después de cerrar sesión)", async () => {
    const respuesta = await request(app).get("/api/auth/sesion");
    expect(respuesta.status).toBe(401);
  });

  it("con una firma inválida responde 401", async () => {
    const usuario = await crearUsuarioDePrueba();
    const tokenFalso = jwt.sign({ sub: usuario.id, v: 1 }, "otro-secreto-que-no-es-el-del-servidor-1234");
    const respuesta = await request(app).get("/api/auth/sesion").set("Cookie", `sesion=${tokenFalso}`);
    expect(respuesta.status).toBe(401);
  });

  it("con un token vencido responde 401", async () => {
    const usuario = await crearUsuarioDePrueba();
    const tokenVencido = jwt.sign({ sub: usuario.id, v: 1 }, SECRETO_DE_PRUEBA, { expiresIn: -10 });
    const respuesta = await request(app).get("/api/auth/sesion").set("Cookie", `sesion=${tokenVencido}`);
    expect(respuesta.status).toBe(401);
  });

  it("con una versionSesion vieja (cambió la contraseña) responde 401", async () => {
    await crearUsuarioDePrueba();
    const respuestaLogin = await login(MAIL_DE_PRUEBA, CONTRASENA_DE_PRUEBA);
    await UsuarioModel.updateOne({ mail: MAIL_DE_PRUEBA }, { $inc: { versionSesion: 1 } });

    const respuesta = await request(app)
      .get("/api/auth/sesion")
      .set("Cookie", cookieDeSesion(respuestaLogin.get("Set-Cookie")));

    expect(respuesta.status).toBe(401);
  });
});

describe("crearAdmin (npm run crear-admin)", () => {
  it("crea el usuario en minúsculas, sin contraseña y con versionSesion 1", async () => {
    const usuario = await crearAdmin("  Natalia@Ejemplo.com ");
    expect(usuario.mail).toBe(MAIL_DE_PRUEBA);
    expect(usuario.hashContrasena).toBeNull();
    expect(usuario.versionSesion).toBe(1);
  });

  it("no crea un segundo usuario con el mismo mail", async () => {
    await crearAdmin(MAIL_DE_PRUEBA);
    await expect(crearAdmin(MAIL_DE_PRUEBA)).rejects.toThrow("Ya existe");
  });
});
