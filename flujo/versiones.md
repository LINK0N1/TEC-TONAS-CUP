# Versiones del flujo

| Pieza | Versión | Dónde se consulta |
|---|---|---|
| Runtime de Apps Script | V8 | `appsscript.json` → `runtimeVersion` |
| Zona horaria del proyecto | America/Mexico_City | `appsscript.json` → `timeZone` |
| clasp | ____ | `clasp --version` |
| Node.js (solo pruebas) | ____ | `node --version` |
| Google Forms, Sheets y Gmail | Servicios integrados de Apps Script (sin número de versión) | Editor ▸ Servicios |

## Cómo se mantiene igual a lo que corre
```bash
clasp login                       # una vez por computadora
clasp clone <ID del script> --rootDir flujo
# después de cada cambio en el editor de Apps Script:
clasp pull
git add flujo && git commit -m "Sincroniza flujo con Apps Script"
```
`.clasp.json` y `.clasprc.json` guardan el id y las credenciales: están en `.gitignore` y nunca se suben.
