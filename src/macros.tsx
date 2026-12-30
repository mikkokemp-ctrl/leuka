'use client'
import {useMemo,useRef,useState} from 'react'
import {ChevronLeft,ChevronRight,Plus,Pencil,Trash2,Upload,Download,Target,Search,BookOpen,Utensils,PenLine,Check,Flame,Dumbbell,Wheat,Droplet,ClipboardList,Copy} from 'lucide-react'
import {foodSchema,type Food,type Meal,type Product} from './food'
import {fmt,fi} from './plan'
import {parseMeal,selected,examples,collection,count,type Choice,round,normalize} from './catalog'
import {SimpleEditor,Builder,asDraft,type Start,titles,brief,show} from './meal-editor'
const iso=(d:Date)=>d.toISOString().slice(0,10)
const shift=(day:string,n:number)=>iso(new Date(Date.parse(day)+n*86400000))
const totals=(rows:Meal[])=>titles.map((_,i)=>rows.reduce((s,m)=>s+m.values[i],0))
const short=['Ma','Ti','Ke','To','Pe','La','Su']
const icons=[Flame,Dumbbell,Wheat,Droplet]
const firstDay='1900-01-01',lastDay='9998-12-31'
function FoodCalendar({end,data,select,pick}:{end:string,data:Food,select:string,pick:(d:string)=>void}){
 const [hover,set]=useState('')
 const days=Array.from({length:84},(_,i)=>shift(end,i-83))
 const log=days.filter(d=>data.days[d]?.length)
 const label=(d:string)=>fi(d,true)+' · '+(data.days[d]?.length?show(totals(data.days[d])[0],0):'Ei kirjauksia')
 return <section className="panel mealbox intake-calendar"><div className="bar"><h2>Kirjauspäivät</h2><span className="meta">12 vko</span></div>
 <div className="intake-map">{short.map((name,y)=><div className="fragment" key={y}><span>{y%2===0?name:''}</span>{Array.from({length:12},(_,x)=>{
   const d=days[7*x+y],n=data.days[d]?.length??0
   return <button key={d} disabled={d<firstDay||d>lastDay} className={'cell '+(n?'lv'+Math.min(5,n):'void')+(d===select?' current':'')} title={label(d)} aria-label={label(d)} onMouseEnter={()=>set(d)} onFocus={()=>set(d)} onBlur={()=>set('')} onMouseLeave={()=>set('')} onClick={()=>pick(d)}/>
 })}</div>)}</div>
 <div className="intake-legend">{hover?label(hover):<><span>{log.length} / 84 päivää</span><div className="legend"><span>0</span>{[0,1,2,3,4,5].map(i=><i key={i} className={i?'lv'+i:'void'}/>)}<span>5+ ateriaa</span></div></>}</div></section>
}
export default function Macros({data:book,save,busy,error}:{data:Food,save:(next:Food)=>Promise<boolean>,busy:boolean,error:string}){
 const now=new Date(),today=iso(new Date(now.getTime()-now.getTimezoneOffset()*60000))
 const {days:data,goals,own}=book
 const db=useMemo(()=>collection(own),[own])
 const [day,setDay]=useState(today),[open,editor]=useState<Start|null>(null),[warning,warn]=useState(''),[text,type]=useState('')
 const [metric,measure]=useState(0),[expanded,toggle]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 const fromText=useRef<Start['rows']>(undefined)
 const rows=data[day]??[],sum=totals(rows)
 const monday=shift(day,-((new Date(day).getUTCDay()+6)%7)),week=Array.from({length:7},(_,i)=>shift(monday,i))
 const logged=week.filter(d=>data[d]?.length)
 const avg=totals(logged.flatMap(d=>data[d])).map(v=>v/(logged.length||1))
 const max=Math.max(1,goals[metric]??0,...logged.map(d=>totals(data[d])[metric]))
 const pick=(d:string)=>{if(!busy&&d>=firstDay&&d<=lastDay){setDay(d);warn('')}}
 const start=(params:Omit<Start,'day'>)=>{if(!busy){warn('');editor({...params,day})}}
 const quick=(f:Choice)=>start({kind:'meal',rows:[selected(f)]})
 const editOwn=(p:Product)=>start({kind:p.items?'recipe':'own',product:p})
 function analyze(){
  const parts=parseMeal(text,db)
  if(!parts.length)return warn('Kirjoita ensin ainakin yksi ruoka.')
  if(parts.length>80)return warn('Jaa teksti enintään 80 ruoan osiin.')
  fromText.current=parts
  start({kind:'meal',rows:parts})
 }
 async function remove(i:number){
  if(!confirm('Poistetaanko '+rows[i].name+' tältä päivältä?'))return
  const days={...data,[day]:rows.filter((_,k)=>k!==i)}
  if(!days[day].length)delete days[day]
  await save({...book,days})
 }
 async function removeOwn(p:Product){
  if(confirm('Poistetaanko '+p.name+' omasta kokoelmasta? Aiemmat kirjaukset säilyvät.'))await save({...book,own:own.filter(v=>v.id!==p.id)})
 }
 async function load(file?:File){
  if(!file)return
  warn('')
  try{
   if(file.size>10000000)throw Error()
   const raw=JSON.parse(await file.text())
   const incoming=foodSchema.parse(raw)
   const days=Object.keys(incoming.days).sort()
   const full=raw.format==='Vetoloki-makrot-2'
   if(!days.length&&!full)throw Error()
   const overlap=days.filter(d=>data[d]).length
   const other=own.filter(f=>!incoming.own.some(c=>c.id===f.id||normalize(c.name)===normalize(f.name)))
   if((overlap||full)&&!confirm('Tuodaan '+days.length+' päivää. Aiemmista päivistä korvataan '+overlap+'. '+(full?'Tuodaan myös päivätavoitteet sekä omat ruoat ja reseptit. Samannimiset korvataan. ':'')+'Jatketaanko?'))return
   const next={...book,days:{...data,...incoming.days},goals:full?incoming.goals:goals,own:[...incoming.own,...other]}
   if(!foodSchema.safeParse(next).success)throw Error()
   if(await save(next)){if(days.length)setDay(days[days.length-1]);warn('')}
  }catch{warn('Valitse Vetolokin makrotiedosto (JSON). Tarkista tiedoston sisältö ja koko.')}
 }
 function download(){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(book)],{type:'application/json'}))
  link.download='Makrot-'+today+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
 const recent:Meal[]=[]
 for(const d of Object.keys(data).sort().reverse()){
  for(const meal of data[d].slice().reverse()){
   if(!recent.some(m=>m.name===meal.name))recent.push(meal)
   if(recent.length===5)break
  }
  if(recent.length===5)break
 }
 const message=warning||error
 const close=()=>{if(!busy)editor(null)}
 const props={book,busy,close,error,save:async(next:Food)=>{
   const ok=await save(next)
   if(ok&&open?.rows&&open.rows===fromText.current&&next.days!==book.days){type('');fromText.current=undefined}
   return ok
 }}
 const models=examples.filter(c=>!own.some(f=>normalize(f.name)===normalize(c.name)))
 return <div className="nutrition">
 <div className="pagehead">
  <div><div className="heading"><h1>Makrot</h1><button className="link" disabled={busy} onClick={()=>start({kind:'targets'})}><Target/>{goals.some(Boolean)?'Muokkaa tavoitteita':'Aseta tavoitteet'}</button></div><p>{day===today?'Tänään · ':''}{fi(day,true)} · {rows.length} {rows.length===1?'ateria':'ateriaa'}</p></div>
  <div className="switcher"><button aria-label="Edellinen päivä" disabled={busy||day<=firstDay} onClick={()=>pick(shift(day,-1))}><ChevronLeft/></button><input aria-label="Ruokapäivä" type="date" disabled={busy} value={day} min={firstDay} max={lastDay} onChange={e=>{if(e.target.value&&e.target.validity.valid)pick(e.target.value)}}/><button aria-label="Seuraava päivä" disabled={busy||day>=lastDay} onClick={()=>pick(shift(day,1))}><ChevronRight/></button></div>
 </div>
 <div className="nutstats">{titles.map((l,i)=>{
  const goal=goals[i],pct=goal?sum[i]/goal*100:0,diff=goal?round(goal-sum[i]):0,Ic=icons[i]
  return <div className={'panel metric m'+i} key={l}><div className="bar"><span className="group"><Ic/>{l}</span>{goal!=null&&<span>{Math.round(pct)} %</span>}</div><strong>{show(sum[i],i)}</strong>
   {goal!=null?<><div className="meter"><i style={{width:Math.min(100,pct)+'%'}}/></div><small>{show(goal,i)} · {diff===0?'Täynnä':show(Math.abs(diff),i)+(diff>0?' jäljellä':' yli')}</small></>:<button className="link" onClick={()=>start({kind:'targets'})}>Lisää tavoite</button>}
  </div>
 })}</div>
 <div className="columns"><div className="maincol">
 <section className="panel mealbox compose">
 <div className="bar"><h2 className="group"><Utensils/>Kirjaa ateria</h2><button className="link" disabled={busy} onClick={()=>start({kind:'manual'})}><PenLine/>Syötä makrot</button></div>
 <textarea aria-label="Aterian ruoat ja määrät" placeholder="Puolikas kurkku, 200 g lohta, 3 perunaa ja 1 dl kauramaitoa" value={text} maxLength={3000} onChange={e=>{type(e.target.value);warn('')}} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();analyze()}}}/>
 <div className="bar composebuttons"><button className="btn" disabled={busy} onClick={()=>start({kind:'meal',query:''})}><Search/>Hae ruokia</button>
 <button className="primary" disabled={busy||!text.trim()} onClick={analyze}><Check/>Tunnista ruoat</button></div>
 <p className="small">Erota ruoat pilkulla tai rivinvaihdolla. Tarkista ehdotetut määrät ennen tallennusta.</p>
 <div className="fastlist"><span>Pikavalinnat</span><div className="recent">{[...db.custom.slice(0,3),...models.slice(0,3)].map(f=><button key={f.id} className="btn" onClick={()=>quick(f)}><Plus/>{f.name}</button>)}</div></div>
 {(message&&!open)&&<p role="alert" className="err">{message}</p>}
 </section>
 <section className="panel mealbox"><div className="bar"><h2>Päivän ateriat</h2><span className="chip">{show(sum[0],0)}</span></div>
 {!rows.length&&<div className="no-intake"><ClipboardList/><p>Ei vielä aterioita tälle päivälle.</p></div>}
 {rows.map((m,i)=><div className="mealrow" key={i}><div><b>{m.name}</b><p>{brief(m.values)}</p>
 {m.items&&<details><summary>{m.items.length===1?'1 ainesosa':m.items.length+' ainesosaa'}</summary>{m.items.map((p,j)=><div className="itemdetail" key={j}><span>{p.name}</span><b>{fmt(p.grams)} g</b></div>)}</details>}</div><b>{show(m.values[0],0)}</b>
 <div className="mealtools"><button className="square ghost" disabled={busy} aria-label={'Muokkaa '+m.name} onClick={()=>start({kind:m.items?'meal':'manual',index:i,meal:m})}><Pencil/></button><button className="square ghost" disabled={busy} aria-label={'Poista '+m.name} onClick={()=>void remove(i)}><Trash2/></button></div></div>)}
 {!!recent.length&&<><h3>Lisää uudelleen</h3><div className="recent">{recent.map(m=><button key={m.name} disabled={busy||rows.length>=50} className="btn" onClick={()=>start({kind:m.items?'meal':'manual',meal:m})}><Copy/>{m.name}</button>)}</div></>}
 </section>
 <section className="panel mealbox"><div className="bar"><h2 className="group"><BookOpen/>Omat ruoat ja reseptit</h2><span className="chip">{own.length}</span></div>
 <p>Luo tuote pakkauksen tiedoista tai kokoa resepti useasta aineksesta. Oma nimi toimii myös tekstikirjauksessa.</p>
 <div className="recent"><button className="btn" onClick={()=>start({kind:'own'})}><Plus/>Oma ruoka</button><button className="btn" onClick={()=>start({kind:'recipe'})}><Plus/>Uusi resepti</button></div>
 {own.map(p=><div className="saved-dish" key={p.id}><button className="dish" onClick={()=>quick(db.lookup.get(p.id)!)}><Plus/><span>{p.name}<small>{p.items?'Resepti':'Ruoka'} · {fmt(p.serving)} g · {show(p.serving*p.per[0]/100,0)}</small></span></button>
 <button className="square ghost" aria-label={'Muokkaa omaa ruokaa '+p.name} onClick={()=>editOwn(p)}><Pencil/></button><button className="square ghost" aria-label={'Poista oma ruoka '+p.name} onClick={()=>void removeOwn(p)}><Trash2/></button></div>)}
 <button className="link modelslink" aria-expanded={expanded} onClick={()=>toggle(!expanded)}>{expanded?'Piilota mallireseptit':'Näytä mallireseptit'} ({models.length})</button>
 {expanded&&<><p>Mallireseptit ovat arvioita. Avaa mallin ainekset, säädä määrät ja tallenna oma versio samalla nimellä.</p>{models.map(c=><div className="saved-dish" key={c.id}><button className="dish" onClick={()=>quick(c)}><Plus/><span>{c.name}<small>{fmt(c.units[0])} g · {show(c.per[0]*c.units[0]/100,0)}</small></span></button><button className="link" onClick={()=>start({kind:'recipe',product:undefined,rows:c.items!.map(asDraft),meal:{name:c.name,values:c.per}})}>Muokkaa mallia</button></div>)}</>}
 </section>
 <section className="panel mealbox"><h2>Makrotiedot</h2><p>Tiedosto sisältää ruokakirjaukset, omat ruoat, reseptit ja päivätavoitteet.</p><div className="recent"><button className="btn" disabled={busy} onClick={()=>input.current?.click()}><Upload/>Tuo makrot</button><button className="btn" disabled={busy} onClick={download}><Download/>Lataa makrot</button></div><input hidden ref={input} type="file" accept=".json,application/json" onChange={e=>{void load(e.target.files?.[0]);e.target.value=''}}/>
 <details className="datasource"><summary>Ruokatiedot ja annosarviot · {count.toLocaleString('fi-FI')} ruokaa</summary>
 <p>Ravintoarvot perustuvat Terveyden ja hyvinvoinnin laitoksen (THL) aineistoon  <a href="https://fineli.fi/fineli/fi/avoin-data" target="_blank" rel="noreferrer">Fineli®, julkaisu 20</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.fi" target="_blank" rel="noreferrer">CC BY 4.0</a>. <a href="https://github.com/0xLariM/vitaminer-datapacks" target="_blank" rel="noreferrer">Vitaminer-aineistosta</a> on valittu ja pyöristetty arvot sataa grammaa kohti. Nimet ja annosmitat on sovitettu sovellukseen.</p>
 <p>Tekstin tulkinta perustuu sanastoon ja sääntöihin. Tarkista erityisesti valmistustapa ja annokset. Kappaleet, kouralliset ja mallireseptit ovat arvioita. Jos tilavuuspaino puuttuu, oletus on 100 g/dl. Kurkun oletuspaino on 300 g ja pähkinäkourallisen 30 g.</p></details></section>
 </div>
 <aside>
 <section className={'panel mealbox weekfood m'+metric}><div className="bar"><h2>{fi(monday)}–{fi(week[6])}</h2><button className="link" onClick={()=>pick(today)}>Tänään</button></div>
 <label className="weekchoice"><select aria-label="Viikkokaavion mittari" value={metric} onChange={e=>measure(Number(e.target.value))}>{titles.map((n,i)=><option value={i} key={n}>{n} ({i?'g':'kcal'})</option>)}</select></label>
 {week.map((d,i)=>{
   const val=data[d]?.length?totals(data[d])[metric]:null
   return <button key={d} className={'foodday '+(day===d?'chosen':'')} aria-pressed={day===d} disabled={d<firstDay||d>lastDay} onClick={()=>pick(d)}><span>{short[i]} {fi(d)}</span>
   <span className="meter"><i style={{width:((val||0)/max*100)+'%'}}/>{goals[metric]!=null&&<em style={{left:goals[metric]!/max*100+'%'}}/>}</span><b>{val!=null?show(val,metric):'–'}</b></button>
 })}
 {goals[metric]!=null&&<p className="goalkey">Pystyviiva on päivän tavoite · {show(goals[metric]!,metric)}</p>}
 <h3>Päiväkeskiarvo · {logged.length}/7 päivää</h3>{titles.map((l,i)=><p key={l} className="bar">{l}<b>{logged.length?show(avg[i],i):'–'}</b></p>)}<p className="small">Vain kirjatut päivät lasketaan mukaan.</p></section>
 <FoodCalendar end={week[6]} data={book} select={day} pick={pick}/>
 </aside></div>
 {open&&(open.kind==='meal'||open.kind==='recipe'?<Builder {...props} db={db} initial={open}/>:<SimpleEditor {...props} initial={open}/>)}
 </div>
}
