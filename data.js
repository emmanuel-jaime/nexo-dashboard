export const areas=['Desarrollo','Auditoría','Validación']
export const types=['Run','Auditoría','Hallazgo','Corrección','Prueba','Criterio','Entrada']
export const pending='Pendiente', active='En curso', conditional='Condicionada', blocked='No aprobada', ok='Verificado', done='Aprobada'
export const states=[pending,active,conditional,blocked,'Con reservas',done]
function run(id,title,date,st,notes=''){return {id,type:'Run',title,date,st,notes,proof:''}}
function item(id,type,parent,title,area,status=pending,notes='',proof=''){return {id,type:types[type],parent,title,area:areas[area],status,notes,proof}}
// Resumen público. No incluir informes internos ni datos financieros.
export const seed=[
{id:'a',name:'AgentOS',revision:0,color:0,description:'Orquestación de agentes de programación.',items:[
run('RUN-002','Segunda iteración','2026-12-10',[active,pending,pending]),
run('RUN-001','Fundamentos','2026-12-10',[active,'Con reservas',pending]),
item('a1',5,'RUN-002','Validación en proyectos reales',2)]},
{id:'s',name:'StockFlow2',revision:0,color:1,description:'Gestión de inventario y caja.',items:[
run('R6','Validación de recuperación','2026-12-06',[active,conditional,blocked],'Laboratorio con reservas. Integración condicionada. Producción no aprobada.'),
item('s1',1,'R6','Integración',1,conditional),item('s2',5,'R6','Producción',2,blocked)]},
{id:'f',name:'Cartera financiera',revision:0,color:2,description:'Motor de análisis de cartera.',items:[
run('RUN-006','Revisión del motor','',['Finalizado',pending,pending],'La ejecución finalizó. La validación sigue pendiente.'),
item('f1',4,'RUN-006','Validación fuera de muestra',2)]}]
