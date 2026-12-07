# LIGA 360 · Automatización de una liga de fútbol amateur

**Materia:** SCC-1007 Automatiza tu Tec · **Proyecto integrador, caso 30 (liga de fútbol amateur)**
**Equipo:** *(nombre 1: Amaury Alí Tristán Córdova, 24660188)* · *(nombre 2: Brauni Alexander Soto Cordova, control)*
**Video de 2 minutos:** *(liga aquí)*

## Empresa
Liga de fútbol amateur (ficticia) con 10 equipos de 22 jugadores, una cancha y partidos los lunes, miércoles y viernes. Los datos del proyecto son todos simulados.

## Proceso que se automatiza
Después de cada partido, el encargado captura goles y tarjetas. A partir de eso, **sin que nadie calcule ni envíe nada a mano**, el sistema:
1. valida y guarda el resultado;
2. calcula la tabla de posiciones y la de goleo;
3. aplica sanciones (5 amarillas = 1 partido, roja directa = 1 partido);
4. al completarse la jornada, prepara y envía por correo a cada delegado su resultado, la clasificación, su próximo rival con día y horario, y sus sanciones.

Además corre sola una **recuperación cada domingo a las 21:00** (hora de la Ciudad de México).

## Cómo está hecho (resumen)
| Parte | Qué es |
|---|---|
| **Registro** (administrador) | App con inicio de sesión por clave compartida: versión **Windows** (Python + CustomTkinter) y versión **Android** (Python + Flet). Es la misma aplicación con la misma función y los mismos webhooks; solo cambia la plataforma. |
| **Consulta** (aficionados) | App móvil Android (Python + Flet), pública y de solo lectura: partidos, tabla, goleo y sanciones. |
| **Automatización** | 4 workflows en **n8n Cloud**: WF-01 registro, WF-02 consulta, WF-03 motor deportivo, WF-04 notificaciones. |
| **Base de datos** | Google Sheets (12 pestañas). Las apps **no** escriben directo en la hoja: todo pasa por n8n. |
| **Correo** | Gmail con OAuth2, desde n8n. |

Diagrama: [`evidencias/Diagrama_de la automatizacion.png`](evidencias/) y, con más detalle, [`6-flujo.md`](6-flujo.md).

## Sobre la interfaz
En el documento del caso se pedía no usar páginas web ni interfaces innecesarias. Lo platicamos con el profesor y nos aclaró que **sí se puede usar una interfaz; lo que no quiere es HTML**. Para este proyecto la interfaz sí es necesaria: sin ella el proceso no podría ser usable, porque capturar goles y tarjetas por jugador directamente en una hoja es difícil y propenso a errores, y los resultados, la tabla y las sanciones no se podrían apreciar. Por eso decidimos usar **aplicaciones móviles** (y una de escritorio) para registrar y para consultar. Ninguna es una página web.

## Estructura del repositorio
```
README.md            esta hoja
2-negocio.md         Misión 2 · el negocio
3-requisitos.md      Misión 3 · requisitos
4-planos.md          Misión 4 · casos de uso, clases y trazabilidad
5-herramientas.md    Misión 5 · comparación y ficha del stack
6-flujo.md           Misión 6 · flujo de la automatización y prueba de funcionamiento
7-calidad.md         Misión 7 · indicadores, pruebas y revisión de código
/flujo               los 4 workflows de n8n exportados (.json)
/apps                código de las apps de consulta y de registro (Windows y Android)
/base-de-datos       Liga360_DB.xlsx, el Excel inicial que se importó a Google Sheets
/pruebas             pruebas locales del motor de n8n (node pruebas/wf01.test.js)
/evidencias          capturas de los workflows y el diagrama
```

## Qué se NO sube al repositorio
Las claves (`X-Admin-Key`, credenciales de Google y de Gmail), los `.exe`/`.apk` compilados (se entregan aparte) y las carpetas `.venv`, `build` y `dist`. Los JSON de n8n traen el ID de la hoja y *referencias* a credenciales, pero no sus valores.

## Cómo se ejecuta
- **Consulta:** abrir la app en Android, sin clave.
- **Registro:** abrir la app, escribir la clave de administrador, elegir el partido, capturar goles y tarjetas y pulsar Guardar.
- **Automatización:** no requiere intervención. WF-01 se activa al guardar, y al completarse la jornada llama a WF-03 y este a WF-04. Si algo falla, WF-03 se ejecuta solo el domingo a las 21:00.
