# 📦 SDK — Cliente único de la API

Una sola copia del código que habla con el backend, para usar **igual en la web y en el móvil**. Sin dependencias: usa `fetch`, que existe en navegadores, React Native y Node 18+.

Solo cubre los endpoints que el backend **realmente expone** (`backend/routes/`).

## Uso

```js
const { createClient } = require("@financeflow/sdk");

const api = createClient({
  baseURL: "https://tu-backend/api",
  onUnauthorized: () => { /* cerrar sesión */ },
});

await api.auth.login(email, password);        // guarda el token solo
const movs = await api.movimientos.list();
```

Los errores traen `error.status` (0 si no hubo conexión) y `error.data` (cuerpo del servidor, p. ej. `requiereConsentimientoOcr`).

## Módulos

| Módulo | Funciones |
|---|---|
| `auth` | `login` · `loginMfa` · `register` · `logout` · `me` · `updateProfile` · `deleteAccount` · `forgotPassword` · `verifyResetToken` · `resetPassword` · `mfa.configurar/activar/desactivar` |
| `movimientos` | `list` · `create` · `createHistorico` · `update` · `toggleEstado` · `ocr` · `acceptOcrConsent` |
| `cierres` | `list` · `pendientes` · `resumen` · `create` · `reabrir` |
| `recordatorios` | `list` · `create` · `update` · `remove` |
| `pagos` | `estadoPlan` · `solicitarPro` · `checkoutDirecto` · `crearCargoCulqi` |

## Pruebas

```bash
cd sdk
npm install
npm test
```

## Estado

Versión 2.0: reescritura ligera.

- **Móvil**: ya lo usa (`mobile/src/services/api.js` es una capa fina sobre este paquete). Se instala como `"@financeflow/sdk": "file:../sdk"` y `mobile/metro.config.js` le indica a Metro dónde está, porque queda fuera de la carpeta del proyecto.
- **Web**: **todavía no**. `frontend/` sigue con sus servicios y adaptadores propios (`frontend/src/services`, `frontend/src/sdk`); migrarla es trabajo aparte porque toca 13 páginas y sus pruebas.
