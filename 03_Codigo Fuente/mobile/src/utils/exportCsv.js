/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/utils/exportCsv.js
 * Capa / módulo ...: Móvil · Utilidades
 * Función .........: Convierte los movimientos filtrados a CSV (para Excel) para compartirlos desde el celular.
 * Casos de uso ....: CU-21 Exportar reportes a Excel y PDF (solo Excel/CSV en el móvil)
 * Lo usan .........: mobile/src/screens/ReportsScreen.js
 * Pruebas .........: mobile/__tests__/exportCsv.test.js
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
import { fechaDe } from "./months";

// Entre comillas si trae coma, comillas o salto de línea; evita que Excel ejecute fórmulas (=, +, -, @)
const celda = (v) => {
  let t = String(v ?? "");
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return /[",\n;]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export function movimientosACSV(movimientos) {
  const filas = (movimientos || []).filter((m) => m.estado === "activo");
  const suma = (tipo) => filas.filter((m) => m.tipo === tipo).reduce((s, m) => s + (Number(m.monto) || 0), 0);
  const ingresos = suma("ingreso");
  const egresos = suma("egreso");
  const lineas = [
    "FinanceFlow - Reporte de movimientos",
    `Total ingresos,${ingresos.toFixed(2)}`,
    `Total egresos,${egresos.toFixed(2)}`,
    `Balance,${(ingresos - egresos).toFixed(2)}`,
    "",
    "Fecha,Tipo,Concepto,Categoria,Monto",
  ];
  filas.forEach((m) => {
    const d = fechaDe(m);
    const fecha = d ? d.toISOString().slice(0, 10) : "";
    lineas.push([fecha, m.tipo, m.nombre, m.categoria, (Number(m.monto) || 0).toFixed(2)].map(celda).join(","));
  });
  return lineas.join("\n");
}
