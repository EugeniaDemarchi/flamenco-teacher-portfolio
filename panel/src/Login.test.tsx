// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Login } from "./Login";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function respuestaJson(status: number, cuerpo: unknown) {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function completarYEnviar() {
  const usuaria = userEvent.setup();
  await usuaria.type(screen.getByLabelText("Mail"), "natalia@ejemplo.com");
  await usuaria.type(screen.getByLabelText("Contraseña"), "bailo bulerias los martes");
  await usuaria.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("Login", () => {
  it("con datos correctos avisa a App con el mail", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuestaJson(200, { mail: "natalia@ejemplo.com" })));
    const onIngreso = vi.fn();
    render(<Login onIngreso={onIngreso} />);

    await completarYEnviar();

    expect(onIngreso).toHaveBeenCalledWith("natalia@ejemplo.com");
  });

  it("con datos incorrectos muestra el mensaje de la API y permite reintentar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        respuestaJson(401, { error: { codigo: "NO_AUTENTICADO", mensaje: "Mail o contraseña incorrectos." } })
      )
    );
    const onIngreso = vi.fn();
    render(<Login onIngreso={onIngreso} />);

    await completarYEnviar();

    const alerta = await screen.findByRole("alert");
    expect(alerta.textContent).toBe("Mail o contraseña incorrectos.");
    expect(onIngreso).not.toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "Entrar" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("sin conexión muestra un mensaje claro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    render(<Login onIngreso={vi.fn()} />);

    await completarYEnviar();

    const alerta = await screen.findByRole("alert");
    expect(alerta.textContent).toContain("No hay conexión");
  });

  it("el ojito muestra y oculta la contraseña", async () => {
    const usuaria = userEvent.setup();
    render(<Login onIngreso={vi.fn()} />);
    const campo = screen.getByLabelText("Contraseña") as HTMLInputElement;

    expect(campo.type).toBe("password");
    await usuaria.click(screen.getByRole("button", { name: "Mostrar contraseña" }));
    expect(campo.type).toBe("text");
    await usuaria.click(screen.getByRole("button", { name: "Ocultar contraseña" }));
    expect(campo.type).toBe("password");
  });

  it("tiene el enlace para recuperar la contraseña", () => {
    render(<Login onIngreso={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Olvidé mi contraseña" }).getAttribute("href")).toBe("/admin/recuperar");
  });
});
