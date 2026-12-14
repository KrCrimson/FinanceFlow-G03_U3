/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/services/api.js
 * Capa / módulo ...: Prototipo móvil · Fuera del alcance de esta versión (SRS III.4)
 * Función .........: Capa fina sobre el SDK compartido (@financeflow/sdk); conserva los nombres que usan las pantallas.
 * Depende de ......: mobile/src/config/env.js
 * Lo usan .........: mobile/App.js
 *                    mobile/src/components/CajaChicaMobileModal.js
 *                    mobile/src/components/PaywallModal.js
 *                    mobile/src/screens/DashboardScreen.js
 *                    mobile/src/screens/ForgotPasswordScreen.js
 *                    mobile/src/screens/LoginScreen.js
 *                    mobile/src/screens/NewMovementScreen.js
 *                    mobile/src/screens/PlannerScreen.js
 *                    mobile/src/screens/ProfileScreen.js
 *                    mobile/src/screens/RegisterScreen.js
 *                    mobile/src/screens/RemindersScreen.js
 *                    mobile/src/screens/ReportsScreen.js
 * Nota ............: No implementa un requerimiento funcional del SRS: es soporte técnico, utilitario o prototipo.
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import { createClient } from "@financeflow/sdk";
import { API_URL } from "../config/env";

// Si la sesión caduca (401 con una sesión abierta), la app vuelve al inicio de sesión.
let onUnauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorizedHandler = fn;
};

// Render (plan gratuito) puede tardar en "despertar": 30 s de margen.
const api = createClient({
  baseURL: API_URL,
  timeout: 30000,
  onUnauthorized: () => {
    if (api.getToken() && onUnauthorizedHandler) onUnauthorizedHandler();
  },
});

export const setAuthToken = (token) => api.setToken(token);
export const getAuthToken = () => api.getToken();

// Autenticación
export const loginUser = (email, password) => api.auth.login(email, password);

export const registerUser = (nombre, email, password, aceptaPolitica = false) =>
  api.auth.register({ nombre, email, password, aceptaPolitica });

export const forgotPassword = (email) => api.auth.forgotPassword(email);

// Con la verificación en dos pasos activa, el login responde { mfaRequerido, mfaToken } y falta el paso 2.
export const loginMfa = (mfaToken, codigo) => api.auth.loginMfa({ mfaToken, codigo });
export const fetchMe = () => api.auth.me();
export const updateProfile = (datos) => api.auth.updateProfile(datos);
export const mfaConfigurar = () => api.auth.mfa.configurar();
export const mfaActivar = (codigo) => api.auth.mfa.activar(codigo);
export const mfaDesactivar = (password, codigo) => api.auth.mfa.desactivar({ password, codigo });

// Movimientos
export const fetchMovimientos = () => api.movimientos.list();
export const createMovimiento = (data) => api.movimientos.create(data);
export const toggleMovimientoEstado = (id) => api.movimientos.toggleEstado(id);
export const updateMovimiento = (id, data) => api.movimientos.update(id, data);

// OCR (Ley 29733: el servidor exige aceptar el envío de la imagen a Google antes del primer uso)
export const analyzeReceiptWithOCR = (imageBase64, mimeType = "image/jpeg") =>
  api.movimientos.ocr(imageBase64, mimeType);
export const acceptOcrConsent = () => api.movimientos.acceptOcrConsent();

// Arqueos / Cierres
export const fetchCierresPendientes = async (localDate) => {
  try {
    return await api.cierres.pendientes(localDate);
  } catch (err) {
    return null;
  }
};
export const crearCierre = (data) => api.cierres.create(data);
export const fetchCierres = () => api.cierres.list();
export const reabrirCierre = (data) => api.cierres.reabrir(data);
export const fetchEstadoPlan = () => api.pagos.estadoPlan();
export const fetchResumenPeriodo = (tipo, periodo) => api.cierres.resumen(tipo, periodo);

// Pagos y suscripción Pro
export const solicitarPlanPro = (email, metodo, nroOperacion, monto) =>
  api.pagos.solicitarPro({ email, metodo, nroOperacion, monto });

export const checkoutDirectoPro = (email, metodo, pais, monto, moneda) =>
  api.pagos.checkoutDirecto({ email, metodo, pais, monto, moneda });

export const toggleDevPlan = (email) => api.pagos.toggleDevPlan(email);

// Recordatorios / Préstamos
export const fetchRecordatorios = () => api.recordatorios.list();
export const createRecordatorio = (data) => api.recordatorios.create(data);
export const updateRecordatorio = (id, data) => api.recordatorios.update(id, data);
export const deleteRecordatorio = (id) => api.recordatorios.remove(id);
