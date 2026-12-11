# Misión 5 · Las herramientas

Selección propuesta para la corrección del caso 30; no se presenta como una selección efectuada antes de la primera entrega. Se comparan tres alternativas del catálogo de la guía (pp. 13–16). Calificación 1–5; total = suma de peso × calificación. Los pesos de los seis criterios iniciales son los oficiales; el séptimo es propio.

| Criterio | Peso | Apps Script | Python + GitHub Actions | n8n Cloud |
|---|---:|---:|---:|---:|
| Cumple restricción | 3 | 5 | 5 | 5 |
| Corre en nube | 3 | 5 | 5 | 5 |
| Disparador requerido | 3 | 5 | 3 | 5 |
| Aprendizaje en el tiempo disponible | 2 | 4 | 4 | 5 |
| Gratis o prueba suficiente | 1 | 5 | 5 | 2 |
| Exportación a GitHub | 1 | 5 | 5 | 5 |
| Mantener y probar reglas deportivas (propio) | 2 | 5 | 5 | 3 |
| Total ponderado | | 73 | 67 | 68 |

Justificación: todas pueden implementar cinco amarillas y ejecutar en nube. Apps Script tiene evento nativo de Forms, acceso integrado a Sheets y MailApp; Actions necesitaría un disparador adicional o consulta periódica. n8n ya fue usado por el equipo, pero la prueba de Cloud caduca y la duplicación de lógica observada exige centralización. JavaScript puro facilita probar el motor deportivo. Las notas de aprendizaje son supuestos a confirmar por ambos integrantes; verificar disponibilidad y cuota reales en su cuenta. La guía lista Apps Script para el caso 30.

## Ficha del stack

| Pieza | Tipo (categorías de la guía) | Versión/identificación | Función | Alternativa descartada |
|---|---|---|---|---|
| JavaScript | Lenguaje de programación | V8 de Apps Script, sintaxis ECMAScript compatible | Reglas y orquestación | Python: otro entorno y disparador |
| Google Apps Script | Servicio o API | `runtimeVersion: V8` en manifiesto; servicio administrado sin número visible | Procesar en nube | n8n: prueba temporal y más componentes |
| Google Forms / FormApp | Servicio o API | Servicio administrado / API integrada de Apps Script | Capturar y leer respuestas | Interfaz propia prohibida |
| Google Sheets / SpreadsheetApp | Servicio o API | Servicio administrado / API integrada | Persistencia | SQLite local no persiste por sí solo en nube |
| MailApp | Servicio o API | API integrada | Enviar correos | SMTP: credenciales y configuración extra |
| ScriptApp | Servicio o API | API integrada | Activadores instalables | Ejecutar manualmente no cumple |
| LockService | Servicio o API | API integrada | Exclusión mutua | Escrituras sin bloqueo: riesgo |
| PropertiesService | Servicio o API | API integrada | DB_ID, FORM_ID, propietario | Identificadores en código |
| Session | Servicio o API | API integrada | Identificar instalador | Permitir múltiples propietarios sin control |
| Node.js / node:test, node:assert, fs, vm, path | Servicio o API (API del entorno; técnicamente runtime y módulos estándar) | Node v22.16.0 verificado en prueba local del paquete; versión del equipo pendiente | Ejecutar pruebas y clasp, no producción | Framework de pruebas extra |
| clasp | Librería (paquete npm; técnicamente herramienta CLI, no librería de negocio) | @google/clasp 3.4.0 fijado en package.json; instalación del equipo pendiente | Sincronización oficial | Copiar/pegar manualmente |
| npm | Servicio o API (herramienta CLI del entorno, no runtime productivo) | Versión del equipo pendiente | Instalar clasp y resolver lockfile | Instalación manual sin registro |
| Git / GitHub | Servicio o API (Git es herramienta de control de versiones, GitHub es servicio) | Git: consultar `git --version`; GitHub servicio administrado | Commits, issues, hitos y sprints | Entregar archivos sueltos |
| JSON | Formato de datos | RFC 8259; manifiesto y fixtures | Configuración y datos de prueba | Configuración dispersa |
| XLSX | Formato de datos | Office Open XML | Base de datos inicial ficticia | Captura manual de todo el padrón |
| Markdown | Formato de datos | GitHub Flavored Markdown | Documentación | Documento largo fuera del repositorio |
| Mermaid | Formato de datos (lenguaje de diagramación) | Renderizador administrado de GitHub; no versión fijable por el equipo | Diagramas de análisis | Imágenes sin fuente editable |

**Nota de clasificación:** la guía limita las etiquetas; las CLI y runtimes no encajan exactamente. Se explica la naturaleza técnica, no se afirma que Node sea un framework ni que clasp sea sin código. Confirmar esta clasificación con el profesor. Los servicios SaaS no ofrecen versión exacta instalable: registrar evidencia de la configuración, fecha y manifiesto, no inventar números. `package.json` fija clasp; generar y conservar `package-lock.json` después de `npm install` en el equipo (registro npm no accesible en el entorno que preparó el paquete). Consultar versiones reales y sustituir los pendientes antes de entregar.

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Entrada | Formulario autorizado, correo, app propia | Google Forms | No desarrollar interfaz; captura humana inicial, proceso automático después |
| Datos | Sheets, SQLite, CSV | Sheets y ACTAS únicas | Persistencia en nube; sin transacciones multitabla, bloqueo y reconstrucción de proyecciones |
| Cálculo | Acumulación incremental, reconstrucción desde actas | Reconstrucción con motor único | Reprocesamiento determinista; adecuado a una liga pequeña, coste crece con historial |

## Construcción y sincronización
Un solo lenguaje para el proyecto; archivos por responsabilidad; funciones compartidas; sin HTML, APK ni EXE. No se publican credenciales ni correos reales. Usar `clasp push` para instalar la revisión, `clasp pull` para verificar exportación y `git diff` para comprobar cambios. Los activadores ejecutan el proyecto guardado; no se necesita despliegue como aplicación web. Documentar evidencia, commit y versiones en M7.

Referencias técnicas: https://github.com/google/clasp ; https://developers.google.com/apps-script/guides/triggers/installable ; https://developers.google.com/apps-script/reference/forms/form ; https://developers.google.com/apps-script/reference/mail/mail-app ; https://developers.google.com/apps-script/guides/services/quotas .
