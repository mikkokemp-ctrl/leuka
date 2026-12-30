'use client'
import {useState} from 'react'
import {ArrowDownToLine,ChartNoAxesCombined,Check,ChevronRight,ClipboardList} from 'lucide-react'
import {type Config,type Weeks,type Entry,type Logs,best,fi,fmt,plus,title,weekValues,effort} from './plan'
import {WeekHistory} from './week'
import Backup from './backup'
export default function History({logs,go,weeks,cfg,dirty,food}:{food:import('./food').Food,dirty:boolean,logs:Logs,go:(i:number)=>void,weeks:Weeks,cfg:Config}){
 const all=Object.keys(logs).map(Number).sort((a,b)=>logs[a].day.localeCompare(logs[b].day)||a-b)
 const done=all.filter(i=>!logs[i].skip)
 const points=done.filter(i=>best(logs[i])!==null)
 const [selected,set]=useState<number|null>(null)
 const weights=points.map(i=>best(logs[i])!)
 const lo=Math.max(0,Math.floor((Math.min(...weights)-2)/5)*5),hi=Math.ceil((Math.max(...weights)+2)/5)*5
 const xx=(k:number)=>points.length<2?500:16+968*k/(points.length-1)
 const yy=(k:number)=>160-((weights[k]-lo)/(hi-lo))*149
 const line=points.map((_,k)=>xx(k)+','+yy(k)).join(' ')
 const active=selected??points[points.length-1]
 const total=(e:Entry)=>e.rows.reduce((s,r)=>s+(r.reps||0),0)
 function download(){
  const raw=[['Päivä','Viikko','Harjoitus','Tila','Kehonpaino kg','Maksimilisäpaino kg','Sarja','Tavoiteteho lisäpainosta %','Tavoitelisäpaino kg','Tavoitetoistot','Lisäpaino kg','Toistot','Muistiinpanot','Punnituspäivä','Viikon aamupaino kg','Viikon maksimilisäpaino kg','Kokonaismassa maksimilla kg','Viikon paras veto kg','Toteutunut teho lisäpainosta %','Toteutunut kokonaismassa kg']]
  function details(w:number){
   const rec=weeks[w],v=weekValues(w,cfg,weeks,logs)
   return [rec?.body!=null?fi(rec.day,true):'',fmt(v.body),fmt(v.max),fmt(v.total),v.top===null?'':fmt(v.top)]
  }
  for(const i of all){
    const e=logs[i],w=Math.floor(i/3),v=weekValues(w,cfg,weeks,logs)
    e.rows.forEach((s,j)=>{if(e.skip&&j>0)return
     raw.push([fi(e.day,true),String(Math.floor(i/3)+1),title(i),e.skip?'Ohitettu':'Kirjattu',fmt(e.body),fmt(e.max),String(j+1),...[s.pct,s.target,s.count,s.kg,s.reps].map(n=>n==null?'':fmt(n)),j===0?e.note:'',...details(w),s.kg!=null&&s.reps&&s.reps>0&&v.max>0?fmt(effort(v.max,s.kg)!):'',s.kg!=null&&s.reps&&s.reps>0?fmt(v.body+s.kg):''])
    })
  }
  for(const w of Object.keys(weeks).map(Number)){
   if(!all.some(i=>Math.floor(i/3)===w))raw.push(['',String(w+1),'Viikon tiedot',...Array(10).fill(''),...details(w),'',''])
  }
  const csv=raw.map(r=>r.map(v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(';')).join('\r\n')
  const a=document.createElement('a');a.download='Vetoloki.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <><div className="pagehead"><div><h1>Kehitys</h1><p>Tallennetut harjoitukset ja toteutuneet lisäpainot</p></div><button className="btn" disabled={!all.length&&!Object.keys(weeks).length} onClick={download}><ArrowDownToLine/>Lataa CSV</button></div>
 <div className="panel totals">{[[String(done.length)+' / 54','Tehtyjä treenejä'],[String(done.reduce((s,i)=>s+total(logs[i]),0)),'Toistoja'],[points.length?plus(Math.max(...weights))+' kg':'–','Suurin lisäpaino']].map(([n,l])=><div key={l}><p>{l}</p><strong>{n}</strong></div>)}</div>
 <WeekHistory weeks={weeks} cfg={cfg} logs={logs} go={go}/>
 <section className="panel chart"><div className="bar"><h2>Raskain onnistunut veto</h2>{points.length>0&&<b className="green">{fi(logs[active].day)} · {plus(best(logs[active])!)} kg</b>}</div>
 {!points.length?<div className="empty"><ChartNoAxesCombined/><h3>Ei vielä onnistuneita vetoja</h3><p>Jokaisesta treenistä näkyy suurin lisäpaino, jolla sait ainakin yhden toiston.</p><button className="btn" onClick={()=>go(Array.from({length:54},(_,i)=>i).find(i=>!logs[i])??0)}><ClipboardList/>Avaa treeni</button></div>:
 <><div className="plot"><div className="axis">{[hi,(hi+lo)/2,lo].map(n=><span key={n}>{fmt(n)} kg</span>)}</div>
 <div className="graph"><svg viewBox="0 0 1000 170" preserveAspectRatio="none"><defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#42d776" stopOpacity=".25"/><stop offset="1" stopColor="#42d776" stopOpacity=".015"/></linearGradient></defs>
 {[11,85.5,160].map(y=><path key={y} d={'M0 '+y+'H1000'} stroke="var(--line)" strokeDasharray="5 6"/>)}
 {points.length>1&&<><polygon points={'16,160 '+line+' 984,160'} fill="url(#tint)"/><polyline points={line} fill="none" stroke="var(--green)" vectorEffect="non-scaling-stroke" strokeWidth="2.5"/></>}</svg>
 {points.map((i,k)=><button key={i} aria-label={fi(logs[i].day)+', '+plus(weights[k])+' kg'} onFocus={()=>set(i)} onClick={()=>set(i)} onMouseEnter={()=>set(i)} className={'point '+(active===i?'focus':'')} style={{left:xx(k)/10+'%',top:yy(k)/1.7+'%'}}/>)}</div></div>
 <div className="bar axisdates"><span>{fi(logs[points[0]].day,true)}</span>{points.length>1&&<span>{fi(logs[points[points.length-1]].day,true)}</span>}</div></>}
 </section>
 {!!all.length&&<section className="panel logs"><h2>Harjoitushistoria</h2>{[...all].reverse().map(i=>{
  const e=logs[i]
  return <button key={i} onClick={()=>go(i)}><span><b>{fi(e.day,true)} · {title(i)}</b><small>{e.skip?'Ohitettu':e.rows.filter(s=>s.kg!=null).map(s=>s.reps+' × '+plus(s.kg!)+' kg').join('   ·   ')}</small>{e.note&&<small className="noteText">{e.note}</small>}</span><span>{!e.skip&&<Check className="green"/>}<ChevronRight/></span></button>
 })}</section>}<Backup journal={{config:cfg,logs,weeks,food}} dirty={dirty}/></>
}
