/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/__tests__/api.test.js
 * Capa / módulo ...: Pruebas automáticas
 * Función .........: Pruebas automáticas de api: verifican que el comportamiento descrito en el SRS se cumple.
 * Depende de ......: mobile/src/config/env.js
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import { API_URL } from '../src/config/env';

describe('Mobile Config & API Environment', () => {
  it('debería tener la URL del backend de Render configurada en producción', () => {
    expect(API_URL).toBe('https://financeflow-backend-4fbw.onrender.com/api');
  });
});

describe('Consentimiento OCR (Ley 29733) vía SDK', () => {
  const { analyzeReceiptWithOCR, acceptOcrConsent, setAuthToken } = require('../src/services/api');
  const respuesta = (status, body) => ({ ok: status < 400, status, json: async () => body });

  afterEach(() => { delete global.fetch; setAuthToken(null); });

  it('conserva status y datos del servidor en el error (requiereConsentimientoOcr)', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      respuesta(403, { error: 'Debes aceptar', requiereConsentimientoOcr: true }),
    );
    await expect(analyzeReceiptWithOCR('b64')).rejects.toMatchObject({
      message: 'Debes aceptar',
      status: 403,
      data: { requiereConsentimientoOcr: true },
    });
  });

  it('acceptOcrConsent hace POST a /movimientos/ocr/consentimiento con el token', async () => {
    global.fetch = jest.fn().mockResolvedValue(respuesta(200, { success: true }));
    setAuthToken('tok');
    await acceptOcrConsent();
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe(`${API_URL}/movimientos/ocr/consentimiento`);
    expect(opts.method).toBe('POST');
    expect(opts.headers.Authorization).toBe('Bearer tok');
  });
});
