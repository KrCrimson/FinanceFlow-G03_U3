const { createClient } = require("../src/client");

const resp = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const mk = (r, extra = {}) => {
  const fetch = jest.fn().mockResolvedValue(r);
  return { fetch, api: createClient({ baseURL: "http://x/api/", fetch, ...extra }) };
};
const call = (fetch, i = 0) => ({ url: fetch.mock.calls[i][0], ...fetch.mock.calls[i][1] });

describe("createClient", () => {
  it("exige baseURL", () => expect(() => createClient()).toThrow(/baseURL/));

  it("normaliza la baseURL y envía JSON", async () => {
    const { fetch, api } = mk(resp([]));
    await api.movimientos.create({ nombre: "Café", monto: 5 });
    const c = call(fetch);
    expect(c.url).toBe("http://x/api/movimientos");
    expect(c.method).toBe("POST");
    expect(JSON.parse(c.body)).toEqual({ nombre: "Café", monto: 5 });
  });

  it("login guarda el token y lo envía en las siguientes peticiones", async () => {
    const { fetch, api } = mk(resp({ token: "abc" }));
    await api.auth.login("a@b.c", "pw");
    expect(api.getToken()).toBe("abc");
    await api.movimientos.list();
    expect(call(fetch, 1).headers.Authorization).toBe("Bearer abc");
  });

  it("logout descarta el token", () => {
    const { api } = mk(resp({}), { token: "t" });
    api.auth.logout();
    expect(api.getToken()).toBeNull();
  });

  it("conserva status y data en el error (requiereConsentimientoOcr)", async () => {
    const { api } = mk(resp({ error: "Debes aceptar", requiereConsentimientoOcr: true }, 403));
    await expect(api.movimientos.ocr("b64")).rejects.toMatchObject({
      message: "Debes aceptar",
      status: 403,
      data: { requiereConsentimientoOcr: true },
    });
  });

  it("llama onUnauthorized ante un 401", async () => {
    const onUnauthorized = jest.fn();
    const { api } = mk(resp({ error: "no" }, 401), { onUnauthorized });
    await expect(api.auth.me()).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("error de red → status 0 y mensaje claro", async () => {
    const fetch = jest.fn().mockRejectedValue(new TypeError("Network request failed"));
    const api = createClient({ baseURL: "http://x", fetch });
    await expect(api.movimientos.list()).rejects.toMatchObject({
      status: 0,
      message: "Error de conexión con el servidor",
    });
  });

  it("tolera respuestas sin JSON", async () => {
    const { api } = mk({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error("vacío");
      },
    });
    await expect(api.recordatorios.remove("1")).resolves.toBeNull();
  });

  it.each([
    ["toggleEstado", (a) => a.movimientos.toggleEstado("9"), "PATCH", "/movimientos/9/inhabilitar"],
    ["acceptOcrConsent", (a) => a.movimientos.acceptOcrConsent(), "POST", "/movimientos/ocr/consentimiento"],
    ["pendientes", (a) => a.cierres.pendientes("2026-12-01"), "GET", "/cierres/pendientes?localDate=2026-12-01"],
    ["resumen", (a) => a.cierres.resumen("mensual", "2026-12"), "GET", "/cierres/resumen?tipo=mensual&periodo=2026-12"],
    ["recordatorio update", (a) => a.recordatorios.update("7", {}), "PUT", "/recordatorios/7"],
    ["estadoPlan", (a) => a.pagos.estadoPlan(), "GET", "/pagos/estado-plan"],
    ["register", (a) => a.auth.register({ nombre: "n", email: "e", password: "p" }), "POST", "/usuarios/register"],
  ])("%s", async (_n, fn, method, path) => {
    const { fetch, api } = mk(resp({}));
    await fn(api);
    const c = call(fetch);
    expect(c.method).toBe(method);
    expect(c.url).toBe(`http://x/api${path}`);
  });

  it("register envía aceptaPolitica=false por defecto", async () => {
    const { fetch, api } = mk(resp({}));
    await api.auth.register({ nombre: "n", email: "e", password: "p" });
    expect(JSON.parse(call(fetch).body).aceptaPolitica).toBe(false);
  });
});

describe("verificación en dos pasos (MFA)", () => {
  it("login con MFA activa no abre sesión: no hay token hasta completar el paso 2", async () => {
    const { fetch, api } = mk(resp({ mfaRequerido: true, mfaToken: "temporal" }));
    const r = await api.auth.login("a@b.c", "pw");
    expect(r.mfaRequerido).toBe(true);
    expect(api.getToken()).toBeNull();
    fetch.mockResolvedValueOnce(resp({ token: "sesion", usuario: { nombre: "Ana" } }));
    await api.auth.loginMfa({ mfaToken: "temporal", codigo: "123456" });
    expect(api.getToken()).toBe("sesion");
    expect(call(fetch, 1).url).toBe("http://x/api/usuarios/login/mfa");
    expect(JSON.parse(call(fetch, 1).body)).toEqual({ mfaToken: "temporal", codigo: "123456" });
  });

  it("un 401 por credenciales incorrectas también avisa a onUnauthorized (la app lo filtra si no hay sesión)", async () => {
    const onUnauthorized = jest.fn();
    const { api } = mk(resp({ message: "Usuario o contraseña incorrectos" }, 401), { onUnauthorized });
    await expect(api.auth.login("a@b.c", "mal")).rejects.toMatchObject({ status: 401, message: "Usuario o contraseña incorrectos" });
    expect(onUnauthorized).toHaveBeenCalled(); // el SDK avisa siempre; la app decide (ver mobile/src/services/api.js)
  });
});
