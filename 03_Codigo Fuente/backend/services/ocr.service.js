/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: backend/services/ocr.service.js
 * Capa / módulo ...: Backend · Servicios (lógica)
 * Función .........: Envía la imagen del comprobante al servicio de lectura y devuelve tipo, nombre, monto, categoría y fecha; reintenta si Gemini está saturado y corta la espera a los 30 segundos.
 * Requerimientos ..: RF-15  (módulos: Comprobantes)
 * Calidad (RNF) ...: RNF-06
 * Casos de uso ....: CU-07 Cargar comprobante por imagen
 * Reglas de negocio : RN-15
 * Lo usan .........: backend/controllers/movimientos.controller.js
 *                    scratch/test_ocr.js
 * Pruebas .........: backend/__tests__/ocr.service.test.js
 *                    backend/__tests__/rutas.movimientos-cierres.test.js
 * Documento .......: SRS FinanceFlow v4.0 (G03-FinanceFlow-FD03), Anexo A – Trazabilidad
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
// Orden de intento: el modelo principal (dos veces) y uno ligero como alterno.
// (gemini-flash-latest apunta a un modelo "pensante" que tarda y se satura; el lite responde en ~2 s)
// Se puede elegir con la variable GEMINI_MODEL (ej: gemini-3.1-flash-lite); si falla, usa el alterno.
const MODELOS = [process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'];

const ocrService = {
  analizarComprobante: async (base64Image, mimeType = 'image/jpeg') => {
    if (!apiKey) {
      throw new Error('API Key de Gemini no configurada en el servidor');
    }

    // Configurar timeout máximo de 20 segundos para evitar congelar el cliente
    const TIMEOUT_MS = 30000;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      // Limpiar prefijo data:image/...;base64, si viene incluido
      const cleanBase64 = base64Image.includes(',') 
        ? base64Image.split(',')[1] 
        : base64Image;

      const cleanMimeType = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';

      const prompt = `Analiza detenidamente esta imagen de un comprobante de pago, boleta, factura o voucher digital (ej: Yape, Plin, BCP, BBVA, Interbank, Yape QR).
Extrae exactamente los siguientes campos financieros y responde ÚNICAMENTE en formato JSON plano válido sin marcas de markdown:

{
  "monto": number,
  "nombre": string,
  "categoria": string,
  "fecha": string,
  "tipo": string
}

Reglas:
- "monto": solo el número, sin símbolo de moneda.
- "nombre": a quién se pagó o de quién se recibió, o el comercio, o el motivo si lo hay.
- "fecha": formato AAAA-MM-DD (ej: 2026-11-11).
- "tipo": exactamente "egreso" si el usuario pagó o envió dinero (ej: "¡Yapeaste!", "Pago realizado"), o exactamente "ingreso" si recibió dinero (ej: "Te yapearon", "Recibiste").
- "categoria": para egreso una de: Comida, Transporte, Vivienda, Entretenimiento, Salud, Otros; para ingreso una de: Sueldo, Freelance, Ventas, Otros.`;

      let jsonText = '';

      const fetchWithTimeout = async (modelName) => {
        try {
          if (genAI) {
            const model = genAI.getGenerativeModel({ model: modelName });
            const imagePart = {
              inlineData: {
                data: cleanBase64,
                mimeType: cleanMimeType
              }
            };
            const result = await model.generateContent([prompt, imagePart]);
            return result.response.text().trim();
          }
        } catch (sdkError) {
          console.warn('SDK Gemini falló, intentando petición HTTP directa con timeout...', sdkError.message);
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
        const res = await fetch(url, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'X-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: cleanMimeType,
                      data: cleanBase64
                    }
                  }
                ]
              }
            ]
          })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error?.message || 'Error de respuesta en la API de Gemini');
        }
        const resJson = await res.json();
        return resJson.candidates?.[0]?.content?.parts?.[0]?.text || '';
      };

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('TIMEOUT_OCR: Tiempo de espera agotado (30s) al procesar la imagen con la IA')), TIMEOUT_MS);
      });

      // Gemini a veces responde 503/429 por alta demanda: se reintenta y luego se prueba un modelo alterno.
      const esTransitorio = (e) => /high demand|overloaded|unavailable|\b503\b|\b429\b|rate limit/i.test(e.message || '');
      const conReintentos = async () => {
        let ultimo;
        for (const modelo of MODELOS) {
          try {
            return await fetchWithTimeout(modelo);
          } catch (e) {
            ultimo = e;
            if (!esTransitorio(e)) throw e;
            console.warn(`Gemini saturado con ${modelo}, reintentando...`);
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
        throw ultimo;
      };

      jsonText = await Promise.race([conReintentos(), timeoutPromise]);

      // Limpiar cualquier envoltura markdown ```json ... ```
      const jsonString = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(jsonString);

      return {
        monto: Number(parsedData.monto) || 0,
        nombre: parsedData.nombre || 'Movimiento extraído con IA',
        categoria: parsedData.categoria || 'Otros',
        // El formulario solo acepta AAAA-MM-DD y ingreso|egreso: lo demás se corrige aquí
        fecha: /^\d{4}-\d{2}-\d{2}/.test(parsedData.fecha || '') ? parsedData.fecha.slice(0, 10) : new Date().toISOString().slice(0, 10),
        tipo: String(parsedData.tipo || '').toLowerCase() === 'ingreso' ? 'ingreso' : 'egreso'
      };
    } catch (error) {
      console.error('Error procesando imagen con Gemini Vision:', error);
      throw new Error('No se pudo analizar la imagen con Gemini Vision: ' + error.message);
    } finally {
      clearTimeout(timeoutId);
    }
  }
};

module.exports = ocrService;
