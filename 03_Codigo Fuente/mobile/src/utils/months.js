/**
 * ═══ FinanceFlow · Trazabilidad ═══
 * Archivo .........: mobile/src/utils/months.js
 * Capa / módulo ...: Móvil · Utilidades
 * Función .........: Arma la lista de meses desde los movimientos reales y calcula la tendencia mensual (sin meses escritos a mano).
 * Lo usan .........: mobile/src/screens/DashboardScreen.js
 *                    mobile/src/screens/ReportsScreen.js
 * Pruebas .........: mobile/__tests__/months.test.js
 * Autores .........: Grupo G03 – Sebastian Arce Bracamonte, Brant Antony Chata Choque
 * ════════════════════════════════════════════════════════════
 */
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export const TODOS_LOS_MESES = { label: "Todos los meses", month: -1, year: -1 };

// Fecha del movimiento (fecha, o creadoEn si no la trae); null si no es válida
export const fechaDe = (mov) => {
  const d = new Date(mov && (mov.fecha || mov.creadoEn));
  return Number.isNaN(d.getTime()) ? null : d;
};

export const opcionDeMes = (year, month) => ({ label: `${MESES[month]} ${year}`, month, year });

// Meses con movimientos + el mes actual, del más reciente al más antiguo, y al final «Todos los meses»
export function opcionesDeMes(movimientos, ahora = new Date()) {
  const vistos = new Map();
  const agregar = (year, month) => vistos.set(year * 12 + month, opcionDeMes(year, month));
  agregar(ahora.getFullYear(), ahora.getMonth());
  (movimientos || []).forEach((m) => {
    const d = fechaDe(m);
    if (d) agregar(d.getFullYear(), d.getMonth());
  });
  const lista = [...vistos.entries()].sort((a, b) => b[0] - a[0]).map((e) => e[1]);
  return [...lista, TODOS_LOS_MESES];
}

export function enMes(movimiento, opcion) {
  if (!opcion || opcion.month === -1) return true;
  const d = fechaDe(movimiento);
  return !!d && d.getMonth() === opcion.month && d.getFullYear() === opcion.year;
}

// Ingresos y egresos de los últimos `n` meses (el último es el mes actual), con meses sin movimientos en 0
export function tendenciaMensual(movimientos, n = 6, ahora = new Date()) {
  const activos = (movimientos || []).filter((m) => m.estado === "activo");
  const salida = [];
  for (let i = n - 1; i >= 0; i--) {
    const ref = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    const opcion = opcionDeMes(ref.getFullYear(), ref.getMonth());
    const delMes = activos.filter((m) => enMes(m, opcion));
    const suma = (tipo) => delMes.filter((m) => m.tipo === tipo).reduce((s, m) => s + (Number(m.monto) || 0), 0);
    salida.push({
      label: `${MESES[opcion.month].slice(0, 3)} ${String(opcion.year).slice(2)}`,
      ingreso: suma("ingreso"),
      egreso: suma("egreso"),
    });
  }
  return salida;
}
