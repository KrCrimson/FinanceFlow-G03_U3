import { movimientosACSV } from '../src/utils/exportCsv';

describe('Exportar a CSV', () => {
  it('arma el resumen y una fila por movimiento activo', () => {
    const csv = movimientosACSV([
      { fecha: '2026-12-01T10:00:00.000Z', tipo: 'ingreso', nombre: 'Sueldo', categoria: 'Trabajo', monto: 1000, estado: 'activo' },
      { fecha: '2026-12-02T10:00:00.000Z', tipo: 'egreso', nombre: 'Pan, leche', categoria: 'Comida', monto: 12.5, estado: 'activo' },
      { fecha: '2026-12-03T10:00:00.000Z', tipo: 'egreso', nombre: 'Anulado', categoria: 'Otros', monto: 99, estado: 'inactivo' },
    ]);
    const l = csv.split('\n');
    expect(l).toContain('Total ingresos,1000.00');
    expect(l).toContain('Total egresos,12.50');
    expect(l).toContain('Balance,987.50');
    expect(l).toContain('2026-12-01,ingreso,Sueldo,Trabajo,1000.00');
    expect(l).toContain('2026-12-02,egreso,"Pan, leche",Comida,12.50'); // coma → entre comillas
    expect(csv).not.toContain('Anulado');
  });

  it('neutraliza fórmulas de Excel al inicio de un texto', () => {
    const csv = movimientosACSV([{ fecha: '2026-12-01', tipo: 'egreso', nombre: '=HYPERLINK("x")', categoria: 'Otros', monto: 1, estado: 'activo' }]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
