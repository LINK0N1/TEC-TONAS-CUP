# Misión 7 · Calidad

## Verificación técnica

La suite del paquete de entrega se ejecutó con Node v22.16.0: **31 pruebas superadas, 0 fallidas y 0 omitidas**. Registro íntegro: [pruebas-documentacion.txt](evidencias/pruebas-documentacion.txt). Comando: `node --test pruebas/motor.test.js`. Las pruebas utilizan datos ficticios y servicios simulados; no acreditan por sí solas la recepción real de correo.

El integrante reportó la instalación, activación y funcionamiento de la suspensión en Google. La comprobación documental de la recepción de los once mensajes y las mediciones comparativas se realiza con el protocolo de esta misión.

## Resultados reproducibles del escenario deportivo

Referencia independiente del escenario: `pruebas/referencia-jornada5.json`.

| Comprobación | Resultado local |
|---|---|
| Calendario | 45 cruces únicos, 9 jornadas, 5 encuentros por jornada |
| Historial y cierre | 20 actas iniciales; 25 al finalizar J5; J6 abierta |
| Tigres | 5 victorias, 15 puntos, diferencia +5 |
| J001 | Quinta amarilla en P021; suspensión prevista P026 |
| Goleo | Coincide con referencia independiente; J047 registra 8 goles |
| Notificaciones | 11 identificadores únicos; envío mediante servicios simulados |
| Reejecución | Sin duplicación de actas o avisos en el escenario simulado |

## Indicadores antes y después

Los guiones identifican campos de captura de mediciones; no representan ceros ni resultados obtenidos. Las mediciones deben provenir de los cinco registros reales; no se sustituyen por la duración de la suite local.
Procesar los cinco partidos de J5 dos veces desde la misma base histórica J1–J4, una vez a mano y otra con el sistema. Un integrante opera y el otro cronometra. Para el proceso manual usar una copia independiente, sin scripts. Para el automático enviar actas por el formulario publicado. Iniciar al tener el acta disponible; finalizar cuando se registren marcador, posiciones, goleo, disciplina y sanciones; en el quinto registro incluir el rol y recepción de correos de cuentas controladas, también en el manual. No mezclar tiempo de ejecución del servidor con tiempo total del proceso. No contar la instalación inicial en ninguno.

| Registro | Entrada (J5) | Manual (s) | Automático (s) | Errores manuales | Errores automáticos | Sanción correcta manual (sí/no) | Sanción correcta automática (sí/no) |
|---|---|---|---|---|---|---|---|
| 1 | P021 | — | — | — | — | — | — |
| 2 | P022 | — | — | — | — | — | — |
| 3 | P023 | — | — | — | — | — | — |
| 4 | P024 | — | — | — | — | — | — |
| 5 | P025 | — | — | — | — | — | — |

| Indicador | Antes | Después | Cómo se midió |
|---|---|---|---|
| Tiempo por operación (s) | — | — | Suma de tiempos / 5; incluir cierre en el último registro |
| Errores de procesamiento (número) | — | — | Número de discrepancias en los campos de resultados, posiciones, goles, disciplina y rol respecto a referencia; contar igual en ambos métodos |
| Exactitud disciplinaria (%) | — | — | Número de registros con conjunto de sanciones y estados exactos / 5 × 100 |

Ahorro medido = promedio manual − promedio automático. Reducción = ahorro/promedio manual × 100, si el promedio manual es positivo. Conservar hoja de mediciones, cronómetro y resultados. El archivo `pruebas/mediciones.csv` facilita capturarlas. Los datos de M2 son estimaciones y no sustituyen esta tabla.

## Pruebas por requisito

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido local | Pasa local | Obtenido en Google / Pasa |
|---|---|---|---|---|---|---|
| T01 | RF01 | P021 válida, marcador negativo, jugador ajeno, respuesta duplicada | Una acta aceptada, las inválidas no modifican actas | Validaciones y simulación integral pasan | Sí | — |
| T02 | RF02 | J1–J4 + P021–P025 | Coinciden 10 equipos con referencia-jornada5.json | Comparación de todas las columnas pasa | Sí | — |
| T03 | RF03 | Mismas actas | Totales por jugador coinciden con referencia | Comparación de goleo pasa | Sí | — |
| T04 | RF04 | J001 con cuatro amarillas; P021, después P026 sin incidencia del suspendido | P021 genera sanción única; P026 cumple; reejecución no duplica | Casos de 4/5, cumplimiento y segundo ciclo pasan | Sí | — |
| T05 | RF05 | Cuatro partidos de J5 y luego quinto | J5 abierta, luego cerrada y J6 abierta | Casos 4/5 y 5/5 pasan | Sí | — |
| T06 | RF06 | Cerrar J5 y luego simular última jornada | Cinco partidos de J6, sin inventar J10 | Calendario, rol y cierre de torneo pasan | Sí | — |
| T07 | RF07 | J5 completa, diez equipos y organizador | 11 correos correctos recibidos | 11 avisos generados; envío simulado; no se prueba recepción | Parcial (simulación) | Verificar recepción de los 11 mensajes |
| T08 | RNF01 | Envío del formulario y respaldo sin PC local | Disparo y proceso autónomo | Ruta coordinada simulada, no activadores reales | Parcial | — |
| T09 | RNF02 | Reprocesar acta; interrupción tras guardar; cuota insuficiente; excepción durante envío | Sin duplicar actas; recuperación; pendientes/INCIERTO identificados | Simulaciones e invariantes pasan | Sí (simulado) | — |
| T10 | RNF03 | Correo no autorizado; configuración de modo incorrecta | Rechazo, sin envío accidental ni secretos en versión pública | Rechazo simulado y validación de modo pasan; verificar repositorio e historial | Parcial | — |

### Casos de integración a ejecutar en Google
- G01: comprobar dos activadores propiedad de la misma cuenta; recopilar correo verificado y probar una cuenta autorizada.
- G02: envío real de P021; ACTAS suma una fila, J001 acumula cinco, SANCIONES tiene P026 pendiente. Enviar una incidencia inválida en otro partido; observar RECHAZOS y ausencia de alteraciones.
- G03: enviar restantes P022–P025; verificar J6, 10 posiciones, goleo y los 11 correos independientes con referencias J5-E001…J5-E010 y J5-ORG. Comparar con referencia independiente.
- G04: P026 sin incidencias de J001, sanción cumplida. En copia de prueba, un dato que incluya a J001 como incidencia durante P026 debe rechazarse antes de la captura válida.
- G05: dos árbitros envían simultáneamente (usar cuentas autorizadas), verificar ausencia de pérdidas y duplicados. Una ejecución que no obtiene el bloqueo se recupera con temporizador.
- G06: demostrar disparo en nube con equipo local apagado, usando celular para capturar; verificar historial de Apps Script, hoja y correo. Esperar una ejecución temporal real y documentarla, sin prometer hora exacta.
- G07: probar modo REAL en una copia limpia con destinatarios de prueba controlados por ambos integrantes. No enviar a personas externas. Revisar estado ENVIADO y recepción efectiva; probar modo PRUEBA por separado o en otra jornada.
- G08: inspeccionar `.gitignore`, historial y repositorio, confirmar revocación de la credencial antigua. Guardar versión y evidencia de `clasp push`, `clasp pull`, `git diff`.

Cada evidencia debe registrar fecha, entrada, resultado, commit, responsable y referencia de captura. No grabar contraseñas, correos personales o tokens. Si algo falla, documentar falla y corrección antes de repetir la prueba.

## Revisión cruzada entre integrantes
Cada integrante revisa lo escrito por el otro; anotar archivo y línea reales, hallazgo y hash del commit que lo corrige. Si no hay hallazgo, indicar alcance revisado y evidencia; no fabricar correcciones.

| Pregunta de la guía | Sí/No | Archivo y línea / evidencia | Commit de corrección | Revisor |
|---|---|---|---|---|
| ¿Hay lógica repetida en dos o más lugares? | — | — | — | — |
| ¿Hay archivos o código que no se usan? | — | — | — | — |
| ¿Las versiones coinciden con la ficha? | — | — | — | — |
| ¿Hay páginas web, HTML o interfaces no solicitadas? | — | — | — | — |
| ¿Hay contraseñas o datos fijos escritos dentro del código? | — | — | — | — |

Reglas 3/1/0 y 5 amarillas son constantes de negocio justificadas, no credenciales ni datos específicos de jugadores. Los IDs reales de recursos y correos se configuran fuera del código público. El fixture ficticio sí contiene datos fijos por finalidad de prueba.

## Criterios de cierre académico
Acreditar la aprobación previa de Brauni, los tres sprints y hitos, colaborador docente, issues, commits de ambos y revisiones pactadas auténticas. Video de dos minutos con disparo, ejecución sin pasos manuales y correo recibido. La revisión técnica local no garantiza aprobación ni sustituye defensa o validación del profesor.
