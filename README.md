# FinanceFlow — Entrega de la Unidad III (Grupo G03)

**Universidad Privada de Tacna · Escuela Profesional de Ingeniería de Sistemas · Construcción de Software II**
Docente: Mag. Ricardo Eduardo Valcárcel Alvarado

| Integrante | Código |
|---|---|
| Sebastian Rodrigo Arce Bracamonte | 2019062886 |
| Brant Antony Chata Choque | 2020067577 |

**FinanceFlow** es una plataforma para llevar las finanzas personales, con aplicación web y aplicación móvil para Android: registro de ingresos y egresos, lectura de comprobantes con inteligencia artificial, panel con alertas, reportes, planificador de compras, arqueo diario y cierre mensual, recordatorios, Plan Pro con pago en línea, portal de administración y verificación en dos pasos.

Sistema en producción: <https://financeflow-frontend.vercel.app>

Pila tecnológica: React 18 en la web; React Native con Expo en el móvil; Node.js con Express 5 y Mongoose 9 en el servidor; MongoDB Atlas; Google Gemini para la lectura de comprobantes; Culqi para pagos.

## Qué cambió en la Unidad III

| Documento | Cambio |
|---|---|
| SRS v4.4 | Paquetes según el menú del sistema, ruta de uso en cada narrativa, 23 secuencias en lenguaje natural y diagrama entidad-relación lógico |
| SAD v2.1 | Los mismos paquetes en técnico, 23 secuencias técnicas, clases con atributos y operaciones, y equivalencia entre el modelo lógico y el físico |
| Plan de Mantenimiento | Nuevo |
| Pruebas de Software | Plan y evidencia de casos de prueba |
| Actas | 11 a 14 |
| Documentación final | Diccionario de datos, estándar de programación, informe ejecutivo y documentación SCRUM (FD07) actualizados al sistema vigente |

## Documentación final

| Documento | Ubicación |
|---|---|
| Diccionario de datos | [`02_Anexos del Proyecto/B_…`](02_Anexos%20del%20Proyecto/B_Documentacion%20adicional%20del%20proyecto) |
| Estándar de programación | [`02_Anexos del Proyecto/B_…`](02_Anexos%20del%20Proyecto/B_Documentacion%20adicional%20del%20proyecto) |
| Documentación SCRUM (FD07) | [`01_Formatos del Proyecto`](01_Formatos%20del%20Proyecto), con los planes de iteración y las actas en `02_Anexos del Proyecto/A_…` |
| Informe ejecutivo | [`02_Anexos del Proyecto/A_…/09_Informe Ejecutivo`](02_Anexos%20del%20Proyecto/A_Documentacion%20trabajada%20en%20clase/09_Informe%20Ejecutivo) |

## Disposición de carpetas

| Carpeta | Contenido |
|---|---|
| [`01_Formatos del Proyecto`](01_Formatos%20del%20Proyecto) | Formatos del curso (FD01 a FD07). Ver su `LEEME.md` |
| [`02_Anexos del Proyecto`](02_Anexos%20del%20Proyecto) | **A.** Documentación trabajada en clase, con los diagramas del SRS y del SAD, el plan de mantenimiento y las pruebas. **B.** Documentación adicional |
| [`03_Codigo Fuente`](03_Codigo%20Fuente) | Código completo (`backend`, `frontend`, `mobile`, `sdk`, `database`, `scripts`, `admin-dashboard`) y [manual de instalación](03_Codigo%20Fuente/MANUAL_INSTALACION.md) |
| [`04_Video Funcionalidad`](04_Video%20Funcionalidad) | Enlace al video |

## Cómo ejecutar el proyecto

Siga el [manual de instalación](03_Codigo%20Fuente/MANUAL_INSTALACION.md). El repositorio **no incluye** archivos `.env` ni claves: cada persona crea los suyos a partir de los `.env.example`.

El desarrollo del código está en <https://github.com/KrCrimson/FinanceFlow> (commit `7f516e8`).

## Seguridad del repositorio

Antes de cada commit y envío corre un detector de secretos (`03_Codigo Fuente/scripts/secret-scan.js`) mediante `.githooks`. Para activarlo después de clonar:

```bash
git config core.hooksPath .githooks
```
