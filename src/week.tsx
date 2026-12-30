'use client'
import {useState} from 'react'
import {Scale, Pencil, Check, Trophy, Info} from 'lucide-react'
import {type Weekly,type WeekValues,type Weeks,type Logs,type Config,weekValues,bounds,fi,num,fmt,plus,effortLabel,plan} from './plan'
import {Modal} from './controls'

type InfoProps={w:number,v:WeekValues,item?:Weekly,busy:boolean}
export function WeekSummary({w,v,item,busy,open}:InfoProps&{open:()=>void}){
 return <section className="panel weekly" aria-label="Viikon tiedot">
  <div className="bar"><h2>Viikon {w+1} tiedot</h2>
   <button className="link" disabled={busy} onClick={open} aria-label="Muokkaa viikon tietoja"><Pencil/>{item?.body!=null||item?.max!=null?'Muokkaa':'Kirjaa'}</button>
  </div>
  <div className="weeknumbers">
   <div><span>Aamupaino <small>{v.bodyInfo}</small></span><b>{fmt(v.body)} kg</b></div>
   <div className="basis"><span>Maksimilisäpaino · 100 %</span><b>{plus(v.max)} kg</b></div>
   <div className="bestweek"><span>Viikon paras veto</span>{v.top===null?<span className="notyet">Ei vielä vetoja</span>:<b>{plus(v.top)} kg <small>{effortLabel(v.max,v.top)}</small></b>}</div>
   <div className="mass"><span>Kokonaismassa maksimilla</span><b>{fmt(v.total)} kg</b></div>
   {v.topMass!==null&&<div className="mass"><span>Kokonaismassa parhaalla vedolla</span><b>{fmt(v.topMass)} kg</b></div>}
  </div>
 </section>
}

export function EditWeek({w,v,item,busy,close,save,error}:InfoProps&{close:()=>void,save:(value:Weekly|null)=>void,error:string}){
 const {monday,sunday}=bounds(w)
 const [body,setBody]=useState(item?.body==null?'':fmt(item.body))
 const [max,setMax]=useState(item?.max==null?'':fmt(item.max))
 const [day,setDay]=useState(item?.day??monday)
 const [msg,setMsg]=useState('')
 const weight=body.trim()===''?null:num(body),lift=max.trim()===''?null:num(max)
 const total=(weight??v.defaultBody)+(lift??v.defaultMax)
 const valid=(weight===null||weight>=30&&weight<=250)&&(lift===null||lift>0&&lift<=250)
 function changed(s:string,fn:(v:string)=>void){
  if(/^\d{0,3}([.,]\d{0,2})?$/.test(s)){fn(s);setMsg('')}
 }
 return <Modal heading={'Viikon '+(w+1)+' tiedot'} close={close}><form onSubmit={ev=>{
  ev.preventDefault()
  if(!valid)return setMsg('Tarkista aamupaino (30–250 kg) ja maksimilisäpaino (yli 0 ja enintään 250 kg).')
  if(weight!==null&&(!day||day<monday||day>sunday))return setMsg('Valitse punnituspäivä tältä viikolta.')
  save(weight===null&&lift===null?null:{body:weight,max:lift,day:weight===null?monday:day})
 }}>
 <fieldset disabled={busy} className="fields weeklyfields">
  <div className="two">
   <label>Aamupaino<div className="unit"><input autoFocus aria-label="Aamupaino kilogrammoina" inputMode="decimal" placeholder={fmt(v.defaultBody)} value={body} onChange={ev=>changed(ev.target.value,setBody)}/><span>kg</span></div></label>
   <label>Punnituspäivä<select value={day} onChange={ev=>setDay(ev.target.value)}>{['Ma','Ti','Ke','To','Pe','La','Su'].map((name,k)=>{
    const date=new Date(Date.parse(monday)+k*86400000).toISOString().slice(0,10)
    return <option key={date} value={date}>{name} {fi(date,true)}</option>
   })}</select></label>
  </div>
  <p className="small">Aamupaino säilyy seuraavaan punnitukseen asti. Se vaikuttaa vain kokonaismassaan. Työpainot pysyvät samoina.</p>
  <label>Viikon maksimilisäpaino (1 toisto)<div className="unit"><input aria-label="Viikon maksimilisäpaino kilogrammoina" inputMode="decimal" value={max} placeholder={fmt(v.defaultMax)} onChange={ev=>changed(ev.target.value,setMax)}/><span>kg</span></div></label>
  {v.top!==null&&v.top>0&&<button type="button" className="link left" onClick={()=>setMax(fmt(v.top!))}><Trophy/>Käytä viikon parasta vetoa ({plus(v.top)} kg)</button>}
  <p className="small">Tämä maksimi koskee vain tätä viikkoa. Käytä viikon parasta vetoa vain, jos se vastaa yhden toiston maksimiasi.</p>
  <div className="info"><Info/><p>{valid?<><strong>100 % = {plus(lift??v.defaultMax)} kg lisäpainoa</strong><br/>Kokonaismassa maksimilla on {fmt(total)} kg.</>:'Tarkista painot.'}</p></div>
  <p className="small">Tyhjennä kenttä, jos haluat palata ehdotettuun arvoon. Tallennettujen treenien painot ja toistot säilyvät.</p>
  {(msg||error)&&<p className="err" role="alert">{msg||error}</p>}
 </fieldset>
 <div className="foot"><button type="button" className="btn" onClick={close} disabled={busy}>Peruuta</button><button className="primary" disabled={busy||(!item&&!body&&!max)}><Check/>Tallenna viikko</button></div>
 </form></Modal>
}

export function WeekHistory({weeks,cfg,logs,go}:{weeks:Weeks,cfg:Config,logs:Logs,go:(i:number)=>void}){
 const list=plan.map((_,w)=>w).filter(w=>weeks[w]||[0,1,2].some(j=>logs[3*w+j]))
 if(!list.length)return null
 return <section className="panel weekhistory">
  <h2 className="group"><Scale/>Viikkoseuranta</h2>
  <div className="weekline weeklabels"><span>Viikko</span><span>Aamupaino</span><span>Lisäpaino · 100 %</span><span>Massa maksimilla</span><span>Paras veto</span></div>
  {[...list].reverse().map(w=>{
   const v=weekValues(w,cfg,weeks,logs)
   const item=weeks[w]
   return <button key={w} className="weekline" onClick={()=>go(3*w)}>
    <b>Vko {w+1}<small>{fi(bounds(w).monday)}</small></b>
    <span>{fmt(v.body)+' kg'}<small>{item?.body!=null?fi(item.day):v.bodyInfo}</small></span>
    <span className="green">{plus(v.max)} kg</span><span>{fmt(v.total)} kg</span>
    <span>{v.top!==null?<>{plus(v.top)} kg<small>{effortLabel(v.max,v.top)}</small></>:'–'}</span>
   </button>
  })}
 </section>
}
