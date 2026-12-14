# 📱 Mobile — App móvil de FinanceFlow

Aplicación **React Native** con **Expo (SDK 54)**. Reúne las pantallas principales del sistema: registro e inicio de sesión, panel, nuevo movimiento, reportes, planificador y recordatorios.

## Ejecutar

```bash
cd mobile
npm install
npm start                # abre Expo; escanea el QR con Expo Go
npm run android          # o: npm run ios · npm run web
```

## Pruebas

```bash
npm test                 # Jest
```

## Importante: dirección del servidor

La app **no usa variables de entorno**: la dirección de la API está escrita en `src/config/env.js` y hoy apunta al backend publicado. Para probar contra tu computadora, cambia ahí `API_URL`.

## SDK compartido

Las llamadas a la API pasan por [`../sdk`](../sdk/README.md) (`@financeflow/sdk`, dependencia local `file:../sdk`). Como vive fuera de esta carpeta, `metro.config.js` se lo indica a Metro. Para compilar con EAS, la carpeta `sdk/` debe estar en el repositorio (lo está) y se versiona `package-lock.json`, que EAS exige.

Comprobar que todo empaqueta sin compilar en la nube:

```bash
npx expo export --platform android --output-dir dist
```

## Estructura

| Carpeta | Contenido |
|---|---|
| `App.js` | Punto de entrada y navegación |
| `src/screens/` | Una pantalla por función |
| `src/services/` | Llamadas a la API (`api.js`) |
| `src/config/` · `src/components/` · `src/utils/` | Configuración, piezas reutilizables y utilidades |

Las compilaciones se configuran en `app.json` y `eas.json` (Expo EAS).

## Más detalle

- Arquitectura general: [`documentacion/02-arquitectura/`](../documentacion/02-arquitectura/arquitectura_tecnologias.md)
- Manual de usuario: [`documentacion/03-despliegue-y-operacion/`](../documentacion/03-despliegue-y-operacion/manual_de_usuario.md)
