'use client'
import {useEffect,useRef,useState, type ReactNode} from 'react'
import {X,Check,Minus,Plus,Clock3,RotateCcw,ChevronRight,Pause,Play,Info,CheckCircle2,Trophy} from 'lucide-react'
import {type Config,type Entry,type Logs,plan,high,when,short,fi,span,stages,fmt,plus,prescription,rest,calc,num,title,cycleMax,test} from './plan'

export function Modal({heading,close,children}:{heading:string,close:()=>void,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const e=ref.current!;e.showModal();return ()=>e.close()},[])
 return <dialog ref={ref} aria-label={heading} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
  <div className="dialogBody"><div className="bar dialoghead"><h2>{heading}</h2><button className="ghost square" onClick={close} aria-label="Sulje"><X/></button></div>{children}</div>
 </dialog>
}

export function Preferences({initial,close,save,busy,match,aprilMatch,error}:{initial:Config,close:()=>void,save:(c:Config)=>void,busy:boolean,match:number|null,aprilMatch:number|null,error:string}){
 const [body,setBody]=useState(fmt(initial.body)),[max,setMax]=useState(fmt(initial.max)),[goal,setGoal]=useState(fmt(initial.goal)),[step,setStep]=useState(initial.step)
 const [post,setPost]=useState(initial.post==null?'':fmt(initial.post))
 const [april,setApril]=useState(initial.april==null?'':fmt(initial.april))
 const [message,setMessage]=useState('')
 const input=(label:string,v:string,fn:(v:string)=>void,placeholder='')=><label>{label}<div className="unit"><input inputMode="decimal" value={v} onChange={e=>fn(e.target.value)} placeholder={placeholder} maxLength={7}/><span>kg</span></div></label>
 return <Modal heading="Asetukset" close={close}><form onSubmit={e=>{e.preventDefault()
  const b=num(body),m=num(max),g=num(goal),p=post.trim()?num(post):null,a=april.trim()?num(april):null
  if(!(b>=30&&b<=250&&m>0&&m<=250&&g>=1&&g<=250&&(p===null||p>0&&p<=250)&&(a===null||a>0&&a<=250)))return setMessage('Tarkista painot. Kehonpainon tulee olla 30–250 kg, maksimilisäpainon yli 0 ja enintään 250 kg ja tavoitteen 1–250 kg.')
  save({body:b,max:m,post:p,april:a,goal:g,step})
 }}>
  <div className="fields"><div className="two">{input('Aamupaino',body,setBody)}{input('Tavoitelisäpaino',goal,setGoal)}</div>
  {input('Maksimilisäpaino · viikot 1–6',max,setMax)}
  {input('Maksimilisäpaino · viikot 7–14',post,setPost,max+' (sama)')}
  {match!=null&&match>0&&<button type="button" className="link left" onClick={()=>setPost(fmt(match))}><Trophy/>Käytä 13.2. tulosta {plus(match)} kg</button>}
  {input('Maksimilisäpaino · viikot 15–18',april,setApril,(post||max)+' (sama)')}
  {aprilMatch!=null&&aprilMatch>0&&<button type="button" className="link left" onClick={()=>setApril(fmt(aprilMatch))}><Trophy/>Käytä 10.4. tulosta {plus(aprilMatch)} kg</button>}
  <label>Lisäpainon pyöristys<select value={step} onChange={e=>setStep(Number(e.target.value))}>{[.25,.5,1,1.25,2.5].map(x=><option key={x} value={x}>{fmt(x)} kg</option>)}</select></label>
  <div className="info"><Info/><p>100 % on viikon suurin lisäpaino yhdellä toistolla. Aamupaino vaikuttaa vain kokonaismassan seurantaan. Syötä omat painosi esimerkkipainojen tilalle. Tyhjä kenttä jatkaa edellisen jakson maksimilla.</p></div>
  <p className="small">Nämä ovat jakson oletukset. Viikkokohtaiset painot ja aloitetun viikon laskentapohja säilyvät. Muokkaa niitä päiväkirjassa viikon tiedoista.</p>
  {(message||error)&&<p role="alert" className="err">{message||error}</p>}</div>
  <div className="foot"><button type="button" className="btn" onClick={close}>Peruuta</button><button className="primary" disabled={busy}><Check/>Tallenna asetukset</button></div>
 </form></Modal>
}

export function Goal({cfg,idx,open}:{cfg:Config,idx:number,open:()=>void}){
 const max=cycleMax(idx,cfg)
 const portion=Math.min(max/cfg.goal,1)
 return <section className="panel goal">
  <div className="bar"><h2>Tavoite</h2><button className="subtle edit" onClick={open}>Muokkaa</button></div>
  <div className="goalbox"><div><div className="bigfig">{plus(cfg.goal)} <span>kg</span></div><div className="meta">{max>=cfg.goal?'Tavoite saavutettu':fmt(cfg.goal-max)+' kg tavoitteeseen'}</div></div>
  <svg className="gauge" viewBox="0 0 106 106" role="img" aria-label={'Maksimi on '+Math.round(portion*100)+' prosenttia tavoitteesta'}>
    <circle cx="53" cy="53" r="44" stroke="#28333c" strokeWidth="9" fill="none"/>
    <circle cx="53" cy="53" r="44" stroke="var(--green)" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={String(portion*276.46)+' 277'} transform="rotate(-90 53 53)"/>
    <text x="53" y="60" fill="currentColor" fontSize="21" fontWeight="650" textAnchor="middle">{Math.round(portion*100)}%</text>
  </svg></div>

 </section>
}

export function Heatmap({idx,logs,go}:{idx:number,logs:Logs,go:(v:number)=>void}){
 const [hover,setHover]=useState<number|null>(null)
 const level=(p:number)=>p>=82?5:p>=62?4:p>=44?3:p>=26?2:1
 return <section className="panel heat">
 <div className="bar"><h2>Ohjelman kuormitus</h2><span className="meta">18 vko</span></div>
 <div className="map">
 <div/><span style={{gridColumn:'2 / 6'}}>Tammi</span><span style={{gridColumn:'6 / 10'}}>Helmi</span><span style={{gridColumn:'10 / 15'}}>Maalis</span><span style={{gridColumn:'15 / 19'}}>Huhti</span><span/>
 {short.map((d,j)=><div className="fragment" key={j}><span>{d}</span>{plan.map((_,w)=>{
  const i=w*3+j,l=logs[i],label=d+' '+fi(when(i))+' '+title(i)+' · '+(test(i)?'kolme yritystä':fmt(high(i))+' %')+(l?.skip?' · ohitettu':l?' · kirjattu':'')
  return <button aria-label={label} aria-current={idx===i} key={i} className={'cell lv'+level(high(i))+(test(i)?' competition':'')+(idx===i?' current':'')+(l?' logged':'')} onClick={()=>go(i)} onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(null)} onFocus={()=>setHover(i)} onBlur={()=>setHover(null)}>{l?(l.skip?<Minus/>:<Check/>):test(i)?<Trophy/>:null}</button>
 })}</div>)}
 </div>
 {hover===null?<div className="legend"><span>Kevyt</span>{[1,2,3,4,5].map(v=><i key={v} className={'lv'+v}/>)}<span>Raskas</span></div>:<div className="legend">{short[hover%3]} {fi(when(hover))} · {title(hover)} · {test(hover)?'3 yritystä':fmt(high(hover))+' %'}</div>}
 </section>
}

export function TimeButton({idx}:{idx:number}){
 const start=rest[idx%3]
 const [value,setValue]=useState(start), [end,setEnd]=useState(0),[open,setOpen]=useState(false)
 useEffect(()=>{if(!end)return
 const handle=setInterval(()=>{const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));setValue(remaining);if(!remaining)setEnd(0)},250)
 return ()=>clearInterval(handle)},[end])
 const toggle=()=>{if(end)setEnd(0);else {const v=value||start;setValue(v);setEnd(Date.now()+v*1000)}}
 const stamp=Math.floor(value/60)+':'+String(value%60).padStart(2,'0')
 return <><button className={'timer '+(end||!value?'running':'')} onClick={()=>setOpen(true)} aria-label="Palautusajastin"><Clock3/>{!value?'Valmis':end||value!==start?stamp:['3–4 min','2 min','4–5 min'][idx%3]}</button>
 {open&&<Modal heading="Palautusajastin" close={()=>setOpen(false)}><div className="watch"><button aria-label="Vähennä 15 sekuntia" className="btn" disabled={value<=15} onClick={()=>{setValue(value-15);if(end)setEnd(end-15000)}}><Minus/></button><b>{stamp}</b><button aria-label="Lisää 15 sekuntia" className="btn" disabled={value>=3600} onClick={()=>{setValue(value+15);if(end)setEnd(end+15000)}}><Plus/></button></div>
 <div className="foot"><button className="btn" onClick={()=>{setEnd(0);setValue(start)}}><RotateCcw/>Nollaa</button><button className="primary" onClick={toggle}>{end?<Pause/>:<Play/>}{end?'Tauko':value<start&&value?'Jatka':'Käynnistä'}</button></div></Modal>}</>
}
export function Instructions({i,e,cfg,close}:{i:number,e:Entry,cfg:Config,close:()=>void}){
 const peak=e.rows[0].pct??high(i)
 return <Modal heading="Lämmittely ja kuormitus" close={close}><div className="fields help">
 <h3>Lämmittely</h3><div className="lines"><div className="bar"><span>Ilman lisäpainoa</span><b>5 toistoa</b></div>
 {(i===35?[24,49,62,74.5]:[24,49,62]).filter(n=>n<peak&&calc(e.max,n,cfg.step)>0&&calc(e.max,n,cfg.step)<(e.rows[0].target??0)).map(n=><div key={n} className="bar"><span>{fmt(n)} %</span><b>{n===24?3:1} × {plus(calc(e.max,n,cfg.step))} kg</b></div>)}</div>
 <h3>Tavoitepainon laskenta</h3>
 <p>Kerro viikon maksimilisäpaino sarjan tehoprosentilla. Pyöristysväli on {fmt(cfg.step)} kg.</p>
 <div className="sample">{plus(e.max)} kg × {fmt(peak)} % ≈ {plus(e.rows[0].target??0)} kg</div>
 <h3>Kuorman säätö</h3>
 <p>Jos raskain veto on lähes maksimi, vähennä jäljellä olevien sarjojen tehoa 7,5 prosenttiyksikköä. Lopeta, jos kyynärpäähän tai olkapäähän sattuu.</p>
 <p>Kirjaa lisäpaino ilman kehonpainoa. Tee harjoitus terveenä. Voit jättää sarjan tyhjäksi, jos et tehnyt sitä.</p></div></Modal>
}

export function Program({idx,logs,go}:{idx:number,logs:Logs,go:(i:number)=>void}){
 return <><div className="pagehead"><div><h1>Harjoitusohjelma</h1><p>4.1.–9.5.2027 · 18 viikkoa · 54 harjoitusta</p><p>Kaikki prosentit lasketaan viikon maksimilisäpainosta.</p></div></div>
 <div className="season-overview"><Heatmap idx={idx} logs={logs} go={go}/></div>
 {[
  {start:0,end:6,name:'Helsinki · SM-kisat 13.2.',text:'Viikot 1–6. Nosta raskain harjoitusveto 87,5 prosenttiin maksimilisäpainosta. Kokeile avauspainoa 6.2. ja kevennä kisaviikolla.'},
  {start:6,end:14,name:'Hämeenlinna · Suomen Cup 10.4.',text:'Viikot 7–14. Palaudu ensin helmikuun kilpailusta. Nosta kuormia asteittain ja vähennä sarjoja. Raskain harjoitusveto on 27.3. ja avauspainon kokeilu 3.4. Lepää leuanvedosta 8.–9.4.'},
  {start:14,end:18,name:'Palautuminen ja perusvoima',text:'Viikot 15–18. Pidä ensimmäinen viikko kevyenä. Lisää sitten sarjoja ja painoa asteittain. Jätä vähintään kaksi puhdasta toistoa varastoon.'}
 ].map(({start,end,name,text})=><section className="panel program" key={start}><div className="progtitle"><h2>{name}</h2><p>{text}</p></div>
 <div className="prgrid titles"><span>Viikko</span>{['Ma · Voima','Ke · Nopeus','La · Päätreeni'].map(d=><span key={d}>{d}</span>)}</div>
 {plan.map((_,w)=>w>=start&&w<end?<div className={'prgrid '+(w===Math.floor(idx/3)?'chosen':'')} key={w}><div><strong>{w+1}. {stages[w]}</strong><small>{span(w)}</small></div>
 {short.map((d,k)=>{const i=w*3+k;return <button className={test(i)?"meetbutton":""} key={i} onClick={()=>go(i)}><span className="daylabel">{d} {fi(when(i))}</span><span>{test(i)?<><Trophy/>{title(i)} {fi(when(i))}</>:prescription(i)}</span>{logs[i]?.skip?<Minus/>:logs[i]?<CheckCircle2 className="green"/>:<ChevronRight/>}</button>})}</div>:null)}</section>)}
 </> 
}
