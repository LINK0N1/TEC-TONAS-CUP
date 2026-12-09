// PRUEBA DE EQUIVALENCIA del motor único (WF-00).
// Demuestra que, tras mover toda la lógica a WF-00, los 4 workflows devuelven EXACTAMENTE lo mismo que antes.
//  - salidas_esperadas.json se generó con los 4 workflows ANTERIORES (código repetido) sobre estos mismos escenarios.
//  - Aquí se corren los mismos escenarios contra WF-00 (nuevo) y se comparan una por una.
// Ejecutar:  node pruebas/equivalencia.test.js
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ORDEN=['EQUIPOS','JUGADORES','JORNADAS','PARTIDOS','GOLES','TARJETAS','POSICIONES','GOLEADORES','SANCIONES','NOTIFICACIONES','HORARIOS','CONFIGURACION'];
const excel=JSON.parse(fs.readFileSync(__dirname+'/datos_excel.json','utf8'));
const gold=JSON.parse(fs.readFileSync(__dirname+'/salidas_esperadas.json','utf8'));
const leer=f=>JSON.parse(fs.readFileSync(__dirname+'/../flujo/'+f,'utf8'));
const WF={wf00:leer('Liga360_WF00_Motor_comun.json'),wf01:leer('Liga360_WF01_Admin.json'),wf02:leer('Liga360_WF02_Consulta.json'),wf03:leer('Liga360_WF03_Motor.json'),wf04:leer('Liga360_WF04_Correos.json')};
const MOTOR=WF.wf00.nodes.find(n=>n.name==='Motor deportivo').parameters.jsCode;
const copia=()=>JSON.parse(JSON.stringify(excel));
const raw=h=>({valueRanges:ORDEN.map(n=>({values:h[n]}))});
// Ejecuta el motor único como lo haría n8n: el workflow llamador entrega {modo, raw, body|query}
function motor(entrada){const f=new vm.Script('(function($input){'+MOTOR+'\n})').runInNewContext({console,JSON,Date,Math,Set,Map,Number,String,Object,Array,Error,RegExp});return f({first:()=>({json:entrada})});}
const run=(modo,h,extra={})=>motor({modo,raw:raw(h),...extra});
function aplicar(h,r){for(const d of (r.batch?r.batch.data:[])){const [hoja,rango]=d.range.split('!');const f0=Number(rango.match(/[A-Z](\d+)/)[1]);d.values.forEach((v,i)=>{h[hoja][f0-1+i]=v.map(x=>String(x));});}}
const inc=(id,g=0,y=0,r=0)=>({id_jugador:id,goles:g,amarillas:y,roja_directa:r});
const E=[]; // escenarios
const hP23=copia(); const reg23={accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:1,incidencias:[inc('J0118',1,1,0)]};
const out23=run('registrar',hP23,{body:reg23})[0].json; aplicar(hP23,out23);
const jor6=excel.PARTIDOS.find(f=>f[1]==='JOR06')[0];
const body01=[ {accion:'validar_acceso'},{accion:'consultar_estado',id_partido:'P023'},{accion:'consultar_estado',id_partido:'P001'},{accion:'consultar_estado',id_partido:'P999'},{accion:'borrar_todo',id_partido:'P023'},
 reg23,{...reg23,goles_visitante:2,incidencias:[inc('J0118',2,1,0)]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:0,incidencias:[]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:2,goles_visitante:0,incidencias:[]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:-1,goles_visitante:0,incidencias:[]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:'2',goles_visitante:0,incidencias:[]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:0,incidencias:[inc('J0118',0,2,1)]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:1,goles_visitante:0,incidencias:[inc('J0901',1,0,0)]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:0,incidencias:[inc('J9999',0,1,0)]},
 {accion:'registrar_partido',id_partido:'P023',goles_local:0,goles_visitante:0,incidencias:[inc('J0118',0,1,0),inc('J0118',0,1,0)]},
 {accion:'registrar_partido',id_partido:jor6,goles_local:0,goles_visitante:0,incidencias:[]},
 {accion:'registrar_partido',id_partido:'P025',goles_local:0,goles_visitante:0,incidencias:[inc('J0201',0,1,0)]},
 {accion:'registrar_partido',id_partido:'P001',goles_local:3,goles_visitante:1,incidencias:JSON.parse(excel.PARTIDOS[1][11])},{} ];
body01.forEach((b,i)=>E.push({id:'wf01-base-'+i,modo:'registrar',datos:'base',body:b}));
[reg23,{...reg23,goles_visitante:2,incidencias:[inc('J0118',2,1,0)]}].forEach((b,i)=>E.push({id:'wf01-trasP023-'+i,modo:'registrar',datos:'trasP023',body:b}));
// jornada 5 completa, partido por partido
E.push({id:'wf01-cierre',modo:'cierre',datos:'base'});
['resumen','equipos','jugadores','partidos','jornadas','posiciones','goleadores','sanciones','captura_partido','xyz',undefined].forEach((r,i)=>E.push({id:'wf02-'+i,modo:'consultar',datos:'base',query:r===undefined?{}:{recurso:r,id_partido:'P025'}}));
E.push({id:'wf02-p999',modo:'consultar',datos:'base',query:{recurso:'captura_partido',id_partido:'P999'}});
E.push({id:'wf02-trasP023',modo:'consultar',datos:'trasP023',query:{recurso:'resumen'}});
E.push({id:'wf03-base',modo:'recalcular',datos:'base'});E.push({id:'wf03-trasP023',modo:'recalcular',datos:'trasP023'});
for(const m of ['OFF','TEST','REAL','']) E.push({id:'wf04-'+(m||'vacio'),modo:'correos',datos:'correos_'+m});
function datos(k){let h=copia(); if(k==='trasP023')return hP23;
 if(k.startsWith('correos_')){const m=k.slice(8);const cfg=h.CONFIGURACION;for(const f of cfg){if(f[0]==='modo_correo')f[1]=m;if(f[0]==='correo_prueba')f[1]='prueba@example.com';if(f[0]==='correo_organizador')f[1]='organizador@example.com';}
  h.EQUIPOS.forEach((f,i)=>{if(i>0)f[4]=i===3?'correo-malo':'equipo'+i+'@example.com';});
  h.NOTIFICACIONES.forEach((f,i)=>{if(i>0&&f[1]==='JOR04')f[3]='PENDIENTE';});}
 return h;}


const norm=s=>JSON.parse(JSON.stringify(s).replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g,'FECHA'));
let total=0,fallas=0;
const prueba=(n,f)=>{total++;try{f();console.log('PASA  '+n);}catch(e){fallas++;console.log('FALLA '+n+'\n      '+e.message.split('\n')[0]);}};
for(const e of E){
  prueba('Escenario '+e.id+' (modo '+e.modo+') da lo mismo que antes',()=>{
    let salida;
    if(e.modo==='cierre'){const h=copia();salida=[];for(const f of excel.PARTIDOS.filter(x=>x[1]==='JOR05')){const r=run('registrar',h,{body:{accion:'registrar_partido',id_partido:f[0],goles_local:0,goles_visitante:0,incidencias:[]}})[0].json;salida.push(r);aplicar(h,r);}}
    else{const h=datos(e.datos);salida=run(e.modo,h,e.modo==='registrar'?{body:e.body}:e.modo==='consultar'?{query:e.query}:{});}
    assert.deepStrictEqual(norm(salida),gold[e.id]);
  });
}
prueba('El motor existe UNA sola vez: solo WF-00 contiene decode()/calculate()',()=>{
  const cuenta=(d)=>d.nodes.filter(n=>n.type==='n8n-nodes-base.code').filter(n=>/function calculate\(/.test(n.parameters.jsCode)).length;
  assert.strictEqual(cuenta(WF.wf00),1);
  for(const k of ['wf01','wf02','wf03','wf04'])assert.strictEqual(cuenta(WF[k]),0,k+' aún tiene una copia del motor');
});
prueba('Cada workflow llama a WF-00 con su propio modo',()=>{
  const modos={wf01:'registrar',wf02:'consultar',wf03:'recalcular',wf04:'correos'};
  for(const k of Object.keys(modos)){
    const ad=WF[k].nodes.find(n=>n.name==='Preparar entrada');assert.ok(ad,k+' sin adaptador');
    assert.ok(ad.parameters.jsCode.includes("modo:'"+modos[k]+"'"),k+' modo incorrecto');
    assert.ok(WF[k].nodes.some(n=>n.type==='n8n-nodes-base.executeWorkflow'&&JSON.stringify(n.parameters).includes('REEMPLAZAR_ID_WF00')),k+' sin llamada a WF-00');
  }
});
prueba('Modo desconocido se rechaza con MODO_INVALIDO',()=>assert.strictEqual(motor({modo:'xyz',raw:raw(copia())})[0].json.error,'MODO_INVALIDO'));
console.log('\n'+(total-fallas)+'/'+total+' pasan');process.exit(fallas?1:0);
