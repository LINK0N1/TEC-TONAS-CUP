# Misión 5 · Las herramientas

## Comparación de 3 opciones
Calificaciones de 1 a 5 (propuesta del equipo). Las tres opciones salen del catálogo de la guía.

| Criterio | Peso | A · Google Apps Script + Forms + Sheets | B · Python + GitHub Actions | C · n8n Cloud (prueba) |
|---|---|---|---|---|
| Cumple la restricción del caso (5 amarillas = 1 partido) | 3 | 5 | 5 | 4 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 | 5 | 5 |
| Tiene el disparador que necesito (formulario del domingo y reloj semanal) | 3 | 5 | 2 | 5 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 | 4 | 3 |
| Es gratis o su versión de prueba alcanza | 1 | 5 | 5 | 1 |
| Se puede exportar y guardar en el repositorio | 1 | 4 | 5 | 4 |
| *Propio del caso:* el delegado recibe el correo sin que nadie haga nada después de capturar | 3 | 5 | 2 | 5 |
| **Total ponderado** | | **77** | **60** | **68** |

- **A (elegida):** el formulario dispara el script al instante, Sheets guarda los datos y Gmail envía los correos, todo con una cuenta gratuita. La guía la recomienda para el caso 30.
- **B:** buena para la lógica, pero GitHub Actions no tiene un disparador «al enviar el formulario»: habría que revisar la hoja cada pocos minutos y conectar Google con credenciales extra.
- **C:** fue nuestra primera versión. Funciona, pero la prueba gratuita dura 14 días, la guía no la lista para el caso 30 y la captura con apps propias no está permitida.

## Ficha del stack
Una fila por cada pieza del repositorio. «Tipo» usa solo las opciones de la guía. Cada versión se consultó en la herramienta indicada en la última columna.

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué | Dónde se consultó |
|---|---|---|---|---|---|
| JavaScript (motor V8 de Apps Script) | Lenguaje de programación | `V8` | Toda la lógica: calendario, validación, tabla, goleo, sanciones y textos de los correos. | Python: obligaba a usar GitHub Actions, sin disparador de formulario. | `flujo/appsscript.json` → `runtimeVersion` |
| Google Apps Script | Herramienta sin código | Proyecto con runtime `V8`, zona `America/Mexico_City` *(Apps Script no publica número de versión)* | Corre el código en la nube y da los activadores (al enviar el formulario y domingo 21:00). | n8n Cloud: prueba de 14 días. | `flujo/appsscript.json` |
| Google Forms | Servicio o API | Servicio `FormApp` de Apps Script *(sin número de versión)* | Disparador: el formulario «Resultado de partido» que llena el administrador. | Formulario de n8n: dependía de la prueba de n8n. | Editor de Apps Script ▸ Servicios |
| Google Sheets | Servicio o API | Servicio `SpreadsheetApp` *(sin número de versión)* | Base de datos: Equipos, Jugadores, Partidos, Incidencias y hojas de salida. | SQLite: se borra en Actions y el organizador no lo puede abrir. | Editor de Apps Script ▸ Servicios |
| Gmail (MailApp) | Servicio o API | Servicio `MailApp` *(sin número de versión)*; límite de 100 destinatarios al día en cuenta gratuita | Envía los correos de cierre y los avisos al organizador. | Telegram: los delegados usan correo. | Editor de Apps Script ▸ Servicios |
| clasp | Herramienta sin código | `____` | Baja el código del proyecto a `/flujo` para subirlo con git (`clasp pull`). | Copiar y pegar a mano: no garantiza que el repositorio tenga lo que corre. | `clasp --version` |
| Node.js | Framework | `____` | Solo para correr las pruebas locales (`node pruebas/motor.test.js`); no corre en producción. | Probar solo en el editor: no queda registro reproducible. | `node --version` |
| JSON | Formato de datos | RFC 8259 | Manifiesto `appsscript.json`. | — | — |

> Los dos campos `____` los llena cada quien con el comando de la última columna en su computadora y los copia también en [`flujo/versiones.md`](flujo/versiones.md).

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Cómo se arma el rol de cada jornada | Emparejar por la tabla (1.º contra 10.º), o un calendario fijo todos contra todos | **Calendario fijo por el método del círculo** (`generarCalendario`) | Nadie repite rival y los 45 partidos se juegan; el rol no depende de los resultados. |
| Cómo se capturan goles y tarjetas | Un formulario por cada gol o tarjeta, o uno solo por partido | **Un formulario por partido con listas de dorsales** | Se puede comprobar en el momento que los goleadores sumen el marcador; una jornada son 5 envíos y no decenas. |
| Cómo se evita enviar un correo dos veces | Enviar siempre, o anotar cada envío en una hoja | **Hoja `Avisos` con la clave jornada + equipo + correo** | El respaldo del domingo puede correr las veces que sea sin repetir; un correo que falló se reintenta solo. |

## Reglas de construcción (se revisan en la Misión 7)
- **Un lenguaje:** JavaScript (en Apps Script y en las pruebas con Node.js).
- **Versiones fijadas** en `flujo/appsscript.json` y `flujo/versiones.md`, iguales a esta ficha.
- **Sin lógica repetida:** todo cálculo está una sola vez en `Motor.gs`; la prueba «Sin lógica repetida» lo comprueba.
- **Sin páginas web ni interfaz:** el disparador es un formulario de Google y el resultado llega por correo y hoja de cálculo.
- **El repositorio tiene lo que corre:** `/flujo` se actualiza con `clasp pull` y un commit después de cada cambio.
- **Sin secretos:** el correo del organizador vive en *Propiedades del script*; `.clasp.json` y `.clasprc.json` están en `.gitignore`.
- **Nada que no sepamos explicar:** se quitaron las apps, los workflows de n8n y los ejecutables de la versión anterior.
