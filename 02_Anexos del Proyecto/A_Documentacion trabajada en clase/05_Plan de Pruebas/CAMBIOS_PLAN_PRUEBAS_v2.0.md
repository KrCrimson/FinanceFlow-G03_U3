# Plan de Pruebas de Software v2.0 — FinanceFlow

Archivos: `G03-FinanceFlow-Plan de Pruebas de Software_v2.0.docx` y `.pdf` (53 páginas).
Sigue la estructura del modelo del curso (I Resumen, II Alcance, III Criterios, IV Entregables, V Recursos, VI Planificación, VII Referencias, VIII Glosario) más tres anexos.

## Qué cubre
- Los 44 RF del SRS v4.2 (incluye MFA, RF-41 a RF-44). Los IDs reemplazan a los RF-01..16 de la versión 1.4.
- 208 casos de prueba (133 PU, 30 PF, 45 PA), con el mismo formato PU-01A / PF-01A / PA-01A del modelo.
- Cada caso está enlazado a pruebas automatizadas reales por archivo y título (298 de las 424 pruebas); no hay enlaces inventados.

## Resultados reales (ejecución del 06/11/2026)
- 424 pruebas en 41 archivos: 424 aprobadas, 0 fallidas (servidor 229, integración 25, cliente 105, SDK 65).
- Cobertura de líneas: servidor 78,62 %; cliente web 30,93 %.
- Casos respaldados por pruebas aprobadas: 165 de 208 (PU 129/133, PF 25/30, PA 11/45).

## Lo que NO está hecho (el documento lo dice)
- Los 34 PA planificados requieren Cypress, que no está instalado. Los 11 PA «aprobados» son de pantalla con React Testing Library, no de navegador real.
- 4 PU y 5 PF sin automatizar (RF-03 límite de intentos, RF-04, RF-05, RF-20, RF-24, RF-31, RF-32).
- Acta de conformidad: sin firmar. Usuario validador: por designar.

## Anexos
- A: resultados por capa, cobertura, casos diseñados vs. respaldados, inventario por archivo.
- B: matriz de trazabilidad RF ↔ CU ↔ casos ↔ estado, y detalle de qué archivo respalda cada caso.
- C: brechas y observaciones (CI de GitHub Actions fallando por el motor de MongoDB en memoria, `devResetUrl`, `LogoutButton` sin uso, `imagePreprocessor` sin aplicar, estados de cuenta, rutas sin servicio).

## Para que lo revises antes de entregar
- Fechas del cronograma: usé semanas 1–8 con el avance al 06/11/2026; ajusta si tu docente exige fechas.
- Roles: Sebastián = líder de pruebas, Brant = desarrollador (como en la versión 1.4). Cámbialo si no es así.
- Historial: las filas 1.0 y 1.4 las tomé del documento anterior del repositorio.
