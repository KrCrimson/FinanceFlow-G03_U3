import { opcionesDeMes, enMes, tendenciaMensual, TODOS_LOS_MESES } from '../src/utils/months';

const mov = (fecha, tipo, monto, estado = 'activo') => ({ fecha, tipo, monto, estado });
const HOY = new Date(2026, 11, 2); // 2 de diciembre de 2026 (hora local)

describe('Meses reales (sin lista escrita a mano)', () => {
  it('incluye el mes actual aunque no tenga movimientos y termina con «Todos los meses»', () => {
    const ops = opcionesDeMes([], HOY);
    expect(ops.map((o) => o.label)).toEqual(['Diciembre 2026', 'Todos los meses']);
  });

  it('lista los meses con movimientos, del más reciente al más antiguo, sin repetir y pasando de julio', () => {
    const ops = opcionesDeMes(
      [mov(new Date(2026, 10, 5), 'egreso', 10), mov(new Date(2026, 6, 1), 'ingreso', 5), mov(new Date(2026, 6, 20), 'egreso', 1), mov(new Date(2025, 11, 31), 'egreso', 1)],
      HOY,
    );
    expect(ops.map((o) => o.label)).toEqual(['Diciembre 2026', 'Noviembre 2026', 'Julio 2026', 'Diciembre 2025', 'Todos los meses']);
  });

  it('ignora movimientos con fecha inválida', () => {
    expect(opcionesDeMes([{ fecha: 'xx', estado: 'activo' }], HOY)).toHaveLength(2);
  });

  it('enMes filtra por mes y año; «Todos» deja pasar todo', () => {
    const m = mov(new Date(2026, 10, 5), 'egreso', 10);
    expect(enMes(m, { month: 10, year: 2026 })).toBe(true);
    expect(enMes(m, { month: 10, year: 2025 })).toBe(false);
    expect(enMes(m, TODOS_LOS_MESES)).toBe(true);
  });

  it('la tendencia calcula 6 meses reales (el último es el actual) y deja en 0 los meses vacíos', () => {
    const t = tendenciaMensual(
      [mov(new Date(2026, 11, 1), 'ingreso', 100), mov(new Date(2026, 11, 2), 'egreso', 30), mov(new Date(2026, 9, 3), 'egreso', 50), mov(new Date(2026, 9, 3), 'egreso', 99, 'inactivo')],
      6,
      HOY,
    );
    expect(t.map((x) => x.label)).toEqual(['Jul 26', 'Ago 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dic 26']);
    expect(t[5]).toMatchObject({ ingreso: 100, egreso: 30 });
    expect(t[3]).toMatchObject({ ingreso: 0, egreso: 50 }); // el inactivo no cuenta
    expect(t[0]).toMatchObject({ ingreso: 0, egreso: 0 });
  });
});
