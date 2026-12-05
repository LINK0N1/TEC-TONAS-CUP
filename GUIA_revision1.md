# Guía para la Revisión 1 (no va al repositorio)

## A. Armar el disparador en Google (≈ 30-40 min)
1. **Hoja de cálculo:** crea «Liga Caso 30» en Google Sheets con 3 pestañas y estos encabezados en la fila 1:
   - `Equipos`: A **Equipo** · B **Correo delegado** · C **Inscrito**
   - `Partidos`: A **Fecha captura** · B **Jornada** · C **Local** · D **Visitante** · E **Goles local** · F **Goles visitante** · G **Estado**
   - `Errores`: A **Fecha** · B **Origen** · C **Motivo** · D **Datos**
2. **Equipos de prueba (inventados):** pega en `Equipos` desde A2 (ordenados alfabéticamente, como pide la jornada 1):

   | Equipo | Correo delegado | Inscrito |
   |---|---|---|
   | Atlético Barrio | delegado1@ejemplo.com | SI |
   | Bravos FC | delegado2@ejemplo.com | SI |
   | Cometas | delegado3@ejemplo.com | SI |
   | Deportivo Sur | delegado4@ejemplo.com | SI |
   | Estrellas del Valle | delegado5@ejemplo.com | SI |
   | Halcones | delegado6@ejemplo.com | SI |
   | Jaguares | delegado7@ejemplo.com | SI |
   | Leones del Norte | delegado8@ejemplo.com | SI |
   | Rayos | delegado9@ejemplo.com | SI |
   | Titanes | delegado10@ejemplo.com | SI |
3. **Formulario:** en esa hoja, *Herramientas ▸ Crear un formulario nuevo* (o Google Forms y vincular a la hoja). Nómbralo «Resultado de partido». Los títulos de las preguntas deben ser **exactamente**:
   - `Jornada` (respuesta corta)
   - `Equipo local` (respuesta corta o desplegable)
   - `Equipo visitante` (respuesta corta o desplegable)
   - `Goles local` (respuesta corta)
   - `Goles visitante` (respuesta corta)

   Los nombres deben coincidir porque el script los lee por título.
4. **Script:** en la hoja, *Extensiones ▸ Apps Script*. Pega el contenido de `flujo/Code.gs`. En *Configuración del proyecto* activa «Mostrar el archivo de manifiesto» y pega `flujo/appsscript.json`.
5. **Correo del organizador (secreto):** *Configuración del proyecto ▸ Propiedades del script ▸ Agregar propiedad*: nombre `ORGANIZADOR_EMAIL`, valor un correo suyo. No se escribe en el código.
6. **Disparador:** pestaña *Activadores* (reloj) ▸ *Añadir activador*: función `alEnviarResultado`, evento **De la hoja de cálculo ▸ Al enviar el formulario**. Autoriza los permisos.
7. **Probar:** envía el formulario con una captura buena (aparece en `Partidos`) y una mala (aparece en `Errores` y llega el correo).

> Aquí no se pudo probar contra Google (sin acceso desde este entorno). La lógica de validación sí se probó (`node pruebas/validacion.test.js`: 10/10). Si el activador falla, revisa *Ejecuciones* en Apps Script: ahí sale el error exacto.

## B. Subirlo al repositorio (cada uno con sus commits)
- `2-negocio.md`, `3-requisitos.md`, `5-herramientas.md` y `00-reglas-y-supuestos.md` en la raíz.
- `flujo/Code.gs` y `flujo/appsscript.json`; `pruebas/validacion.test.js`.
- Con clasp: `clasp login`, `clasp clone <ID del script>` y `git commit`. **`.clasp.json` y `.clasprc.json` en `.gitignore`** (guardan credenciales).
- Mueve en el tablero las tareas de Misión 2, 3 y 5 a *Hecho* y la del disparador a *En proceso*.

## C. Antes de entrar a la revisión (5 min)
- [ ] Llenaron en la ficha las versiones reales (clasp: `clasp --version`; el resto se ve en la herramienta).
- [ ] Reemplazaron las calificaciones de la matriz por las que ustedes defienden.
- [ ] Cada uno puede explicar: por qué Apps Script y no Python o Make; qué es el activador «al enviar formulario»; qué hace `validarResultado` y por qué es una función aparte; por qué el correo va en Propiedades del script.
- [ ] Horario de 5 minutos pactado por Telegram con el docente y anotado en el tablero.

## D. Guion de 5 minutos (se muestra, no se lee)
1. **Repositorio y tablero** (30 s): hitos, issues por misión, commits de cada quien.
2. **Negocio** (45 s): lienzo y fórmula del ahorro.
3. **Requisitos** (60 s): muestra RF5, la restricción de las 5 amarillas, con su «se cumple si…».
4. **Herramientas** (90 s): matriz, ficha del stack y una decisión de diseño.
5. **Disparador funcionando** (90 s): envías el formulario con un resultado y se ve en `Partidos`; envías uno con error y se ve en `Errores`.

## E. Qué decir si preguntan lo que aún no está
«El cálculo de la tabla, las sanciones, el rol y los correos son los siguientes pasos del mismo script; hoy mostramos el disparador y la validación, como pide la Revisión 1.»

---
# Anexo (sábado 5 dic): motor de cálculo, avisos y hojas nuevas

## Archivos nuevos de `flujo/`
- `Motor.gs` — funciones puras: tabla, goleo, sanciones, rol, saldos, validación de incidencias, mensaje por equipo.
- `Orquestador.gs` — lee las hojas, llama al motor, escribe las tablas y deja los avisos en la hoja `Avisos`.
- En Apps Script se crean **3 archivos** (`Code.gs`, `Motor.gs`, `Orquestador.gs`); comparten las mismas funciones.

## Hojas que hay que crear (fila 1 = encabezados)
| Hoja | Columnas |
|---|---|
| `Reglas` | Clave · Valor — `PTS_V` 3, `PTS_E` 1, `PTS_D` 0, `AMARILLAS_SUSP` 5, `PARTIDOS_SUSP_ROJA` 1, `PARTIDOS_SUSP_ACUM` 1, `INSCRIPCION` 200, `ARBITRAJE` 50 |
| `Jugadores` | Equipo · Dorsal · Nombre |
| `Incidencias` | Fecha captura · Jornada · Equipo · Dorsal · Tipo |
| `Pagos` | Fecha · Equipo · Monto |
| `Contactos` | Equipo · Rol (Líder/Patrocinador/Dueño) · Nombre · Correo |
| `Avisos` | Jornada · Equipo · Rol · Correo · Mensaje · Enviado (se crea sola) |

`Posiciones`, `Goleo`, `Sanciones`, `Rol` y `Saldos` las crea y reescribe el script.

## Segundo formulario: «Incidencia de partido»
Preguntas con estos títulos exactos: `Jornada`, `Equipo`, `Dorsal`, `Tipo` (opciones: **Gol**, **Amarilla**, **Roja**). Activador: función `alEnviarIncidencia`, «Al enviar el formulario» (de ese formulario).

## Disparador del domingo
Ejecuta una vez `crearDisparadorDomingo` desde el editor: deja `procesarJornada` programada cada domingo a las 8 pm.

## Correos a los equipos
`procesarJornada` envía el resumen (tabla, goleo, suspendidos, rol de la siguiente jornada y saldo) por correo a cada contacto de la hoja `Contactos` (Equipo · Rol · Nombre · **Correo**). La hoja `Avisos` guarda lo enviado, así no se duplica y se reintenta lo que falló. Los correos de prueba deben ser inventados (por ejemplo, `lider1@ejemplo.com`) o los suyos. Límite de Gmail con cuenta gratuita: 100 destinatarios al día.

## Pruebas locales (las tres sin Google)
```
node pruebas/validacion.test.js     # 10 casos: captura de resultados
node pruebas/motor.test.js          # 29 casos: tabla, desempates, sanciones, rol, saldos, mensaje
node pruebas/orquestador.test.js    # flujo completo con hojas simuladas
```
