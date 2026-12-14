# INFORME DE REVISIÓN DE CÓDIGO (CODE REVIEW)
## SISTEMA DE BALANCE & GESTIÓN FINANCIERA — FINANCEFLOW
### Evidencia por Requerimiento: RF-01 a RF-10 (SRS v2.0)

**Institución:** Universidad Privada de Tacna (UPT)
**Facultad:** Facultad de Ingeniería — Escuela Profesional de Ingeniería de Sistemas (EPIS)
**Materia / Asignatura:** Desarrollo de Software / Calidad y Auditoría de Código
**Documento Base:** Presentación *Revisión de Código* (Dr. Renzo Taco)
**Fuente de Requerimientos:** `G03-FinanceFlow-FD03-Documento_de_SRS.md` v2.0, sección IV.c "Cuadro de Requerimientos Funcionales Final"
**Repositorio evaluado:** `KrCrimson/FinanceFlow`, rama `main`

---

## 1. INTRODUCCIÓN Y OBJETIVOS

Este informe evidencia, dentro del código realmente implementado en el repositorio, el cumplimiento (o incumplimiento) de los siguientes 8 puntos de calidad de código para cada uno de los requerimientos **RF-01 a RF-10**:

1. Duplicidad del código
2. Comentarios que hagan el código entendible, seguro de errores y listo para el cambio
3. Revelar fallas lo más pronto posible (*Fail Fast*)
4. Nombres de variables buenos y claros, con un propósito
5. Convenciones de lenguaje según el estándar de programación definido
6. Uso de indentación
7. Uso prudente de variables globales
8. Optimización de los valores de retorno de los métodos

### Requerimientos evaluados

| Código | Módulo | Descripción |
| --- | --- | --- |
| RF-01 | Autenticación | Registro de usuario con nombre, email y contraseña. Validación con Zod. |
| RF-02 | Autenticación | Inicio de sesión con email y contraseña. Emisión de JWT con TTL 7 días. |
| RF-03 | Autenticación | Recuperación de contraseña mediante token de un solo uso enviado por email. |
| RF-04 | Movimientos | Registrar movimiento con tipo, monto, nombre, categoría y descripción opcional. |
| RF-05 | Movimientos | Extraer datos de comprobante mediante imagen OCR para autocompletar el formulario. |
| RF-06 | Movimientos | Categorías dinámicas según tipo de movimiento; categoría personalizada al elegir "Otros". |
| RF-07 | Movimientos | Visualizar lista de movimientos activos con indicación visual de inactivos. |
| RF-08 | Movimientos | Desactivar movimiento (borrado lógico). El movimiento inactivo se excluye del balance y reportes. |
| RF-09 | Dashboard | Tarjetas de resumen: Total Ingresos, Total Egresos, Balance Total, conteo de Movimientos. |
| RF-10 | Dashboard | Tabla de movimientos recientes con opción de desactivar desde el dashboard. |

---

# RF-01 — Registro de usuario (Autenticación)

**Archivos:** `frontend/src/pages/RegisterPage.jsx` · `frontend/src/services/auth-adapter.js` → `authService.js` · `backend/routes/usuarios.js` · `backend/controllers/usuarios.controller.js` · `backend/services/usuarios.service.js` · `backend/middlewares/validation.js` (existe, sin usar) · `backend/database/usuario.model.js`

### 1. Duplicidad del código
El proyecto ya tiene un middleware de validación con Zod, pero **nunca se conecta** a la ruta de registro:

```javascript
// backend/middlewares/validation.js — EXISTE pero no se usa en ninguna ruta
function validate(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      return res.status(400).json({ error: error.errors || error.message });
    }
  };
}
```

```javascript
// backend/routes/usuarios.js — la ruta NO usa validate()
router.post('/register', usuariosController.register);
```

En su lugar, `usuarios.service.js` reimplementa las mismas reglas a mano:

```javascript
register: async (data) => {
  if (!data.nombre || typeof data.nombre !== 'string' || data.nombre.trim().length < 2) {
    throw new Error('El nombre es requerido y debe tener al menos 2 caracteres');
  }
  if (!data.email || typeof data.email !== 'string' || !/^\S+@\S+\.\S+$/.test(data.email)) {
    throw new Error('Email inválido');
  }
  if (!data.password || typeof data.password !== 'string' || data.password.length < 6) {
    throw new Error('La contraseña debe tener al menos 6 caracteres');
  }
```

Y el **mismo esquema** ya existe en formato Zod del lado del frontend:

```javascript
// RegisterPage.jsx
const schema = z.object({
  nombre: z.string().min(2, { message: 'Nombre muy corto' }),
  email: z.string().email({ message: 'Email inválido' }),
  password: z.string().min(6, { message: 'Mínimo 6 caracteres' })
});
```

Las mismas reglas están escritas **3 veces** (Zod frontend, `if` manual backend, middleware Zod muerto). Esto desvía el propio RF-01, que exige explícitamente "Validación con Zod" en el backend.

**Propuesta:**
```javascript
// backend/schemas/usuario.schema.js
const { z } = require('zod');
const registroSchema = z.object({
  nombre: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});
module.exports = { registroSchema };

// backend/routes/usuarios.js
const validate = require('../middlewares/validation');
const { registroSchema } = require('../schemas/usuario.schema');
router.post('/register', validate(registroSchema), usuariosController.register);
```

### 2. Comentarios
Positivo: comentarios funcionales cortos y útiles (`// Registro seguro de usuario`). Falta JSDoc con `@param`/`@returns`/`@throws` para documentar qué errores puede lanzar `register()`.

### 3. Fail Fast
✅ Correcto: `register()` valida nombre → email → password → duplicado **antes** de tocar `bcrypt` o la base de datos.

### 4. Nombres de variables
✅ Correcto: `data`, `nombre`, `email`, `passwordHash`, `existente` son descriptivos.

### 5. Convenciones de lenguaje / Indentación
❌ `backend/database/usuario.model.js` usa **tabs**:
```javascript
const usuarioSchema = new mongoose.Schema({
	nombre: {
		type: String,
		required: true,
```
mientras que `usuarios.service.js` usa **2 espacios**. Definir `.editorconfig`/ESLint con `indent: 2` para todo el repo, incluyendo `database/*.model.js`.

### 6. Variables globales
✅ `JWT_SECRET` es constante de módulo, no contamina `global`. ⚠️ Riesgo de seguridad en el fallback:
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto';
```
Propuesta: fallar rápido si falta la variable en producción, en vez de usar un secreto público conocido.

### 7. Valores de retorno
✅ `register()` en backend retorna un objeto plano, no imprime nada. ⚠️ En `authService.js`, `register()` hace `console.error` **y** relanza el error — ruido redundante:
```javascript
export async function register(nombre, email, password) {
  try { ... } catch (error) {
    console.error('Error en registro:', error);  // redundante
    throw error;
  }
}
```

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Regla de validación triplicada + middleware Zod sin usar |
| Comentarios | ⚠️ Falta JSDoc |
| Fail Fast | ✅ Correcto |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ❌ Tabs vs espacios inconsistente |
| Variables globales | ✅ Correcto (con nota de seguridad) |
| Valores de retorno | ⚠️ `console.error` redundante en frontend |

---

# RF-02 — Inicio de sesión (Autenticación)

**Archivos:** `frontend/src/pages/LoginPage.jsx` · `frontend/src/hooks/useAuth.js` · `frontend/src/services/authService.js` · `backend/controllers/usuarios.controller.js` (`login`) · `backend/services/usuarios.service.js` (`login`) · `backend/middlewares/auth.js`

### 1. Duplicidad del código
El secreto JWT está copiado literalmente en dos archivos:
```javascript
// backend/controllers/usuarios.controller.js
const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto';
// backend/middlewares/auth.js
const JWT_SECRET = process.env.JWT_SECRET || 'supersecreto';
```
El decodificado del payload del JWT también está duplicado entre `authService.js` (`isTokenValid`) y `useAuth.js` (`checkAuth`), ambos con `JSON.parse(atob(token.split('.')[1]))`.

**Propuesta:** centralizar en `backend/config/jwt.config.js` y `frontend/src/utils/jwt.js` (`decodeJWT(token)`).

### 2. Comentarios
`useAuth.js` tiene un comentario desactualizado respecto al código real:
```javascript
// Podrías decodificar el token para obtener más info del usuario
// Por ahora solo verificamos que existe el token y es válido
```
El código, dos líneas abajo, sí decodifica el token — el comentario ya no describe la realidad.

### 3. Fail Fast
❌ Inconsistencia entre `register()` (valida todo antes de tocar la BD, RF-01) y `login()`, que **no valida nada**:
```javascript
login: async (email, password) => {
  const usuario = await Usuario.findOne({ email });   // sin validar antes
  ...
  const ok = await bcrypt.compare(password, usuario.passwordHash);  // password podría ser undefined
```
Propuesta: agregar guardas explícitas de `email`/`password` antes de consultar la BD.

### 4. Nombres de variables
✅ Correcto. Mejora menor: `ok` → `contraseñaValida` para mantener consistencia con nombres en español del resto del archivo.

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
⚠️ Mismo caso de RF-01: `JWT_SECRET` es constante de módulo, pero duplicada en dos archivos — el riesgo real es la falta de centralización, no la naturaleza "global" de la variable.

### 7. Valores de retorno
❌ `LoginPage.jsx` deja un `console.log` de depuración que expone la URL de la API en producción:
```javascript
console.log("Intento de login. API URL:", process.env.REACT_APP_API_URL);
```

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ `JWT_SECRET` duplicado + decodificación de JWT duplicada |
| Comentarios | ⚠️ Comentario desactualizado en `useAuth.js` |
| Fail Fast | ❌ `login()` no valida `email`/`password` antes de tocar BD/bcrypt |
| Nombres de variables | ✅ Correcto (mejora menor) |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ⚠️ Constante duplicada, no centralizada |
| Valores de retorno | ❌ `console.log` con datos de configuración en producción |

---

# RF-03 — Recuperación de contraseña (Autenticación)

**Archivos:** `backend/services/usuarios.service.js` (`forgotPassword`, `verifyResetToken`, `resetPassword`, `createMailTransporter`) · `backend/controllers/usuarios.controller.js` · `backend/database/usuario.model.js`

### 1. Duplicidad del código
El bloque de "buscar usuario por token válido" está copiado literal entre `verifyResetToken` y `resetPassword`:
```javascript
const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
const usuario = await Usuario.findOne({
  resetPasswordToken,
  resetPasswordExpires: { $gt: Date.now() },
});
if (!usuario) throw new Error('Token inválido o expirado');
```
El envío de email prueba 3 proveedores (Brevo, Resend, Gmail SMTP) con la misma estructura try/catch/console.log repetida 3 veces.

**Propuesta:** extraer `buscarUsuarioPorTokenValido(token)` y refactorizar los 3 proveedores como una lista de estrategias iterable.

### 2. Comentarios
❌ Numeración de comentarios desactualizada, evidencia de mantenimiento descuidado:
```javascript
// 1. Intentar con Brevo (...)
// 2. Intentar con Resend (...)
// 2. Fallback a Gmail SMTP (...)   ← ¡debería decir "3."!
```

### 3. Fail Fast
✅ `resetPassword()` valida `token` y `newPassword` (con longitud mínima) antes de tocar la BD.
❌ `forgotPassword()`, si fallan los 3 proveedores de email, **no falla**: enmascara el error como éxito con un link de recuperación en texto plano:
```javascript
} catch (error) {
  console.error('Error al enviar email (activando fallback amigable):', error.message);
  return { message: `Simulación activa (...)`, devResetUrl: resetURL };
}
```

### 4. Nombres de variables
⚠️ Las variables de captura de error en los 3 bloques `catch` no siguen una convención uniforme (`brevoError`, `resendError`, `error` genérico).

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
❌ `process.env.EMAIL_USER` se lee en 4 lugares distintos del mismo archivo, cada uno con un fallback hardcodeado **distinto**:
```javascript
user: process.env.EMAIL_USER || 'tu-email@gmail.com'
email: process.env.EMAIL_USER || 'sebastianarce2010@gmail.com'
from: process.env.EMAIL_USER || 'noreply@financeflow.com'
```
Propuesta: centralizar en `backend/config/email.config.js`, idealmente sin fallback (Fail Fast si falta en producción).

### 7. Valores de retorno
❌ `forgotPassword()` tiene más de 10 `console.log`/`console.warn`/`console.error`, incluyendo uno que imprime estado de credenciales y otro que imprime **el link de reseteo de contraseña en texto plano** en los logs del servidor.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Búsqueda de token duplicada; 3 proveedores de email casi idénticos |
| Comentarios | ❌ Numeración desactualizada (`// 2.` repetido) |
| Fail Fast | ⚠️ `resetPassword` correcto; `forgotPassword` enmascara fallos de SMTP |
| Nombres de variables | ⚠️ Variables de `catch` inconsistentes |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ❌ 3 fallbacks distintos para `EMAIL_USER` |
| Valores de retorno | ❌ +10 `console.log`, incluyendo datos sensibles |

---

# RF-04 — Registrar movimiento (Movimientos)

**Archivos:** `backend/controllers/movimientos.controller.js` (`crearMovimiento`) · `backend/services/movimientos.service.js` (`crearMovimiento`) · `backend/database/movimiento.model.js` · `frontend/src/pages/MovimientoFormPage.jsx`

### 1. Duplicidad del código
`isFechaCerrada()` del frontend recalcula la diferencia de meses con el mismo patrón `y1, m1, y2, m2` ya visto en `DashboardPage.jsx` y `backend/services/cierres.service.js` — **tercera copia** de la misma lógica:
```javascript
const [y1, m1] = mes.split('-').map(Number);
const [y2, m2] = currentPeriodo.split('-').map(Number);
const diferenciaMeses = (y2 - y1) * 12 + (m2 - m1);
```

### 2. Comentarios
⚠️ El bloque de "Continuous Learning" (sincronización con ML en segundo plano) se documenta como "transparente" pero no explica para quién ni qué pasa si falla repetidamente; su `catch` se llama literalmente `'Silent ML Training failed'`.

### 3. Fail Fast — ⚠️ bug funcional real
❌ El frontend **sí envía** `descripcion`, pero el backend la descarta silenciosamente:
```javascript
// MovimientoFormPage.jsx — se envía
await createMovimiento({ ..., descripcion: descripcion.trim(), ... });

// movimientos.service.js — crearMovimiento() nunca la lee
const movimiento = new Movimiento({
  tipo: data.tipo, nombre: data.nombre.trim(), monto: data.monto,
  categoria: data.categoria.trim(), userId: data.userId, fecha: ...,
  estado: data.estado || 'activo', esRecurrente: !!data.esRecurrente,
  creadoEn: new Date(), actualizadoEn: new Date(),
  // ← data.descripcion nunca se asigna
});

// movimiento.model.js — el schema ni siquiera tiene el campo
```
Como Mongoose ignora propiedades no declaradas en el `Schema`, ningún error se lanza — el dato se pierde para siempre sin que nada lo detecte, aunque `IngresosPage.jsx`, `EgresosPage.jsx` y `DashboardPage.jsx` sí intentan mostrar `m.descripcion`.

**Propuesta:**
```javascript
// movimiento.model.js
descripcion: { type: String, trim: true, default: '' },

// movimientos.service.js
descripcion: data.descripcion ? data.descripcion.trim() : '',
```
*(El resto de `crearMovimiento` — validación de nombre, tipo, monto, categoría, fecha futura, período cerrado — es un buen ejemplo de Fail Fast.)*

### 4. Nombres de variables
✅ `categoriaFinal`, `esFechaSeleccionadaCerrada` claros. ❌ `y1, m1, y2, m2` repetidos (tercer archivo con este problema).

### 5. Convenciones / Indentación
❌ `movimiento.model.js` usa tabs; `MovimientoFormPage.jsx`/`movimientos.service.js` usan 2 espacios.

### 6. Variables globales
✅ Sin hallazgos.

### 7. Valores de retorno
⚠️ Los `catch` del sync de ML usan `console.warn` en vez de logger centralizado o manejo estructurado.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Tercera copia de `y1,m1,y2,m2` |
| Comentarios | ⚠️ Fallo silencioso del sync de ML no explicado |
| Fail Fast | ❌ **Bug real:** `descripcion` se pierde silenciosamente |
| Nombres de variables | ⚠️ `y1,m1,y2,m2` |
| Convenciones/indentación | ❌ Tabs en el modelo |
| Variables globales | ✅ Sin hallazgos |
| Valores de retorno | ⚠️ `console.warn` disperso |

---

# RF-05 — Extracción OCR de comprobantes (Movimientos)

**Archivos:** `backend/services/ocr.service.js` (`analizarComprobante`) · `backend/controllers/movimientos.controller.js` · `frontend/src/hooks/useImageToMovimiento.js`

### 1. Duplicidad del código
Dos mecanismos de timeout para la misma llamada, con el mismo número mágico:
```javascript
const TIMEOUT_MS = 20000;
const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);       // Timeout #1
const timeoutPromise = new Promise((_, reject) => {
  setTimeout(() => reject(new Error('TIMEOUT_OCR: ... (20s) ...')), TIMEOUT_MS);  // Timeout #2, redundante
});
```
El frontend construye el mismo objeto `result` dos veces, con nombres de campo distintos según el proveedor (`res.data.nombre` vs `data.descripcion`; `res.data.categoria` vs `data.categoria_ml`).

**Propuesta:** un solo timeout vía `AbortController`; extraer `normalizarResultadoOcr(data, {nombreField, categoriaField})` reutilizable.

### 2. Comentarios
⚠️ Los comentarios numeran los proveedores (`// 1. Gemini`, `// 2. Fallback ML`) pero no explican la condición exacta que dispara el fallback (`response.ok === true` con `success: false` también lo activa, de forma implícita).

### 3. Fail Fast
✅ `analizarComprobante()` valida `apiKey` antes de construir el prompt o llamar a la IA.
⚠️ El frontend nunca informa cuál proveedor respondió realmente — una degradación de calidad (fallback ML) queda invisible para el usuario.

### 4. Nombres de variables
⚠️ El mismo concepto de negocio (categoría detectada) tiene nombres distintos según el proveedor (`categoria` vs `categoria_ml`), rompiendo "un propósito, un nombre".

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
❌ URLs de producción hardcodeadas como fallback en el frontend:
```javascript
const API_BASE = process.env.REACT_APP_API_URL || 'https://financeflow-backend-4fbw.onrender.com';
const ML_URL = process.env.REACT_APP_ML_URL || 'https://financeflow-ml.onrender.com';
```

### 7. Valores de retorno
✅ El backend retorna un objeto limpio sin mezclar logs en la respuesta. ⚠️ `console.warn`/`console.error` en vez de logger central.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Doble timeout; construcción de `result` duplicada por proveedor |
| Comentarios | ⚠️ Falta explicar la condición del fallback |
| Fail Fast | ✅ Backend correcto; ⚠️ frontend no distingue proveedor |
| Nombres de variables | ⚠️ `categoria` vs `categoria_ml` |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ❌ URLs de producción hardcodeadas |
| Valores de retorno | ⚠️ `console.*` disperso |

---

# RF-06 — Categorías dinámicas (Movimientos)

**Archivos:** `frontend/src/pages/MovimientoFormPage.jsx` (estado `categorias`, `sortCategorias`, selectores)

### 1. Duplicidad del código
Las listas de categorías por defecto están escritas dos veces, con diferencias sutiles:
```javascript
// valor inicial
const [categorias, setCategorias] = useState({
  ingreso: ['Sueldo', 'Freelance', 'Ventas', 'Otros'],
  egreso: ['Comida', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud', 'Otros']
});
// dentro de fetchUserCategories(), sin 'Otros'
setCategorias({
  ingreso: sortCategorias(conteoIngreso, ['Sueldo', 'Freelance', 'Ventas']),
  egreso: sortCategorias(conteoEgreso, ['Comida', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud'])
});
```

### 2. Comentarios
⚠️ `sortCategorias` tiene 3 responsabilidades (ordenar, completar con defaults, limitar+forzar "Otros" al final) sin JSDoc que resuma el contrato.

### 3. Fail Fast — bug de estado encontrado
❌ Al cambiar `tipo`, solo se limpia `categoria`, no `categoriaPersonalizada` ni `mostrarCategoriaPersonalizada`:
```javascript
<select value={tipo} onChange={e => {setTipo(e.target.value); setCategoria('');}} ...>
```
Reproducible: Egreso → "Otros" → escribir texto personalizado → cambiar a Ingreso. El campo de texto personalizado queda visible con texto obsoleto para el tipo equivocado. `handleSubmit` sí detecta la categoría vacía y bloquea el envío, pero la UI queda visualmente inconsistente.

**Propuesta:**
```javascript
onChange={e => {
  setTipo(e.target.value);
  setCategoria('');
  setCategoriaPersonalizada('');
  setMostrarCategoriaPersonalizada(false);
}}
```

### 4. Nombres de variables
✅ Correcto: `categoria`, `categoriaPersonalizada`, `conteoIngreso`, `sortedByFreq`.

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
✅ Sin hallazgos.

### 7. Valores de retorno
⚠️ `catch (err) { console.error("Error al cargar categorías del usuario:", err); }` — el usuario nunca se entera de que sus categorías frecuentes no cargaron; queda en silencio total.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Listas de categorías por defecto duplicadas |
| Comentarios | ⚠️ `sortCategorias` sin JSDoc |
| Fail Fast | ❌ **Bug real:** cambiar `tipo` deja UI de categoría personalizada inconsistente |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ✅ Sin hallazgos |
| Valores de retorno | ⚠️ `console.error` silencioso |

---

# RF-07 — Visualizar lista de movimientos activos/inactivos (Movimientos)

**Archivos:** `backend/controllers/movimientos.controller.js` (`listarMovimientos`) · `backend/services/movimientos.service.js` (`listarMovimientos`) · `frontend/src/hooks/useMovimientos.js` · `IngresosPage.jsx` · `EgresosPage.jsx` · `DashboardPage.jsx`

### 1. Duplicidad del código
La indicación visual de "inactivo" está implementada 3 veces con valores distintos:
```javascript
// IngresosPage.jsx / EgresosPage.jsx
`${ingreso.estado === 'inactivo' ? 'opacity-60' : ''}`
{ingreso.estado === 'activo' ? '✅ Activo' : '⏸️ Inactivo'}

// DashboardPage.jsx — valores distintos
`${m.estado === 'inactivo' ? 'opacity-50 bg-gray-50' : ''}`
<span className="text-gray-400 text-xs">Inactivo</span>   // sin emoji, sin "Activo" explícito
```

**Propuesta:** extraer `<EstadoMovimientoBadge estado={m.estado} />` y `filaInactivaClassName(estado)` compartidos.

### 2. Comentarios
❌ El comentario de `listarMovimientos()` no advierte, en el punto donde se lee primero (el controlador), que la función también **escribe** en la BD (genera ingresos constantes automáticamente).

### 3. Fail Fast
❌ `listarMovimientos()` mezcla lectura con escritura oculta (genera y guarda ingresos constantes recurrentes dentro de un método de "listar"), sin protección de condición de carrera:
```javascript
listarMovimientos: async (userId) => {
  let movimientos = await Movimiento.find({ userId }).sort({ creadoEn: -1 });
  try {
    // ... genera y GUARDA movimientos recurrentes automáticamente ...
    await nuevoMov.save();
  } catch (e) { console.error(...); }
  return movimientos;
},
```
❌ El hook `useMovimientos` **no expone `refetch()`**, solo carga una vez al montar (`useEffect(..., [])`) — esto explica por qué el equipo recurrió a `window.location.reload()` en otras pantallas.

**Propuesta:**
```javascript
export function useMovimientos() {
  const [movimientos, setMovimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchMovimientos = useCallback(() => {
    setLoading(true);
    return getMovimientos().then(setMovimientos).catch(setError).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetchMovimientos(); }, [fetchMovimientos]);
  return { movimientos, loading, error, refetch: fetchMovimientos };
}
```

### 4. Nombres de variables
✅ Correcto: `movimientos`, `recurrentes`, `yaExisteEsteMes`, `nuevoMov`.

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
✅ Sin hallazgos.

### 7. Valores de retorno
✅ `useMovimientos` usa `.then(setMovimientos).catch(setError)` correctamente (actualiza estado, no imprime). ⚠️ El `catch` de generación automática en el backend usa `console.error` en vez de manejo estructurado.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Indicador visual triplicado con valores distintos |
| Comentarios | ❌ Efecto secundario de escritura no documentado donde se ve primero |
| Fail Fast | ❌ Lectura con escritura oculta; hook sin `refetch()` |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ✅ Sin hallazgos |
| Valores de retorno | ✅ Buen patrón en el hook; ⚠️ `console.error` en el backend |

---

# RF-08 — Desactivar movimiento / borrado lógico (Movimientos)

**Archivos:** `backend/controllers/movimientos.controller.js` (`inhabilitarMovimiento`) · `backend/services/movimientos.service.js` (`inhabilitarMovimiento`) · `IngresosPage.jsx` · `EgresosPage.jsx` · `DashboardPage.jsx` · `ReportesPage.jsx` · `movimientosService.js` · `movimientos-adapter.js`

### 1. Duplicidad del código
La regla de negocio "excluir inactivos del balance" está reimplementada **4 veces**, con un fallback inconsistente:
```javascript
// DashboardPage.jsx — sin fallback
const ingresos = activosFiltrados.filter(m => m.tipo === 'ingreso').reduce((acc, m) => acc + m.monto, 0);

// IngresosPage.jsx / EgresosPage.jsx / ReportesPage.jsx — con fallback
const totalIngresos = ingresosActivos.reduce((sum, m) => sum + (m.monto || 0), 0);
```
Si `monto` fuera `null`/`undefined`, el Dashboard mostraría `NaN` mientras las otras 3 pantallas mostrarían `0` — comportamiento inconsistente ante el mismo dato.

**Propuesta:**
```javascript
// frontend/src/utils/balance.js
export function calcularBalance(movimientos) {
  const activos = movimientos.filter((m) => m.estado === 'activo');
  const ingresos = activos.filter((m) => m.tipo === 'ingreso').reduce((sum, m) => sum + (m.monto || 0), 0);
  const egresos = activos.filter((m) => m.tipo === 'egreso').reduce((sum, m) => sum + (m.monto || 0), 0);
  return { activos, ingresos, egresos, balance: ingresos - egresos };
}
```

### 2. Comentarios
✅ Sin hallazgos nuevos.

### 3. Fail Fast
✅ `inhabilitarMovimiento()` en el backend valida existencia del movimiento y período cerrado **antes** de mutar — buen ejemplo a mantener.

### 4. Nombres de variables
✅ Correcto: `existingMovimiento`, `isPlanificado`, `isClosed`.

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
✅ Sin hallazgos.

### 7. Valores de retorno
❌ El antipatrón `window.location.reload()` (ya visto) es exactamente un problema de "no optimizar el valor de retorno del flujo": en vez de actualizar estado con lo que retorna la API, se descarta todo el estado de React. Con `refetch()` (propuesto en RF-07) se resuelve:
```javascript
await inhabilitarMovimiento(id);
setFeedback('✅ Ingreso desactivado exitosamente');
await refetch();   // en vez de window.location.reload()
```
⚠️ `movimientosService.js` repite el patrón `console.error` + relanzar ya visto en RF-01/RF-02.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Regla de balance reimplementada 4 veces, fallback inconsistente |
| Comentarios | ✅ Sin hallazgos nuevos |
| Fail Fast | ✅ Backend valida antes de mutar |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ✅ Sin hallazgos |
| Valores de retorno | ❌ `console.error` redundante (resuelto con `refetch()` de RF-07) |

---

# RF-09 — Tarjetas de resumen del Dashboard (Dashboard)

**Archivos:** `frontend/src/pages/DashboardPage.jsx` (líneas 414-456) · `frontend/src/utils/currency.js`

### 1. Duplicidad del código
Las 4 tarjetas de resumen (Ingresos, Egresos, Balance, Movimientos) son estructuralmente idénticas pero están escritas 4 veces en JSX, repitiendo el mismo layout Tailwind.

**Propuesta:** extraer `<SummaryCard label value icon gradientClass />` reutilizable.

### 2. Comentarios
✅ Sin hallazgos: los `className`/textos son autoexplicativos.

### 3. Fail Fast
❌ Las tarjetas muestran `ingresos.toLocaleString()`/`egresos.toLocaleString()`/`balance.toLocaleString()` sin validación. Si `ingresos`/`egresos` fueran `NaN` (riesgo heredado de RF-08, `m.monto` sin `|| 0`), la tarjeta mostraría literalmente **"S/NaN"** sin ningún aviso — se resuelve automáticamente al centralizar `calcularBalance()`.

### 4. Nombres de variables
✅ Correcto: `ingresos`, `egresos`, `balance`, `activosFiltrados`.

### 5. Convenciones / Indentación
✅ Sin hallazgos nuevos.

### 6. Variables globales
⚠️ `currencySymbol` viene de `localStorage` + evento `window.dispatchEvent(new Event('currency_changed'))`, pero está **bien encapsulado** detrás de `getCurrencySymbol()`/`setCurrencySymbol()` — buen ejemplo de uso prudente de estado global.

### 7. Valores de retorno
✅ Sin hallazgos.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ 4 tarjetas con JSX idéntico copiado a mano |
| Comentarios | ✅ Sin hallazgos |
| Fail Fast | ❌ Sin guarda contra `NaN` (heredado de RF-08) |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ✅ Sin hallazgos nuevos |
| Variables globales | ⚠️ Bien encapsulado (buen ejemplo) |
| Valores de retorno | ✅ Sin hallazgos |

---

# RF-10 — Tabla de movimientos recientes en el Dashboard (Dashboard)

**Archivos:** `frontend/src/pages/DashboardPage.jsx` (`handleInhabilitar`, líneas 131-144 y 519-610)

### 1. Duplicidad del código
Tercera aparición de `window.location.reload()` (ya visto en RF-08, Ingresos/Egresos). La indicación de "inactivo" se repite celda por celda (nombre, monto, categoría), cada una con su propia condición, en vez de un solo estilo a nivel de fila.

### 2. Comentarios — hallazgo destacado
❌ Un comentario dice literalmente lo contrario de lo que hace el código, en la línea siguiente:
```javascript
// Actualizar la lista sin recargar la página
window.location.reload();
```

### 3. Fail Fast — bug nuevo encontrado
❌ Clase de Tailwind inexistente que falla en silencio (no genera CSS, no lanza error):
```jsx
? 'bg-gray-100 text-gray-405 cursor-not-allowed border border-gray-200'
```
La escala de Tailwind salta de 100 en 100 (`gray-400`, `gray-500`...); `gray-405` no existe.

**Propuesta:**
```javascript
await inhabilitarMovimiento(id);
setFeedback('✅ Movimiento desactivado correctamente');
await refetch();   // en vez de window.location.reload()
```
```jsx
: 'bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-200'
```

### 4. Nombres de variables
✅ Correcto: `actualizando`, `esMesFiltroCerrado`, `handleInhabilitar`.

### 5. Convenciones / Indentación
⚠️ No hay validación automática (linter) de clases Tailwind que hubiera detectado el typo del punto 3.

### 6. Variables globales
✅ Sin hallazgos.

### 7. Valores de retorno
❌ `window.location.reload()` descarta todo el estado de React (filtros, scroll) para forzar una relectura completa — el mismo antipatrón visto en RF-08, ahora en su tercera variante.

| Punto del checklist | Estado |
| --- | --- |
| Duplicidad | ❌ Tercera aparición de `window.location.reload()`; indicador repetido celda por celda |
| Comentarios | ❌ Comentario que dice lo contrario de lo que hace el código |
| Fail Fast | ❌ Bug nuevo: clase Tailwind inexistente (`text-gray-405`) |
| Nombres de variables | ✅ Correcto |
| Convenciones/indentación | ⚠️ Sin validación automática de clases Tailwind |
| Variables globales | ✅ Sin hallazgos |
| Valores de retorno | ❌ Recarga completa de página en vez de actualizar estado |

---

## 2. HALLAZGOS TRANSVERSALES (que se repiten entre varios requerimientos)

| Hallazgo transversal | Requerimientos donde aparece | Causa raíz |
| --- | --- | --- |
| Cálculo de diferencia de meses (`y1,m1,y2,m2`) duplicado | RF-04, RF-09/RF-10 (Dashboard), `cierres.service.js` (backend) | Falta una función `diferenciaEnMeses()` compartida |
| `window.location.reload()` en vez de refrescar estado | RF-08 (Ingresos, Egresos), RF-10 (Dashboard) | El hook `useMovimientos` (RF-07) no expone `refetch()` |
| Regla "excluir inactivos del balance" reimplementada | RF-08, RF-09, RF-10, Reportes | Falta un `calcularBalance(movimientos)` centralizado |
| Indicador visual de "inactivo" con estilos distintos | RF-07, RF-08, RF-10 | Falta un componente `<EstadoMovimientoBadge>` compartido |
| `console.log`/`console.error`/`console.warn` dispersos | RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07, RF-08 | No se usa el `logger` central del proyecto (`utils/logger.js`) de forma consistente |
| Indentación con tabs vs. 2 espacios | RF-01 (`usuario.model.js`), RF-04 (`movimiento.model.js`) | Falta `.editorconfig`/ESLint aplicado a la carpeta `database/` |
| Fallbacks hardcodeados inconsistentes para variables de entorno | RF-03 (`EMAIL_USER`), RF-05 (URLs de producción) | Falta un módulo único de configuración con Fail Fast si falta el `.env` |

---

## 3. CONCLUSIONES Y RECOMENDACIONES FINALES

1. **Los 10 requerimientos comparten deuda técnica común**, no aislada: la mayoría de los hallazgos no son errores puntuales de un archivo, sino la misma regla de negocio (cálculo de balance, indicador de estado, diferencia de meses, refresco de datos) reimplementada de forma independiente en 2 a 4 lugares distintos.
2. **Refactorización prioritaria (por impacto):**
   - Agregar `descripcion` al `Movimiento.model.js` y al servicio de creación (RF-04) — es el único hallazgo que implica **pérdida real de datos**.
   - Agregar `refetch()` a `useMovimientos` y eliminar los 3 `window.location.reload()` (RF-07, RF-08, RF-10).
   - Centralizar `calcularBalance()`, `diferenciaEnMeses()` y `<EstadoMovimientoBadge>` (RF-04, RF-08, RF-09, RF-10).
   - Conectar el middleware Zod ya existente a la ruta de registro (RF-01).
   - Reemplazar todos los `console.*` por el `logger` central del proyecto (transversal a 8 de los 10 requerimientos).
3. **Buenas prácticas ya presentes que deben mantenerse como plantilla:** la validación *Fail Fast* de `crearMovimiento()` (RF-04) e `inhabilitarMovimiento()` (RF-08) en el backend, y el patrón de actualización de estado (sin `console.log`) en `useMovimientos` (RF-07), son los ejemplos más sólidos del proyecto y deberían replicarse en el resto de los servicios.

---

*Reporte elaborado conforme a las pautas de revisión de software de la EPIS - Universidad Privada de Tacna, sobre la base del repositorio KrCrimson/FinanceFlow (rama `main`) y el SRS v2.0 (G03-FinanceFlow-FD03).*
