// Simula, con el código REAL del motor (WF-00), el cierre de la jornada 5 de punta a punta con datos ficticios:
//  4.ª→5.ª amarilla de J0118, sanción para el partido siguiente, bloqueo del suspendido, cumplimiento, clasificación,
//  rol de la jornada 6 y los 11 correos que prepararía WF-04 en modo TEST. NO envía correos ni toca Google.
// Ejecutar:  node pruebas/cierre-jornada.js
const fs=require('fs'),vm=require('vm');
const P=__dirname+'/../';
const ORDEN=['EQUIPOS','JUGADORES','JORNADAS','PARTIDOS','GOLES','TARJETAS','POSICIONES','GOLEADORES','SANCIONES','NOTIFICACIONES','HORARIOS','CONFIGURACION'];
const excel=JSON.parse(fs.readFileSync(P+'pruebas/datos_excel.json','utf8'));
const MOTOR=JSON.parse(fs.readFileSync(P+'flujo/Liga360_WF00_Motor_comun.json','utf8')).nodes[1].parameters.jsCode;
const h=JSON.parse(JSON.stringify(excel));
const raw=()=>({valueRanges:ORDEN.map(n=>({values:h[n]}))});
const motor=e=>new vm.Script('(function($input){'+MOTOR+'\n})').runInNewContext({console,JSON,Date,Math,Set,Map,Number,String,Object,Array,Error,RegExp})({first:()=>({json:e})});
const reg=b=>{const r=motor({modo:'registrar',raw:raw(),body:b})[0].json;if(r.batch)for(const d of r.batch.data){const [s,rg]=d.range.split('!');const f0=Number(rg.match(/[A-Z](\d+)/)[1]);d.values.forEach((v,i)=>{h[s][f0-1+i]=v.map(String)});}return r;};
const inc=(id,g=0,y=0,r=0)=>({id_jugador:id,goles:g,amarillas:y,roja_directa:r});
const g118=()=>h.GOLEADORES.find(f=>f[1]==='J0118');
console.log('ANTES J0118 (total,ciclo):',g118()[5],g118()[7]);
const pj=h.PARTIDOS.filter(f=>f[1]==='JOR05').map(f=>f.slice(0,5));console.log('JOR05',JSON.stringify(pj));
for(const f of h.PARTIDOS.filter(f=>f[1]==='JOR05')){
  const body=f[0]==='P023'?{accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:1,incidencias:[inc('J0118',1,1,0)]}:{accion:'registrar_partido',id_partido:f[0],goles_local:0,goles_visitante:0,incidencias:[]};
  // P023: local es E06? J0118 es de E01 (Buhos): si el goleador debe ser del visitante el gol cuenta al visitante
  const r=reg(body);console.log(f[0],r.success,r.error||r.mensaje,'closed=',r.closed);
}
console.log('DESPUES J0118 (total,ciclo):',g118()[5],g118()[7]);
console.log('SANCIONES:',JSON.stringify(h.SANCIONES.slice(1)));
const s=h.SANCIONES.find(f=>f[1]==='J0118');
const nxt=s[5];console.log('partido suspension',nxt, JSON.stringify(h.PARTIDOS.find(f=>f[0]===nxt)));
const r1=reg({accion:'registrar_partido',id_partido:nxt,goles_local:0,goles_visitante:0,incidencias:[inc('J0118',0,1,0)]});console.log('con J0118 en',nxt,':',r1.error);
const r2=reg({accion:'registrar_partido',id_partido:nxt,goles_local:0,goles_visitante:0,incidencias:[]});console.log('sin J0118:',r2.success);
console.log('estado sancion:',JSON.stringify(h.SANCIONES.find(f=>f[1]==='J0118')));
// correos TEST
for(const f of h.CONFIGURACION){if(f[0]==='modo_correo')f[1]='TEST';if(f[0]==='correo_prueba')f[1]='prueba@example.com';if(f[0]==='correo_organizador')f[1]='org@example.com';}
const notif=h.NOTIFICACIONES.filter(f=>f[1]==='JOR05'||f[1]==='JOR06');console.log('notifs',JSON.stringify(notif.slice(0,3)),'n=',notif.length);
const c=motor({modo:'correos',raw:raw()});
const em=c[0]?c[0].json.emails:[];console.log('correos:',em.length);
const org=em.find(e=>e.subject.includes('Organizador'));console.log(org?org.subject+'\n'+org.body:'sin org');
const b1=em.find(e=>e.subject.includes('Buhos'));console.log(b1?b1.body:'');
console.log('POSICIONES:',JSON.stringify(h.POSICIONES.slice(1,4)));
