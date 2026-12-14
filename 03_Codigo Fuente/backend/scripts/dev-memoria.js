// Arranca el backend con MongoDB EN MEMORIA, sin conectarse nunca a Atlas.
// Uso: node scripts/dev-memoria.js   (puerto 5000; los datos se borran al apagar)
// dotenv no sobrescribe variables ya definidas, así que dejar MONGODB_URI vacío fuerza el modo en memoria.
process.env.MONGODB_URI = '';
process.env.NODE_ENV = 'development';
process.env.PORT = process.env.PORT || '5000';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'demo-local-jwt-secret-solo-para-pruebas-32c';
process.env.CORS_ORIGIN = 'http://localhost:3000';
process.env.SENTRY_DSN = '';  // que los errores de la demo no se envíen a Sentry

require('../app');
