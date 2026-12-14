# 🔧 Scripts del repositorio

Herramientas que el repositorio usa para **proteger y preparar los despliegues**.

| Script | Para qué sirve | Cómo se usa |
|---|---|---|
| `secret-scan.js` | Detector de secretos: bloquea archivos `.env`, comprimidos, llaves y claves con formato conocido (Mongo, Google, Culqi, Brevo, Sentry…) | Corre solo en los *hooks* de Git; manual: `node scripts/secret-scan.js --all` |
| `deploy-preflight.js` | Revisa antes de publicar que el entorno, las dependencias y la configuración de producción estén completos | `node scripts/deploy-preflight.js` |

## Activar los hooks (una vez por clon)

```bash
git config core.hooksPath .githooks
```

- `pre-commit` revisa lo que se va a guardar (`--staged`).
- `pre-push` revisa lo que se va a subir (`--push`).

Si una ruta contiene un valor de ejemplo ya revisado, se permite en [`.secretscan-allow`](../.secretscan-allow).

## Más detalle

- Despliegue: [`documentacion/03-despliegue-y-operacion/`](../documentacion/03-despliegue-y-operacion/MANUAL_DESPLIEGUE.md)
- Seguridad: [`documentacion/04-seguridad-y-legal/`](../documentacion/04-seguridad-y-legal/AUDITORIA_SEGURIDAD.md)
