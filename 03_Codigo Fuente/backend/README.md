# ⚙️ Backend — API REST de FinanceFlow

API en **Node.js + Express 5** con **MongoDB (Mongoose 9)**. Maneja usuarios, movimientos, cierres de caja, pagos (Culqi), OCR de comprobantes (Gemini) y verificación en dos pasos (TOTP).

## Ejecutar

```bash
cd backend
cp .env.example .env     # completa las variables (ver abajo)
npm install
npm start                # http://localhost:5000  ·  salud: GET /api/health
```

Sin base en la nube (datos temporales en memoria): `node scripts/dev-memoria.js`

## Pruebas

| Comando | Qué corre |
|---|---|
| `npm test` | Unitarias y de API (Jest, con mocks) |
| `npm run test:ci` | Lo anterior con cobertura |
| `npm run test:integration` | Integración y aceptación con MongoDB real **en memoria** |

## Variables de entorno (`.env.example`)

`MONGODB_URI` · `JWT_SECRET` · `PORT` · `NODE_ENV` · `CORS_ORIGIN` · `RESEND_API_KEY` · `BREVO_API_KEY` · `GEMINI_API_KEY` · `CULQI_SECRET_KEY`

## Estructura

| Carpeta | Contenido |
|---|---|
| `routes/` · `controllers/` · `services/` | Rutas → controladores → reglas de negocio |
| `schemas/` | Validación de datos con Zod |
| `middlewares/` | Sesión (JWT), límites de intentos, errores, validación |
| `database/` | Modelos de Mongoose y conexión |
| `__tests__/` · `integration/` | Pruebas unitarias · de integración y aceptación |
| `scripts/` | Utilidades manuales (`aprobar-pago.js`, `change-password.js`, `dev-memoria.js`) |

## Más detalle

- Arquitectura y estructura: [`documentacion/02-arquitectura/`](../documentacion/02-arquitectura/backend_estructura.md)
- Despliegue: [`documentacion/03-despliegue-y-operacion/`](../documentacion/03-despliegue-y-operacion/DEPLOY_BACKEND.md)
- Seguridad y privacidad: [`documentacion/04-seguridad-y-legal/`](../documentacion/04-seguridad-y-legal/AUDITORIA_SEGURIDAD.md)
- Pruebas: [`documentacion/05-pruebas/`](../documentacion/05-pruebas/tests_README.md)
