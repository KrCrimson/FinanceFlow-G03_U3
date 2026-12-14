/**
 * Pruebas de ACEPTACIÓN · CAP04 Registrar Movimiento (CU-04 · RF-04)
 *
 * Cada prueba es un criterio de aceptación escrito como lo diría el usuario:
 * «Dado … cuando … entonces …». Se ejecutan contra la API real con MongoDB en memoria
 * (sin mocks), así que verifican lo que el usuario recibe, no cómo está programado.
 *
 * Se ejecutan con: npm run test:integration
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'testsecretkey1234567890';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;
let Usuario;
let Movimiento;

const PASS = 'secreta123';
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const hoy = () => new Date().toISOString().slice(0, 10);

async function usuarioConSesion(nombre, email) {
  const reg = await request(app)
    .post('/api/usuarios/register')
    .send({ nombre, email, password: PASS, aceptaPolitica: true });
  expect(reg.status).toBe(201);
  const u = await Usuario.findOne({ email });
  return { id: u._id.toString(), token: jwt.sign({ id: u._id.toString(), email }, process.env.JWT_SECRET) };
}

const registrar = (token, datos) =>
  request(app).post('/api/movimientos').set(auth(token)).send(datos);

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = require('../app');
  Usuario = require('../database/usuario.model');
  Movimiento = require('../database/movimiento.model');
  await Usuario.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('CAP04 · Aceptación · Registrar movimiento', () => {
  let ana;
  let luis;

  beforeAll(async () => {
    ana = await usuarioConSesion('Ana Prueba', 'ana@aceptacion.com');
    luis = await usuarioConSesion('Luis Prueba', 'luis@aceptacion.com');
  });

  it('CA-01 · Dado un usuario con sesión, cuando registra un egreso válido, entonces queda guardado y lo ve en su lista', async () => {
    const res = await registrar(ana.token, {
      nombre: 'Almuerzo', monto: 25.5, tipo: 'egreso', categoria: 'Comida', fecha: hoy(),
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: 'Almuerzo', monto: 25.5, tipo: 'egreso', estado: 'activo' });

    const lista = await request(app).get('/api/movimientos').set(auth(ana.token));
    expect(lista.status).toBe(200);
    expect(lista.body.map((m) => m.nombre)).toContain('Almuerzo');
  });

  it('CA-02 · Dado un ingreso y un egreso registrados, cuando consulta su movimiento, entonces el saldo refleja ambos', async () => {
    await registrar(ana.token, { nombre: 'Sueldo', monto: 1000, tipo: 'ingreso', categoria: 'Trabajo', fecha: hoy() });
    await registrar(ana.token, { nombre: 'Alquiler', monto: 400, tipo: 'egreso', categoria: 'Vivienda', fecha: hoy() });

    const lista = await request(app).get('/api/movimientos').set(auth(ana.token));
    const activos = lista.body.filter((m) => m.estado === 'activo');
    const ingresos = activos.filter((m) => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0);
    const egresos = activos.filter((m) => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0);
    // Ana tiene además el Almuerzo de 25.50 del CA-01
    expect(ingresos).toBe(1000);
    expect(Math.round((egresos) * 100) / 100).toBe(425.5);
    expect(Math.round((ingresos - egresos) * 100) / 100).toBe(574.5);
  });

  it('CA-03 · Dado un usuario con sesión, cuando intenta registrar un monto de 0 o negativo, entonces se rechaza con un mensaje claro y no se guarda', async () => {
    const antes = await Movimiento.countDocuments({ userId: ana.id });
    for (const monto of [0, -50]) {
      const res = await registrar(ana.token, { nombre: 'Error', monto, tipo: 'egreso', categoria: 'Otros', fecha: hoy() });
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).toMatch(/mayor a 0/);
    }
    expect(await Movimiento.countDocuments({ userId: ana.id })).toBe(antes);
  });

  it('CA-04 · Dado un usuario con sesión, cuando elige un tipo que no existe ("gasto"), entonces se rechaza y no se guarda', async () => {
    const antes = await Movimiento.countDocuments({ userId: ana.id });
    const res = await registrar(ana.token, { nombre: 'Tipo malo', monto: 10, tipo: 'gasto', categoria: 'Otros', fecha: hoy() });
    expect(res.status).toBe(400);
    expect(await Movimiento.countDocuments({ userId: ana.id })).toBe(antes);
  });

  it('CA-05 · Dado un usuario con sesión, cuando pone una fecha futura, entonces se rechaza con el aviso correspondiente', async () => {
    const manana = new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const antes = await Movimiento.countDocuments({ userId: ana.id });
    const res = await registrar(ana.token, { nombre: 'Futuro', monto: 10, tipo: 'egreso', categoria: 'Otros', fecha: manana });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/fechas futuras/);
    expect(await Movimiento.countDocuments({ userId: ana.id })).toBe(antes);
  });

  it('CA-06 · Dado un formulario incompleto (sin nombre o sin categoría), cuando se envía, entonces se indica qué campo falta y no se guarda', async () => {
    const antes = await Movimiento.countDocuments({ userId: ana.id });
    const sinNombre = await registrar(ana.token, { monto: 10, tipo: 'egreso', categoria: 'Otros', fecha: hoy() });
    const sinCategoria = await registrar(ana.token, { nombre: 'Sin cat', monto: 10, tipo: 'egreso', fecha: hoy() });
    expect(sinNombre.status).toBe(400);
    expect(sinCategoria.status).toBe(400);
    expect(sinNombre.body.detalles.map((d) => d.campo)).toContain('nombre');
    expect(sinCategoria.body.detalles.map((d) => d.campo)).toContain('categoria');
    expect(await Movimiento.countDocuments({ userId: ana.id })).toBe(antes);
  });

  it('CA-07 · Dado que no hay sesión iniciada, cuando se intenta registrar un movimiento, entonces se exige iniciar sesión y no se guarda', async () => {
    const antes = await Movimiento.countDocuments({});
    const res = await request(app).post('/api/movimientos').send({ nombre: 'Anónimo', monto: 10, tipo: 'egreso', categoria: 'Otros', fecha: hoy() });
    expect(res.status).toBe(401);
    expect(await Movimiento.countDocuments({})).toBe(antes);
  });

  it('CA-08 · Dado que otro usuario registró movimientos, cuando Ana consulta su lista, entonces solo ve los suyos', async () => {
    await registrar(luis.token, { nombre: 'Secreto de Luis', monto: 77, tipo: 'egreso', categoria: 'Otros', fecha: hoy() });
    const lista = await request(app).get('/api/movimientos').set(auth(ana.token));
    expect(lista.body.map((m) => m.nombre)).not.toContain('Secreto de Luis');
    const deLuis = await request(app).get('/api/movimientos').set(auth(luis.token));
    expect(deLuis.body.map((m) => m.nombre)).toContain('Secreto de Luis');
  });
});
