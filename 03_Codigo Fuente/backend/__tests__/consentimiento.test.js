/**
 * Consentimiento de la Política de Privacidad en el registro (Ley 29733).
 * Valida el esquema de la ruta: sin aceptaPolitica=true no se crea la cuenta.
 */
const { registerSchema } = require('../schemas/auth.schema');

const base = { nombre: 'Ana', email: 'ana@test.com', password: 'secreta1' };

describe('registerSchema - consentimiento', () => {
  it('rechaza el registro sin aceptaPolitica', () => {
    expect(registerSchema.safeParse(base).success).toBe(false);
  });

  it('rechaza aceptaPolitica=false', () => {
    expect(registerSchema.safeParse({ ...base, aceptaPolitica: false }).success).toBe(false);
  });

  it.each(['true', 1, 'si'])('rechaza valores que no son el booleano true (%p)', (v) => {
    expect(registerSchema.safeParse({ ...base, aceptaPolitica: v }).success).toBe(false);
  });

  it('acepta el registro con aceptaPolitica=true', () => {
    expect(registerSchema.safeParse({ ...base, aceptaPolitica: true }).success).toBe(true);
  });
});
