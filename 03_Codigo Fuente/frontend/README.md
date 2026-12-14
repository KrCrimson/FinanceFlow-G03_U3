# 🖥️ Frontend — Aplicación web de FinanceFlow

Aplicación **React 18** (Create React App) con **React Router 7** y **Tailwind**. Es la cara del usuario: registro, panel, movimientos, reportes, planificador, recordatorios y perfil.

## Ejecutar

```bash
cd frontend
npm install
npm start                # http://localhost:3000
```

Necesita el backend encendido. Para desarrollo local crea `.env.local` con `REACT_APP_API_URL=http://localhost:5000` (ver `.env.example`). Sin esa variable, algunas pantallas usan el backend publicado.

## Pruebas y compilación

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas de componentes y servicios (React Testing Library) |
| `npm run test:ci` | Lo anterior una sola vez y con cobertura |
| `npm run build` | Genera la versión de producción en `build/` |

## Variables de entorno

`REACT_APP_API_URL` (dirección del backend) · `REACT_APP_CULQI_PUBLIC_KEY` (clave **pública** de Culqi)

## Estructura (`src/`)

| Carpeta | Contenido |
|---|---|
| `pages/` | Una pantalla por ruta (Login, Registro, Dashboard, Movimiento…) |
| `components/` · `hooks/` | Piezas reutilizables y lógica compartida |
| `services/` · `sdk/` | Comunicación con la API |
| `utils/` | Utilidades (moneda, fechas) |
| `__tests__/` | Pruebas |

## Publicación

Se despliega en Vercel (`vercel.json` en la raíz del repositorio).

## Más detalle

- Estructura y estado: [`documentacion/02-arquitectura/`](../documentacion/02-arquitectura/frontend_estructura.md)
- Despliegue: [`documentacion/03-despliegue-y-operacion/`](../documentacion/03-despliegue-y-operacion/DEPLOY_FRONTEND.md)
- Pruebas: [`documentacion/05-pruebas/`](../documentacion/05-pruebas/tests_README.md)
