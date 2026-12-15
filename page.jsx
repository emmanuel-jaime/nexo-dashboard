import wave0 from "./wave0.svg";import wave1 from "./wave1.svg";import wave2 from "./wave2.svg";const waves=[wave0,wave1,wave2];
'use client'
import {useState as state,useEffect,useRef} from 'react'
import {Layers,LayoutDashboard,FolderKanban,History,ShieldCheck,FlaskConical,BookOpen,GitCompare,Plus,Search,Menu,X,ChevronsLeft,ChevronRight,ChevronDown,TriangleAlert,SquareTerminal,Box,ChartNoAxesCombined,ListChecks,CheckCircle2,Clock3,PlayCircle,CodeXml,Pencil,Copy,FileCheck2,MoreHorizontal,CircleDashed,LockKeyhole,Settings2,Check,GitBranch,PanelLeft} from 'lucide-react'
import {seed,areas,types,states,pending,active,conditional,blocked,ok,done} from './data'
const pages=['Panel de control','Proyectos','Historial de runs','Desarrollo','Auditoría','Validación','Comparar versiones','Bitácora','Hallazgos','Pruebas de regresión','Criterios de aprobación','Resultados']
const icons=[LayoutDashboard,FolderKanban,History,CodeXml,ShieldCheck,FlaskConical,GitCompare,BookOpen,TriangleAlert,FlaskConical,ListChecks]
const tint=['#8261ed','#0fada1','#ef903a'], logos=[SquareTerminal,Box,ChartNoAxesCombined]
const byDate=(a,b)=>(b.date||'').localeCompare(a.date||'')
const runs=p=>p.items.filter(i=>i.type==='Run').sort(byDate)
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Argentina/Buenos_Aires'})
const fmt=d=>d?d.split('-').reverse().join('/'):'Sin fecha'
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const valid=i=>i.status===ok&&!!i.proof?.trim()
function status(r,a,p){
 const st=r?.st[a]||pending
 return st===done&&p.items.some(i=>i.parent===r.id&&i.area===areas[a]&&i.type!=='Entrada'&&!valid(i))?conditional:st
}
function Badge({s}){
 let n=[done,ok,'Finalizado'].includes(s)?'green':s===active?'blue':s===blocked||s==='Fallida'?'red':s===pending?'gray':'amber'
 return <span className={'badge '+n}><i/>{s}</span>
}
const flatten=p=>p.items.map(i=>({...i,p}))
export default function App(){
 const [ps,set]=state(seed),[page,view]=state(0),[pid,select]=state(''),[rid,run]=state(''),[query,search]=state(''),[modal,edit]=state(null),[error,err]=state(''),[busy,wait]=state(false),[ready,load]=state(false),[menu,toggle]=state(false),[filter,filterBy]=state(''),[pair,compare]=state([]),[toast,notify]=state('')
 const input=useRef(null),dialog=useRef(null)
 useEffect(()=>{try{
 const ds=JSON.parse(localStorage.getItem('nexo-demo-v1')||'[]')
 set([...seed.map(p=>ds.find(x=>x.id===p.id)||p),...ds.filter(d=>!seed.some(p=>p.id===d.id))])
 }catch{err('Almacenamiento local no disponible.')}
 load(true)
 const key=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();input.current?.focus()}}
 window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 useEffect(()=>{if(modal)dialog.current?.showModal()},[!!modal])
 const current=ps.find(p=>p.id===pid),scope=current?[current]:ps
 const all=scope.flatMap(flatten).filter(i=>!rid||(i.parent||i.id)===rid).sort(byDate)
 const history=all.filter(i=>i.type==='Run'),issues=all.filter(i=>i.type==='Hallazgo'&&!valid(i)),tests=all.filter(i=>i.type==='Prueba')
 const q=query.trim(),v=q?11:page,home=v===0,detail=v===1&&current
 function go(n,id='',r='',f=''){select(n===6?id||ps[0].id:id);view(n);run(r);search('');filterBy(f);toggle(false);compare([]);window.scrollTo(0,0)}
 function open(d){if(!ready)return;toggle(false);err('');edit(d)}
 function project(p){open({project:true,name:p?.name||'',description:p?.description||'',pid:p?.id})}
 const defaultType=({2:0,3:3,4:1,5:4,7:6,8:2,9:4,10:5})[v]??0
 function add(type=types[defaultType],p=current||ps[0],parent=rid||runs(p)[0]?.id){
 if(!parent)type='Run'
 open({pid:p.id,type,parent:parent||'',title:'',date:today(),area:areas[type==='Corrección'||type==='Entrada'?0:type==='Auditoría'||type==='Hallazgo'?1:2],status:pending,st:[active,pending,pending],notes:'',proof:''})}
 function change(i,duplicate=false){let {p,...d}=i;open({...d,pid:p.id,...duplicate?{id:undefined,date:today(),status:pending,proof:''}:{}})}
 const m=modal||{},mp=ps.find(p=>p.id===m.pid)
 function patch(o){edit({...m,...o});err('')}
 async function submit(e){
 e.preventDefault()
 let {pid:key,project:newP,...d}=m
 let p=mp||{id:crypto.randomUUID(),color:ps.length%3,revision:0,items:[]}
 if(newP){
 if(!d.name.trim()||ps.some(x=>x.id!==key&&norm(x.name.trim())===norm(d.name.trim())))return err('Ingresá un nombre único.')
 p={...p,name:d.name.trim(),description:d.description}
 }else{
 if(!d.title.trim())return err('Completá el título.')
 if(d.type==='Run'){
 if(!d.id){d.id=d.code?.trim();if(!d.id||p.items.some(i=>norm(i.id)===norm(d.id)))return err('Ingresá un identificador único dentro del proyecto.')}
 delete d.parent
 if(d.st.includes(done)&&!d.proof?.trim())return err('Documentá la evidencia antes de aprobar.')
 if(d.st.some((s,a)=>s===done&&status(d,a,p)!==done))return err('Hay registros sin verificar en un área marcada como aprobada. Revisá su estado.')
 }else{
 if(!runs(p).some(i=>i.id===d.parent))return err('Elegí un run del proyecto.')
 if(d.status===ok&&!valid(d))return err('Indicá la evidencia que respalda el resultado.')
 d.id=d.id||crypto.randomUUID();delete d.st
 }
 p={...p,items:m.id?p.items.map(i=>i.id===d.id?d:i):[d,...p.items]}
 p.items=p.items.map(i=>i.type==='Run'?{...i,st:areas.map((_,a)=>status(i,a,p))}:i)
 }
 wait(true)
 try{
 const updated=mp?ps.map(x=>x.id===p.id?p:x):[...ps,p]
 localStorage.setItem('nexo-demo-v1',JSON.stringify(updated))
 set(updated);edit(null)
  if(newP)go(1,p.id)
 else if(!m.id&&!home)go(d.type==='Run'?2:d.type==='Entrada'?7:areas.indexOf(d.area)+3,p.id,d.parent||d.id)
 notify('Cambios guardados solo en este navegador');setTimeout(()=>notify(''),2200)
 }catch(ex){err(ex.message)}finally{wait(false)}
 }
 function nav(n){const I=icons[n];return <button key={n} className={v===n&&!detail?'selected':''} onClick={()=>go(n)}><I/>{pages[n]}</button>}
 function cards(){return <div className="cards">{scope.map(p=>{
 const r=runs(p)[0],I=logos[p.color]
 return <button className="card" key={p.id} onClick={()=>go(1,p.id)}>
 <div className={'cover c'+p.color} style={{backgroundImage:'url('+waves[p.color]+')'}}><b><I/></b><strong>{p.name}</strong></div>
 <div className="rows">{areas.map((a,j)=><div key={a}>{a}<Badge s={status(r,j,p)}/></div>)}</div>
 <footer>Último run <code>{r?.id||'Sin runs'}</code><ChevronRight/></footer></button>})}</div>}
 function table(rs){return <div className="scroll"><table><thead><tr>{['Run','Proyecto','Fecha',...areas,''].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rs.map(r=><tr key={r.p.id+r.id} onClick={()=>go(1,r.p.id,r.id)}><td><button className="link">{r.id}</button></td><td><i style={{background:tint[r.p.color]}}/>{r.p.name}</td><td>{fmt(r.date)}</td>{areas.map((a,j)=><td key={j}><Badge s={status(r,j,r.p)}/></td>)}<td><button aria-label={'Editar '+r.id} onClick={e=>{e.stopPropagation();change(r)}}><Pencil/></button></td></tr>)}</tbody></table>{!rs.length&&empty}</div>}
 const empty=<div className="empty">Sin registros para esta selección.</div>
 function records(rs){return <section>{rs.map(i=><div className="record" key={i.p.id+i.id}>
 <button className="grow" onClick={()=>change(i)}><small>{i.p.name} · {i.parent||i.id} · {i.type} {i.date&&' · '+fmt(i.date)}</small>
 <strong>{i.type==='Criterio'&&(valid(i)?'☑ ':'☐ ')}{i.title}</strong>{i.notes&&<p>{i.notes}</p>}{i.proof&&<p>Evidencia · {i.proof}</p>}</button>
 {i.status&&<Badge s={i.status}/>}
 {i.type==='Entrada'&&<button title="Reutilizar entrada" onClick={()=>change(i,true)}><Copy/></button>}
 <button aria-label="Editar registro" onClick={()=>change(i)}><Pencil/></button></div>)}{!rs.length&&empty}</section>}
 const cr=current?runs(current):[],selected=cr.find(r=>r.id===rid)
 function comparison(){
 if(cr.length<2)return <section className="empty">Necesitás dos runs de este proyecto para comparar versiones.</section>
 return <div className="compare">{[0,1].map(j=>{
 const r=cr.find(x=>x.id===pair[j])||cr[1-j]
 const list=all.filter(i=>i.parent===r.id)
 return <section key={j}><select aria-label={'Versión '+(j+1)} value={r.id} onChange={e=>{let a=[pair[0]||cr[1].id,pair[1]||cr[0].id];if(e.target.value===a[1-j])a.reverse();else a[j]=e.target.value;compare(a)}}>{cr.map(x=><option key={x.id}>{x.id}</option>)}</select><h2>{r.title}</h2><p>{fmt(r.date)} · {r.notes}</p>
 <div className="rows">{areas.map((a,k)=><div key={a}>{a}<Badge s={status(r,k,current)}/></div>)}</div>
 {types.slice(1).map(t=>{let rows=list.filter(i=>i.type===t);return <div key={t}><h3>{t} · {rows.length}</h3>{rows.map(i=><button className="line" key={i.id} onClick={()=>change(i)}>{i.title}<Badge s={i.status}/></button>)}</div>})}</section>})}</div>}
 let list=all.filter(i=>v===11?norm([i.p.name,i.p.description,i.id,i.parent,i.title,i.notes,i.proof,i.area,i.status,i.st,i.type].join(' ')).includes(norm(q)):v===7?i.type==='Entrada':v===8?i.type==='Hallazgo':v===9?i.type==='Prueba':v===10?i.type==='Criterio':i.area===areas[v-3]&&i.type!=='Entrada')
 const criteria=list.filter(i=>i.type==='Criterio')
 const filtered=list.filter(i=>!filter||(filter==='Abiertos'?!valid(i):i.status===filter))
 const options=(items,value,onChange,label)=><select aria-label={label} value={value||''} onChange={e=>onChange(e.target.value)}>{items.map(x=><option key={x} value={x}>{x}</option>)}</select>
 if(!ready)return <div className="empty" role="status">{error||"Cargando proyectos…"}</div>
 return <><aside className={menu?'visible':''}><div className="brand"><Layers/>Nexo<button onClick={()=>toggle(false)}><X/></button></div>
 <nav>{[0,1,2].map(nav)}<label>Áreas de trabajo</label>{[3,4,5].map(nav)}<label>Herramientas</label>{[6,7].map(nav)}
 <label>Mis proyectos<button aria-label="Nuevo proyecto" onClick={()=>project()}><Plus/></button></label>
 {ps.map(p=><button key={p.id} className={pid===p.id?'selected':''} onClick={()=>go(1,p.id)}><i style={{background:tint[p.color]}}/>{p.name}</button>)}</nav>
 <div className="account"><b>EJ</b><div>Emmanuel Jaime<small>Datos locales</small></div></div></aside>
 {menu&&<div className="shade" onClick={()=>toggle(false)}/>}
 <main><header><button className="mobile" onClick={()=>toggle(true)}><Menu/></button><div className="crumb"><PanelLeft/> Datos locales <ChevronRight/> <strong>{detail?current.name:pages[v]}</strong></div>
 <div className="search"><Search/><input ref={input} value={query} placeholder="Buscar en proyectos..." onChange={e=>{search(e.target.value);if(e.target.value){select('');run('');view(0);filterBy('')}}}/>{q?<button onClick={()=>search('')}><X/></button>:<kbd>Ctrl K</kbd>}</div><LockKeyhole className="lock"/>Demo local</header>
 <article><div className="title"><h1>{detail?current.name:pages[v]}</h1>
 <div className="actions">{detail&&<button className="outline" onClick={()=>project(current)}><Pencil/>Editar proyecto</button>}<button disabled={!ready} className="primary" onClick={()=>v===1&&!detail?project():add()}><Plus/>{v===1&&!detail?'Nuevo proyecto':v===2?'Nuevo run':v===7?'Nueva entrada':'Nuevo registro'}</button></div></div>
 {error&&!modal&&<p className="error">{error}</p>}
 {home&&<div className="stats">{[['Proyectos',ps.length,FolderKanban,1],['Runs registrados',history.length,GitBranch,2],['Hallazgos abiertos',issues.length,TriangleAlert,8],['Pruebas verificadas',tests.filter(valid).length,CheckCircle2,9]].map(([name,num,I,n],j)=><button key={name} onClick={()=>go(n,'','',j===2?'Abiertos':j===3?ok:'')}><b className={['purple','blue','orange','green'][j]}><I/></b><div>{name}<strong>{num}{j===3&&<small> / {tests.length}</small>}</strong></div></button>)}</div>}
 {home&&<div className="heading"><h2>Mis proyectos</h2><button onClick={()=>project()}><Plus/>Nuevo proyecto</button></div>}
 {(home||v===1&&!detail)&&cards()}
 {!home&&v!==11&&v!==1&&<div className="filters"><select aria-label="Proyecto" value={pid} onChange={e=>go(v,e.target.value)}>{v!==6&&<option value="">Todos los proyectos</option>}{ps.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
 {current&&v!==6&&<select aria-label="Run" value={rid} onChange={e=>run(e.target.value)}><option value="">Todos los runs</option>{cr.map(r=><option key={r.id}>{r.id}</option>)}</select>}
 {v!==6&&v!==2&&<select aria-label="Estado" value={filter} onChange={e=>filterBy(e.target.value)}><option value="">Todos los estados</option>{['Abiertos',pending,active,conditional,blocked,'Con reservas','Fallida',ok,'Finalizado'].map(s=><option key={s}>{s}</option>)}</select>}</div>}
 {detail&&<><p>{current.description}</p><div className="filters">{[3,4,5,6,7].map(n=><button className="outline" key={n} onClick={()=>go(n,pid,n===6?'':rid)}>{pages[n]}</button>)}</div>
 {selected&&<section className="summary"><button className="link" onClick={()=>run('')}>Todos los runs</button><h2>{selected.id} · {selected.title}</h2><p>{selected.notes}</p></section>}</>}
 {(home||detail||v===2)&&<><div className="heading"><h2>{home?'Runs recientes':v===2?history.length+' runs':'Historial de runs'}</h2>{home?<button onClick={()=>go(2)}>Ver historial<ChevronRight/></button>:<button onClick={()=>add('Run')}><Plus/>Nuevo run</button>}</div><section>{table(home?history.slice(0,5):history)}</section></>}
 {detail&&areas.map((a,j)=><div key={a}><div className="heading"><h2>{a}</h2><button onClick={()=>go(j+3,pid,rid)}>Ver área<ChevronRight/></button></div>{records(all.filter(i=>i.area===a&&i.type!=='Entrada'))}</div>)}
 {v===6&&comparison()}
 {v>=3&&v!==6&&<>{(v===4||v===5)&&<div className="filters">{(v===4?[8]:[9,10]).map(n=><button key={n} className="outline" onClick={()=>go(n,pid,rid)}>{pages[n]}</button>)}</div>}
 {(v===10||v===5)&&<h3>{criteria.filter(valid).length} de {criteria.length} criterios verificados</h3>}
 {v===11&&ps.filter(p=>norm(p.name).includes(norm(q))).map(p=><button key={p.id} className="outline" onClick={()=>go(1,p.id)}>{p.name}</button>)}
 {records(filtered)}</>}
 </article></main>
 {toast&&<div role="status" className="toast">{toast}</div>}
 {modal&&<dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!busy)edit(null)}}><form onSubmit={submit}><div className="title"><h2>{m.project?mp?'Editar proyecto':'Nuevo proyecto':m.id?'Editar registro':'Nuevo registro'}</h2><button type="button" disabled={busy} onClick={()=>edit(null)}><X/></button></div>
 {m.project?<><label>Nombre<input required maxLength={55} value={m.name} onChange={e=>patch({name:e.target.value})}/></label><label>Descripción<textarea value={m.description} onChange={e=>patch({description:e.target.value})}/></label></>:<>
 <div className="two"><label>Proyecto<select disabled={!!m.id||!!pid} value={m.pid} onChange={e=>{const x=ps.find(p=>p.id===e.target.value),r=runs(x)[0];patch({pid:x.id,parent:r?.id||'',type:r?m.type:'Run'})}}>{ps.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <label>Tipo{m.id?<input disabled value={m.type}/>:options(runs(mp).length?types:['Run'],m.type,t=>patch({type:t,area:areas[({Auditoría:1,Hallazgo:1,Corrección:0,Prueba:2,Criterio:2})[t]??0],status:pending}),'Tipo')}</label></div>
 <div className="two"><label>{m.type==='Run'?'Identificador del run':'Run asociado'}{m.type==='Run'?<input disabled={!!m.id} required maxLength={40} placeholder="RUN-003" value={m.id||m.code||''} onChange={e=>patch({code:e.target.value})}/>:options(runs(mp).map(r=>r.id),m.parent,parent=>patch({parent}),'Run asociado')}</label>
 <label>Fecha<input type="date" required={!m.id} value={m.date||''} onChange={e=>patch({date:e.target.value})}/></label></div>
 <label>Título<input required maxLength={180} value={m.title} onChange={e=>patch({title:e.target.value})}/></label>
 {m.type==='Run'?<div className="three">{areas.map((a,j)=><label key={a}>{a}{options(j?states:[...states,'Finalizado'],m.st[j],s=>patch({st:m.st.map((v,k)=>k===j?s:v)}),a)}</label>)}</div>:<div className="two"><label>Área{['Auditoría','Prueba','Criterio'].includes(m.type)?<input disabled value={m.area}/>:options(areas,m.area,area=>patch({area}),'Área')}</label>
 <label>Estado{options([pending,active,conditional,blocked,'Con reservas','Fallida',ok,...m.type==='Entrada'?['Finalizado']:[]],m.status,status=>patch({status}),'Estado')}</label></div>}
 <label>{m.type==='Prueba'?'Pasos, resultado esperado y resultado obtenido':m.type==='Hallazgo'?'Impacto, causa y corrección':'Descripción y próximos pasos'}<textarea value={m.notes||''} onChange={e=>patch({notes:e.target.value})}/></label>
 <label>Evidencia o referencia<input placeholder="Informe, commit, enlace o resultado" value={m.proof||''} onChange={e=>patch({proof:e.target.value})}/></label>
 </>}
 {error&&<p className="error">{error}</p>}
 <div className="actions"><button type="button" disabled={busy} onClick={()=>edit(null)}>Cancelar</button><button className="primary" disabled={busy}>{busy?'Guardando…':'Guardar cambios'}</button></div></form></dialog>}
 </>
}
