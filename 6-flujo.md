# Misión 6 · Prueba de funcionamiento

## Disparadores
1. **Envío de formulario** (resultado o incidencia): Google Forms activa `alEnviarFormulario` en cuanto el árbitro envía.
2. **Hora**: cada domingo a las 8 pm, el reloj de Apps Script activa `procesarJornada`.

Nadie vuelve a tocar nada después del disparo.

## Diagrama del flujo
```mermaid
flowchart TD
  A([1. El árbitro envía el formulario]) --> B[2. alEnviarFormulario decide si es resultado o incidencia]
  B --> C{3. ¿Pasa la validación?}
  C -- No --> D[4. Guardar en Errores y avisar al organizador por correo]
  C -- Sí --> E[Guardar en Partidos o Incidencias]
  F([5. Domingo 8 pm: reloj de Apps Script]) --> G[6. Leer hojas: equipos, jugadores, partidos, incidencias, pagos, contactos]
  E -.queda guardado.-> G
  G --> H[7. Calcular tabla y goleo]
  H --> I[8. Aplicar sanciones: 5 amarillas, roja, doble amarilla]
  I --> J[9. Generar rol de la siguiente jornada]
  J --> K[10. Calcular saldos]
  K --> L[11. Escribir Posiciones, Goleo, Sanciones, Rol y Saldos]
  L --> M{12. ¿Ya se envió este correo?}
  M -- Sí --> N([Omitir: no duplicar])
  M -- No --> O[12. Enviar resumen al líder, patrocinador y dueño]
  O --> P{¿Se pudo enviar?}
  P -- No --> Q[Registrar en Errores; se reintenta en la siguiente ejecución]
  P -- Sí --> R[Marcar Enviado en Avisos]
  L --> S{13. ¿Faltan resultados o hay alertas?}
  S -- Sí --> T[Avisar al organizador]
  S -- No --> U([Reporte final: correos entregados])
  R --> U
```

## Decisiones del flujo
| Decisión | Qué pasa |
|---|---|
| ¿La captura es válida? | Si no, se rechaza con su motivo y el resto sigue (RNF2: un error no detiene todo). |
| ¿Ya se envió ese correo? | Si ya se envió esa jornada a ese contacto, se omite. |
| ¿Falló un envío? | Queda sin fecha y se reintenta en la siguiente ejecución. |
| ¿Faltan resultados o hay suspendidos con tarjetas? | El organizador recibe una alerta. |

## Reporte final
Cada contacto recibe un correo con la tabla, el goleo, los suspendidos de su equipo, su próximo partido (día y turno) y su saldo. El organizador recibe además el reporte de errores y alertas.

## Dónde está el flujo exportado
Carpeta `/flujo` del repositorio:
- `Code.gs` (recibir y validar resultados), `Motor.gs` (cálculo) y `Orquestador.gs` (coordina y envía): el código que corre en Apps Script.
- `appsscript.json`: el archivo de versiones (motor V8 y zona horaria). Coincide con la ficha del stack.

Cada cambio se baja con `clasp pull` y se sube con un commit, así el repositorio siempre tiene la versión que está corriendo.

## Pruebas con datos que traen errores
| Prueba | Qué demuestra |
|---|---|
| `node pruebas/validacion.test.js` (10 casos) | Rechaza equipos inexistentes, goles negativos o con texto, partidos repetidos. |
| `node pruebas/motor.test.js` (30 casos) | Tabla, desempates, sanciones, rol, saldos y mensajes. |
| `node pruebas/orquestador.test.js` (13 casos) | Flujo completo con hojas simuladas: capturas, errores, correos, reintentos y no duplicar. |
| Ensayo en Google con `datos_prueba/*_ejemplo.csv` | El flujo en la nube de verdad (lo hace el equipo). |

## Guion del video de 2 minutos
1. (0:00) Mostrar la hoja con la jornada anterior ya cargada y la bandeja de correo vacía.
2. (0:15) Enviar el formulario de un resultado y de una incidencia (una buena y una con error).
3. (0:45) No tocar nada: mostrar que el reloj del domingo (o la ejecución manual de `procesarJornada`) corre sola.
4. (1:15) Mostrar las pestañas *Posiciones*, *Sanciones* y *Rol* actualizadas.
5. (1:40) Mostrar el correo recibido y el error en *Errores*.
