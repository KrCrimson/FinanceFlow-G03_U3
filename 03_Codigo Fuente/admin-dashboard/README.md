# 🛡️ Admin Dashboard — versión estática e independiente

Página única (`index.html`, con Tailwind por CDN) que muestra las métricas del sistema y permite buscar usuarios, consumiendo `/api/admin` del backend.

## ⚠️ Estado

El backend protege `/api/admin` con **sesión y rol de administrador** (`auth` + `isAdmin`). Esta página **no envía token** en sus peticiones, por lo que contra el backend actual recibiría `401`.

El portal de administración **vigente** está dentro del frontend, en la ruta `/admin-portal-privado` (`frontend/src/pages/AdminDashboardPage.jsx`), que sí envía el token.

## Abrir (solo como referencia)

1. Enciende el backend (`backend/`, puerto 5000).
2. Abre `index.html` en el navegador.

En `localhost` usa `http://localhost:5000/api/admin`; en otro dominio, el backend publicado.

## Más detalle

- Seguridad y control de acceso: [`documentacion/04-seguridad-y-legal/`](../documentacion/04-seguridad-y-legal/AUDITORIA_SEGURIDAD.md)
- Portal vigente: [`frontend/`](../frontend/README.md)
