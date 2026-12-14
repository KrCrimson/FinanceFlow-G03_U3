/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: sdk/src/client.js
 * Capa / módulo ...: SDK · Cliente único de la API (web y móvil)
 * Función .........: Cliente HTTP ligero (fetch, sin dependencias) con los endpoints reales del backend.
 * Calidad (RNF) ...: RNF-15
 * Pruebas .........: sdk/tests/sdk.test.js
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */

const enc = encodeURIComponent;

/**
 * Crea el cliente de la API de FinanceFlow.
 *
 * @param {object} cfg
 * @param {string} cfg.baseURL  Ej.: "https://api.ejemplo.com/api"
 * @param {string} [cfg.token]  JWT inicial
 * @param {number} [cfg.timeout=15000] ms antes de abortar una petición
 * @param {Function} [cfg.onUnauthorized]  Se llama ante un 401 (p. ej. para cerrar sesión)
 * @param {Function} [cfg.fetch]  fetch alterno (pruebas); por defecto el global
 */
function createClient({ baseURL, token = null, timeout = 15000, onUnauthorized, fetch: fetchImpl } = {}) {
  if (!baseURL) throw new Error("createClient: baseURL es obligatorio");
  const base = baseURL.replace(/\/+$/, "");
  let jwt = token;

  async function request(path, { method = "GET", body } = {}) {
    const doFetch = fetchImpl || globalThis.fetch;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    const headers = { "Content-Type": "application/json" };
    if (jwt) headers.Authorization = `Bearer ${jwt}`;

    let res;
    try {
      res = await doFetch(`${base}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (e) {
      const err = new Error(
        e && e.name === "AbortError" ? "La solicitud tardó demasiado" : "Error de conexión con el servidor",
      );
      err.status = 0;
      err.data = null;
      throw err;
    } finally {
      clearTimeout(timer);
    }

    let data = null;
    try {
      data = await res.json();
    } catch (_) {
      /* respuesta sin cuerpo JSON */
    }

    if (!res.ok) {
      if (res.status === 401 && onUnauthorized) onUnauthorized();
      const err = new Error((data && (data.error || data.message)) || "Algo salió mal");
      err.status = res.status;
      err.data = data; // conserva banderas del servidor (p. ej. requiereConsentimientoOcr)
      throw err;
    }
    return data;
  }

  const get = (p) => request(p);
  const send = (method) => (p, body) => request(p, { method, body });
  const post = send("POST");
  const put = send("PUT");
  const patch = send("PATCH");
  const del = send("DELETE");

  return {
    setToken: (t) => {
      jwt = t || null;
    },
    getToken: () => jwt,

    auth: {
      async login(email, password) {
        const data = await post("/usuarios/login", { email, password });
        if (data && data.token) jwt = data.token;
        return data;
      },
      async loginMfa(payload) {
        const data = await post("/usuarios/login/mfa", payload);
        if (data && data.token) jwt = data.token;
        return data;
      },
      register: ({ nombre, email, password, aceptaPolitica = false }) =>
        post("/usuarios/register", { nombre, email, password, aceptaPolitica }),
      logout() {
        jwt = null;
      },
      me: () => get("/usuarios/me"),
      updateProfile: (datos) => put("/usuarios/me", datos),
      deleteAccount: () => del("/usuarios/me"),
      forgotPassword: (email) => post("/usuarios/forgot-password", { email }),
      verifyResetToken: (resetToken) => post("/usuarios/verify-reset-token", { token: resetToken }),
      resetPassword: (payload) => post("/usuarios/reset-password", payload),
      mfa: {
        configurar: () => post("/usuarios/mfa/configurar"),
        activar: (codigo) => post("/usuarios/mfa/activar", { codigo }),
        desactivar: (payload) => post("/usuarios/mfa/desactivar", payload),
      },
    },

    movimientos: {
      list: () => get("/movimientos"),
      create: (m) => post("/movimientos", m),
      createHistorico: (m) => post("/movimientos/historico", m),
      update: (id, m) => put(`/movimientos/${enc(id)}`, m),
      toggleEstado: (id) => patch(`/movimientos/${enc(id)}/inhabilitar`),
      ocr: (imageBase64, mimeType = "image/jpeg") => post("/movimientos/ocr", { imageBase64, mimeType }),
      // Ley 29733: aceptar el envío de la imagen a Google antes del primer OCR
      acceptOcrConsent: () => post("/movimientos/ocr/consentimiento"),
    },

    cierres: {
      list: () => get("/cierres"),
      pendientes: (localDate) => get(`/cierres/pendientes${localDate ? `?localDate=${enc(localDate)}` : ""}`),
      resumen: (tipo, periodo) => get(`/cierres/resumen?tipo=${enc(tipo)}&periodo=${enc(periodo)}`),
      create: (cierre) => post("/cierres", cierre),
      reabrir: (payload) => post("/cierres/reabrir", payload),
    },

    recordatorios: {
      list: () => get("/recordatorios"),
      create: (r) => post("/recordatorios", r),
      update: (id, r) => put(`/recordatorios/${enc(id)}`, r),
      remove: (id) => del(`/recordatorios/${enc(id)}`),
    },

    pagos: {
      estadoPlan: () => get("/pagos/estado-plan"),
      solicitarPro: (payload) => post("/pagos/solicitar-pro", payload),
      checkoutDirecto: (payload) => post("/pagos/checkout-directo", payload),
      crearCargoCulqi: (payload) => post("/pagos/crear-cargo-culqi", payload),
      toggleDevPlan: (email) => post("/pagos/toggle-dev-plan", { email }), // solo fuera de producción
    },
  };
}

module.exports = { createClient };
