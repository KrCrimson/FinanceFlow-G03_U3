# Manual de instalación — FinanceFlow

Este manual explica cómo instalar y ejecutar FinanceFlow en un equipo local. Los comandos y nombres de variables salen del código de este repositorio (`package.json`, `app.js` y `.env.example`).

## 1. Requisitos

| Requisito | Detalle |
|---|---|
| Node.js | 20 o superior (el flujo de integración continua usa Node 20; el desarrollo se hizo con Node 24) |
| npm | el que viene con Node.js |
| MongoDB | una base MongoDB accesible: un clúster de MongoDB Atlas o una instalación local |
| Git | para clonar el repositorio |
| Cuentas externas (opcionales para probar) | Google AI (Gemini) para leer comprobantes, Culqi (modo de pruebas) para pagos y Brevo para el correo de recuperación |

## 2. Obtener el código

```bash
git clone <URL-de-este-repositorio>
cd "FinanceFlow-G03/03_Codigo Fuente"
```

## 3. Instalar las dependencias

Desde la carpeta `03_Codigo Fuente`:

```bash
npm --prefix backend install
npm --prefix frontend install
npm --prefix sdk install
```

(`mobile` es una aplicación Expo opcional: `npm --prefix mobile install`.)

## 4. Configurar las variables de entorno

**Nunca suba estos archivos a Git.** El repositorio ignora `.env` y un detector de secretos bloquea el envío si se intenta.

### 4.1 Servidor (`backend/.env`)

Copie `backend/.env.example` a `backend/.env` y complete los valores.

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `MONGODB_URI` | Sí | Cadena de conexión a MongoDB. **Debe incluir el nombre de la base de datos** (por ejemplo `.../SistemaBalance?...`); si falta, el servidor no puede leer la colección de usuarios |
| `JWT_SECRET` | Sí | Clave para firmar las sesiones. Use un valor largo y aleatorio (ver 4.3) |
| `MFA_ENCRYPTION_KEY` | Recomendada | Clave para cifrar los secretos de la verificación en dos pasos. **Debe tener exactamente 64 caracteres hexadecimales**; si no se define, se usa `JWT_SECRET` |
| `PORT` | No | Puerto del servidor. Si no se define, usa 3000 |
| `NODE_ENV` | No | `development` o `production` |
| `CORS_ORIGIN` | Sí en producción | Dirección del cliente web autorizada (por ejemplo `http://localhost:3000`) |
| `FRONTEND_URL` | Sí para recuperar contraseña | Dirección del cliente web que se usa en el enlace del correo |
| `BREVO_API_KEY` | Para enviar correos | Llave del servicio de correo. Sin ella el correo de recuperación no se envía |
| `RESEND_API_KEY`, `EMAIL_USER`, `EMAIL_PASS` | Opcionales | Medios alternativos de correo |
| `GEMINI_API_KEY` | Para leer comprobantes | Llave de Google AI |
| `CULQI_SECRET_KEY` | Para pagos | Llave secreta de Culqi (use la de pruebas) |
| `ADMIN_EMAILS` | Opcional | Correos que se consideran administradores, separados por coma |
| `SENTRY_DSN` | Opcional | Monitoreo de errores |

### 4.2 Cliente web (`frontend/.env.local`)

Copie `frontend/.env.example` a `frontend/.env.local`.

| Variable | Para qué sirve |
|---|---|
| `REACT_APP_API_URL` | Dirección del servidor, sin `/api` al final (por ejemplo `http://localhost:5000`) |
| `REACT_APP_CULQI_PUBLIC_KEY` | Llave **pública** de Culqi |

El cliente usa `http://localhost:5000` si no se define `REACT_APP_API_URL`, mientras que el servidor usa el puerto 3000 si no se define `PORT`. **Para que coincidan, defina `PORT=5000` en el servidor**, o apunte `REACT_APP_API_URL` al puerto que use.

### 4.3 Generar claves

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Ese comando imprime 64 caracteres hexadecimales: sirve para `MFA_ENCRYPTION_KEY` y también, con una longitud mayor, para `JWT_SECRET`. Genere una distinta para cada variable.

## 5. Ejecutar

En dos terminales, desde `03_Codigo Fuente`:

```bash
npm --prefix backend start      # servidor (node app.js)
npm --prefix frontend start     # cliente web (abre http://localhost:3000)
```

También se pueden iniciar ambos con `npm install` y `npm start` en esta misma carpeta, que usa `concurrently`.

Para comprobar que funciona: abra el cliente, cree una cuenta en «Registro», inicie sesión y registre un movimiento. La verificación en dos pasos se activa desde «Mi Perfil».

## 6. Ejecutar las pruebas

```bash
npm --prefix backend test                  # servidor: pruebas unitarias y de rutas (no requiere base de datos)
npm --prefix backend run test:integration  # servidor: integración con MongoDB en memoria
npm --prefix frontend run test:ci          # cliente web, una sola pasada y con cobertura
npm --prefix sdk test                      # SDK
```

La primera ejecución de las pruebas de integración descarga el motor de MongoDB para la base en memoria, por lo que necesita conexión a Internet. Resultado de referencia del 06/11/2026: 229 pruebas del servidor, 25 de integración, 105 del cliente web y 65 del SDK, todas aprobadas.

## 7. Despliegue

El procedimiento de despliegue en Render (servidor) y Vercel (cliente) está en `02_Anexos del Proyecto/A_Documentacion trabajada en clase/03_Plan de Despliegue` y `04_Documento de Configuracion`.

## 8. Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| «user is not allowed to do action [find] on [test.usuarios]» al iniciar sesión | `MONGODB_URI` sin el nombre de la base de datos |
| «MFA_ENCRYPTION_KEY debe tener 64 caracteres hexadecimales» | La clave tiene otra longitud o caracteres que no son hexadecimales |
| El cliente no conecta con el servidor | `PORT` y `REACT_APP_API_URL` no coinciden (ver 4.2) o `CORS_ORIGIN` no incluye la dirección del cliente |
| No llega el correo de recuperación | Falta `BREVO_API_KEY` o el remitente no está validado en Brevo |
