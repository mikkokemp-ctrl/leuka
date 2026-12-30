'use client'
import {useEffect,useRef,useState} from 'react'
import {BookOpen,CalendarDays,ChartNoAxesCombined,Settings,ChevronLeft,ChevronRight,ChevronDown,Check,Dumbbell,Zap,Mountain,Plus,Trash2,CheckCircle2,StickyNote,Ellipsis,RotateCcw,Lightbulb,CopyCheck,CalendarRange,SkipForward,CloudCheck,X,Trophy,CloudOff,LoaderCircle,LockKeyhole,Save,Pencil,Undo2} from 'lucide-react'
import {type Config,type Entry,type Logs,type Row,days,short,fi,when,span,stages,plan,fmt,plus,num,title,guide,make,initial,test,best} from './plan'
import {Modal,Goal,Heatmap,Preferences,Program,TimeButton,Instructions} from './controls'
import Macros from './macros'
import {emptyFood,foodSchema,type Food} from './food'
import {Utensils} from 'lucide-react'
import History from './history'
import {browserOnly,readJournal,writeJournal} from './store'
import {type Weekly,type Weeks,weekValues,asConfig,effortLabel,asAdded,raceEntry} from './plan'
import {WeekSummary,EditWeek} from './week'

type InputRow=Omit<Row,'kg'|'reps'>&{kg:string,reps:string}
type Draft=Omit<Entry,'rows'>&{rows:InputRow[]}
type Pop='measurement'|'prefs'|'guide'|'discard'|'remove'|'skip'|'week'|'options'|null
const draw=(e:Entry):Draft=>({...e,rows:e.rows.map(r=>({...r,kg:r.kg===null?'':fmt(r.kg),reps:r.reps===null?'':String(r.reps)}))})
const valid=(s:InputRow)=>num(s.kg)>=0&&num(s.kg)<=250&&Number.isInteger(num(s.reps))&&num(s.reps)>=0&&num(s.reps)<=100
const filled=(s:InputRow):InputRow=>({...s,kg:s.kg.trim()|| (s.target==null?'':fmt(s.target)),reps:s.reps.trim()||(s.count===null?'':String(s.count))})
const firstOpen=(data:Logs)=>Array.from({length:54},(_,i)=>i).find(i=>!data[i])??53

export default function Page(){
 const [tab,setTab]=useState(0),[idx,setIdx]=useState(0)
 const [cfg,setCfg]=useState<Config>(initial),[logs,setLogs]=useState<Logs>({})
 const [food,setFood]=useState<Food>(emptyFood)
 const [weeks,setWeeks]=useState<Weeks>({})
 const [drafts,setDrafts]=useState<Record<number,Draft>>({})
 const [busy,setBusy]=useState(false),[ready,setReady]=useState(false),[syncFail,setSyncFail]=useState(0)
 const [popup,pop]=useState<Pop>(null),[error,setError]=useState(''),[msg,notify]=useState('')
 const [notes,toggleNotes]=useState(false)
 const revisions=useRef<Record<string,number>>({})
 const noteRef=useRef<HTMLTextAreaElement>(null)
 const w=Math.floor(idx/3),d=idx%3
 const saved=logs[idx],changed=!!drafts[idx],skipped=saved?.skip&&!changed
 const match=best(logs[17])
 const aprilMatch=raceEntry(logs[41])?best(logs[41]):null
 const raceDay=test(idx)&&(!saved||saved.skip||raceEntry(saved))
 const [configured,setConfigured]=useState(false)
 const v=weekValues(w,cfg,weeks,logs),weekCfg=asConfig(cfg,v)
 const proposed=make(idx,weekCfg)
 const original=saved&&!saved.skip?saved:proposed
 const draft=drafts[idx]
 const e:Draft=draft&&!saved?{...draft,body:v.body,max:v.max,rows:draft.rows.map((r,j)=>({...r,target:proposed.rows[j]?.target??null}))}:draft??draw(original)
 const oldReference=e.max!==v.max
 const count=e.rows.filter(valid).length
 const blank=proposed.rows.length
 const dirty=Object.keys(drafts).length
 const open=(p:Pop)=>{if(!busy){setError('');pop(p)}}
 function go(i:number){
  if(busy||i<0||i>53)return
  setIdx(i);setTab(0);setError('');toggleNotes(false);pop(null)
  if(typeof window!=='undefined'&&window.scrollY>100)window.scrollTo(0,0)
 }
 function change(part:Partial<Draft>){
  setDrafts(prev=>({...prev,[idx]:{...e,...part,skip:false}}));setError('')
 }
 function discard(i:number){
  setDrafts(prev=>{const next={...prev};delete next[i];return next})
 }
 function edit(k:number,values:Partial<InputRow>){
  const rows=[...e.rows],old=rows[k]
  rows[k]={...old,...values}
  if(values.kg&&old.kg===''&&old.reps===''&&old.count!=null)rows[k].reps=String(old.count)
  change({rows})
 }
 function toast(s:string){notify(s)}
 useEffect(()=>{if(!msg)return;const t=setTimeout(()=>notify(''),3400);return ()=>clearTimeout(t)},[msg])
 useEffect(()=>{
  let cancel=false
  async function load(){
   try{
    const res=await readJournal()
    if(!res.ok){if(!cancel)setSyncFail(res.status);return}
    const result=await res.json() as {key:string,rev:number,value:Entry|Config|Weekly|Food|null}[]
    const data:Logs={},history:Weeks={}
    for(const {key,value,rev} of result){
     if(cancel)return
     if(key==='food')setFood(value?foodSchema.parse(value):emptyFood())
     else if(key==='config'){setCfg(value as Config);setConfigured(true)}
     else if(key.startsWith('week:')){if(value)history[Number(key.slice(5))]=value as Weekly}
     else if(value)data[Number(key)]=asAdded(value as Entry)
     revisions.current[key]=rev
    }
    if(!cancel){setWeeks(history);setLogs(data);setIdx(firstOpen(data));setReady(true)}
   }catch{if(!cancel)setSyncFail(-1)}
  }
  load()
  return ()=>{cancel=true}
 },[])
 useEffect(()=>{
  if(!dirty)return
  const protect=(ev:BeforeUnloadEvent)=>{ev.preventDefault();ev.returnValue=''}
  window.addEventListener('beforeunload',protect)
  return ()=>window.removeEventListener('beforeunload',protect)
 },[dirty])
 async function write(key:string,value:Entry|Config|Weekly|null){
  if(busy||!ready)return
  setBusy(true);setError('')
  try{
   const r=await writeJournal(key,value,revisions.current[key]??0)
   if(!r.ok)throw new Error(r.status===409?'Tietoja päivitettiin toisella välilehdellä. Ota merkinnät talteen ja päivitä sivu ennen uutta kirjausta.':r.status===400?'Tarkista päivä, painot ja toistot.':'Tallennus ei onnistunut. Tarkista selaimen tallennustila ja yritä uudelleen.')
   revisions.current[key]=(await r.json() as {rev:number}).rev
   if(key==='config'){
    setCfg(value as Config);setConfigured(true);toast('Asetukset tallennettu')
   }else if(key.startsWith('week:')){
    const wi=Number(key.slice(5))
    setWeeks(prev=>{const next={...prev};if(value)next[wi]=value as Weekly;else delete next[wi];return next})
    toast(value?'Viikon tiedot tallennettu':'Viikon oletukset palautettu')
   }else{
    const i=Number(key),entry=value as Entry|null
    setLogs(prev=>{const copy={...prev};if(entry)copy[i]=entry;else delete copy[i];return copy})
    discard(i);toggleNotes(false);toast(!entry?'Kirjaus poistettu':entry.skip?'Harjoitus ohitettu':'Harjoitus tallennettu')
   }
   pop(null)
  }catch(err){setError(err instanceof Error&&err.name==='Error'?err.message:'Tallennus epäonnistui. Yritä uudelleen.')}
  finally{setBusy(false)}
 }
 function save(){
  if(!e.day)return setError('Valitse harjoituspäivä.')
  const invalid=e.rows.findIndex(r=>!!(r.kg.trim()||r.reps.trim())&&!valid(r))
  if(invalid>=0)return setError('Sarja '+(invalid+1)+'. Anna paino (0–250 kg) ja toistot (0–100) tai jätä molemmat tyhjiksi.')
  if(raceDay&&e.rows.some(s=>num(s.reps)>1))return setError("Merkitse yritykseen 1 toisto tai hylättyyn vetoon 0.")
  if(!count)return setError('Kirjaa vähintään yksi sarja tai ohita treeni lisävalikosta.')
  write(String(idx),{...e,baseline:e.baseline??{body:v.defaultBody,max:v.defaultMax},skip:false,rows:e.rows.map(s=>({...s,kg:valid(s)?num(s.kg):null,reps:valid(s)?num(s.reps):null}))})
 }
 async function saveFood(next:Food){
  if(busy||!ready)return false
  setBusy(true);setError('')
  try{
   const r=await writeJournal('food',next,revisions.current.food??0)
   if(!r.ok)throw Error(r.status===409?'Makroja on muutettu toisessa ikkunassa. Päivitä sivu.':'Tallennus epäonnistui.')
   revisions.current.food=(await r.json() as {rev:number}).rev
   setFood(next);toast('Makrot tallennettu');return true
  }catch(err){setError(err instanceof Error?err.message:'Tallennus epäonnistui.');return false}
  finally{setBusy(false)}
 }
 const tabs=[BookOpen,CalendarDays,ChartNoAxesCombined,Utensils]
 return <>
  <header><div className="shell top">
   <button className="brand" disabled={!ready||busy} onClick={()=>go(firstOpen(logs))} aria-label="Vetoloki, ensimmäinen kirjaamaton treeni"><img src="./assets/favicon.svg" alt="" width="34" height="34"/>Vetoloki</button>
   <div className="vline"/>
   <nav>{tabs.map((Ic,j)=><button disabled={!ready||busy} key={j} className={j===tab?'active':''} onClick={()=>{setTab(j);setError('')}}><Ic/>{['Päiväkirja','Ohjelma','Kehitys','Makrot'][j]}</button>)}</nav>
   <div className="right"><button disabled={!ready||busy} title="Asetukset" className="settings" aria-label="Asetukset" onClick={()=>open('prefs')}><Settings/><span>Asetukset</span></button><span className="avatar" aria-label="Vetoloki" title="Tiedot tallentuvat tähän selaimeen">V</span></div>
  </div></header>
  <main className="shell">
  {!ready?<div className="loading">{syncFail?<><CloudOff/><h2>Treenejä ei voitu ladata</h2><p>Selaimen tallennustila ei ole käytettävissä tai tallennettu tiedosto ei avaudu. Tarkista selaimen asetukset.</p><button className="btn" onClick={()=>location.reload()}>Yritä uudelleen</button></>:<><LoaderCircle className="spin"/>Haetaan treenejä…</>}</div>:
  tab===3?<Macros data={food} save={saveFood} busy={busy} error={error}/>:tab===1?<Program idx={idx} logs={logs} go={go}/>:tab===2?<History food={food} logs={logs} go={go} weeks={weeks} cfg={cfg} dirty={!!dirty}/>:<>
   <div className="pagehead">
    <div><div className="heading"><h1>Lisäpainoleuanveto</h1><span className="stage">{stages[w]}</span></div>
    <p>{span(w,true)} <span className="mid">·</span> {short.filter((_,k)=>logs[w*3+k]&&!logs[w*3+k].skip).length}/3 treeniä tehty</p></div>
    <div className="switcher">
     <button disabled={busy||!w} aria-label="Edellinen viikko" onClick={()=>go(idx-3)}><ChevronLeft/></button>
     <button disabled={busy} className="pick" onClick={()=>open('week')}><CalendarRange/>Viikko {w+1}<ChevronDown/></button>
     <button disabled={busy||w===17} aria-label="Seuraava viikko" onClick={()=>go(idx+3)}><ChevronRight/></button>
    </div>
   </div>
   {browserOnly&&!configured&&<div className="localnote">Käytössä ovat esimerkkipainot. Syötä omat lähtötiedot tai palauta varmuuskopio Kehitys-välilehdellä.<button className="link" onClick={()=>open('prefs')}>Aseta painot</button></div>}
   {idx>=17&&idx<41&&match!=null&&match>0&&cfg.post===null&&<div className="panel callout"><Trophy/><span>Tuloksesi 13.2. on {plus(match)} kg. Käytetäänkö sitä viikkojen 7–14 maksimina?</span><button className="btn" disabled={busy} onClick={()=>write('config',{...cfg,post:match})}>Käytä tulosta</button></div>}
   {idx>=41&&aprilMatch!=null&&aprilMatch>0&&cfg.april==null&&<div className="panel callout"><Trophy/><span>Tuloksesi 10.4. on {plus(aprilMatch)} kg. Käytetäänkö sitä viikkojen 15–18 maksimina?</span><button className="btn" disabled={busy} onClick={()=>write('config',{...cfg,april:aprilMatch})}>Käytä tulosta</button></div>}
   {w===13&&<div className="raceinfo"><Trophy/><b>Suomen Cup · Hämeenlinna 10.4.</b><span>Viimeiset kevyet vedot keskiviikkona 7.4. Torstaina ja perjantaina lepoa leuanvedosta.</span></div>}
   <div className="columns">
    <div className="maincol">
     <div className="days">{[Dumbbell,Zap,Mountain].map((Icon,j)=>{
      const i=w*3+j,Icon2=test(i)?Trophy:Icon
      return <button key={i} className={'day '+(j===d?'sel':'')} aria-pressed={j===d} disabled={busy} onClick={()=>go(i)}>
      <span className="dayicon"><Icon2/></span><span className="daytext"><span><span className="full">{days[j]}</span><span className="abbr">{short[j]}</span> {fi(when(i))}</span><b>{title(i)}</b></span>
      {drafts[i]?<Pencil className="status amber"/>:logs[i]?.skip?<SkipForward className="status"/>:logs[i]?<CheckCircle2 className="status green"/>:null}
      </button>
     })}</div>
     <section className="panel workout">
      <div className="worktitle bar">
       <div className="group"><h2>{raceDay?'Yritykset':'Työsarjat'}</h2><span className={'chip '+(count===e.rows.length?'complete':'')}>{skipped?'Ohitettu':count+' / '+e.rows.length}</span></div>
       <div className="group actions">{!raceDay&&<TimeButton key={idx} idx={idx}/>}<button aria-label="Treenin lisävalinnat" disabled={busy} onClick={()=>open('options')} className="square ghost"><Ellipsis/></button></div>
      </div>
      {oldReference&&<p className="savedbase">Alkuperäinen maksimilisäpaino oli {plus(e.max)} kg. Toteutunutta lisäpainoa verrataan viikon nykyiseen maksimiin ({plus(v.max)} kg).</p>}
      {skipped?<div className="empty"><SkipForward/><h3>Ohitettu harjoitus</h3><button className="btn" onClick={()=>change({skip:false})}>Kirjaa harjoitus</button></div>:<>
      <fieldset disabled={busy}>
      <div className="series labels"><span>{raceDay?'Yritys':'Sarja'}</span><span>Teho</span><span>Tavoite</span><span>Lisäpaino</span><span>Toistot</span><span/></div>
      {e.rows.map((s,k)=>{
       const ok=valid(s),extra=k>=blank
       const comparison=ok&&num(s.reps)>0?effortLabel(v.max,num(s.kg)):''
       const intensity=s.pct==null?'':raceDay&&k===1&&s.pct===97.5?'95–100 %':fmt(s.pct)+' %'
       return <div key={idx+'-'+k} className={'series line '+(ok?'done':'')}>
        <div className="number">{k+1}</div>
        <span className="pct">{intensity||'–'}</span>
        <span className="target" data-power={intensity}>{s.target===null?(extra?'Vapaa':'Valitse itse'):<>{s.count} × {plus(s.target)}<span className="kg"> kg</span></>}</span>
        <div className="actual"><div className="unit"><input aria-label={'Sarja '+(k+1)+', lisäpaino kg'} type="text" inputMode="decimal" maxLength={7} placeholder="–" value={s.kg} onChange={ev=>{const v=ev.target.value;if(/^\d{0,3}([.,]\d{0,2})?$/.test(v))edit(k,{kg:v})}}/><span>kg</span></div>
        {comparison&&<small title="Lisäpaino prosentteina viikon maksimilisäpainosta"><span>Toteuma </span>{comparison}</small>}</div>
        <input aria-label={'Sarja '+(k+1)+', toistot'} type="text" inputMode="numeric" placeholder={s.count==null?'–':String(s.count)} value={s.reps} maxLength={3} onChange={ev=>{if(/^\d*$/.test(ev.target.value))edit(k,{reps:ev.target.value})}}/>
        {extra?<button className="square ghost trash" aria-label={'Poista lisäsarja '+(k+1)} onClick={()=>change({rows:e.rows.filter((_,l)=>l!==k)})}><X/></button>:
        <button className={'tick '+(ok?'checked':'')} aria-label={(ok?'Tyhjennä sarja ':'Täytä sarja ')+(k+1)} title={ok?'Tyhjennä sarja':'Täytä suunniteltu sarja'} aria-pressed={ok} onClick={()=>{if(!ok&&s.target==null&&!s.kg)return setError('Syötä viimeisen yrityksen paino itse.');edit(k,ok?{kg:'',reps:''}:filled(s))}}><Check/></button>}
       </div>
      })}
      <div className="bar extras">
       {!raceDay?<button className="link" disabled={e.rows.length>=35} onClick={()=>change({rows:[...e.rows,{kg:'',reps:'',target:null,pct:null,count:null}]})}><Plus/>Lisää sarja</button>:<span className="small">Hylätty veto = 0 toistoa</span>}
       {!raceDay&&<button className="subtle copy" disabled={count===e.rows.length} onClick={()=>change({rows:e.rows.map(s=>s.target===null?s:filled(s))})}><CopyCheck/>Täytä tavoitteilla</button>}
      </div>
      {notes&&<div className="detail"><label>Harjoituspäivä<input type="date" value={e.day} onChange={ev=>change({day:ev.target.value})}/></label><label>Muistiinpanot<textarea ref={noteRef} aria-label="Muistiinpanot" value={e.note} onChange={ev=>change({note:ev.target.value})} maxLength={1500} placeholder="Miltä vedot tuntuivat?"/></label></div>}
      </fieldset>
      {error&&!popup&&<p role="alert" className="err inlineerr">{error}</p>}
      <div className="bar workfoot">
       <button className="subtle notes" onClick={()=>{toggleNotes(!notes);if(!notes)setTimeout(()=>noteRef.current?.focus(),20)}}><StickyNote/>{notes?'Sulje tiedot':e.note?'Näytä muistiinpanot':'Muistiinpanot'}</button>
       {saved&&!changed&&idx<53?<button className="primary" onClick={()=>go(idx+1)}>Seuraava treeni</button>:
       <button className="primary" disabled={busy||!!(saved&&!changed)} onClick={save}>{busy?<LoaderCircle className="spin"/>:<Save/>}{busy?'Tallennetaan…':saved&&!changed?'Tallennettu':saved?'Tallenna muutokset':'Tallenna treeni'}</button>}
      </div></>}
     </section>
     <div className="under">
     {changed?<span className="amber"><Pencil/>Tallentamattomia muutoksia</span>:saved?<span className="green"><CloudCheck/>{skipped?'Ohitettu':'Tallennettu'} {fi(saved.day,true)}</span>:<span><LockKeyhole/>Tiedot tallentuvat tähän selaimeen</span>}
     {changed?<button className="subtle" disabled={busy} onClick={()=>open('discard')}><Undo2/>Kumoa</button>:!!dirty&&<button className="subtle" onClick={()=>go(Number(Object.keys(drafts)[0]))}>Avaa luonnos ({dirty})</button>}
     </div>
    </div>
    <aside><WeekSummary w={w} v={v} item={weeks[w]} busy={busy} open={()=>open('measurement')}/>
     <Goal cfg={weekCfg} idx={idx} open={()=>open('prefs')}/>
     <Heatmap logs={logs} idx={idx} go={go}/>
     <section className="panel advice"><div className="group"><Lightbulb/><h2>Harjoitusohje</h2></div><p>{guide(idx)}</p><button className="link" onClick={()=>open('guide')}>Lämmittely ja kuormitus</button></section>
    </aside>
   </div>
  </>}
  </main>
  {popup==='measurement'&&<EditWeek w={w} v={v} item={weeks[w]} busy={busy} close={()=>open(null)} save={value=>write('week:'+w,value)} error={error}/>}
  {popup==='prefs'&&<Preferences initial={cfg} close={()=>open(null)} save={c=>write('config',c)} busy={busy} match={match} aprilMatch={aprilMatch} error={error}/>}
  {popup==='guide'&&<Instructions i={idx} cfg={cfg} e={original} close={()=>open(null)}/>}
  {popup==='week'&&<Modal heading="Valitse viikko" close={()=>open(null)}><div className="weeklist">{plan.map((_,j)=><button key={j} className={w===j?'highlight':''} onClick={()=>go(3*j+d)}><b>Vko {j+1}</b><span>{span(j)}</span><span>{stages[j]}</span>{j===w?<Check/>:<span>{short.filter((_,k)=>logs[j*3+k]&&!logs[j*3+k].skip).length}/3</span>}</button>)}</div></Modal>}
  {popup==='options'&&<Modal heading="Treenin valinnat" close={()=>open(null)}><div className="choices">
   {!skipped&&<button onClick={()=>{open(null);toggleNotes(true)}}><CalendarDays/>Muokkaa päivää ja muistiinpanoja</button>}
   {changed&&<button onClick={()=>open('discard')}><RotateCcw/>Kumoa tallentamattomat muutokset</button>}
   {!saved&&<button onClick={()=>open('skip')}><SkipForward/>Ohita treeni</button>}
   {saved&&<button className="danger" onClick={()=>open('remove')}><Trash2/>Poista kirjaus</button>}
  </div></Modal>}
  {(popup==='discard'||popup==='remove'||popup==='skip')&&<Modal heading={popup==='discard'?'Kumotaanko muutokset?':popup==='skip'?'Ohitetaanko treeni?':'Poistetaanko kirjaus?'} close={()=>open(null)}>
   <div className="fields"><p>{title(idx)} · {fi(when(idx),true)}</p><p>{popup==='remove'?'Toteumat ja muistiinpanot poistetaan. Alkuperäinen ohjelma säilyy.':popup==='skip'?'Treeni merkitään ohitetuksi. Voit kirjata sen myöhemmin. Mahdollinen luonnos poistuu.':'Tämän treenin tallentamattomat muutokset poistuvat.'}</p>{error&&<p className="err">{error}</p>}</div>
   <div className="foot"><button className="btn" onClick={()=>open(null)}>Peruuta</button><button className="btn danger" disabled={busy} onClick={()=>{
    if(popup==='discard'){discard(idx);toggleNotes(false);open(null)}
    else write(String(idx),popup==='remove'?null:{...proposed,skip:true})
   }}>{popup==='remove'?'Poista':popup==='skip'?'Ohita':'Kumoa muutokset'}</button></div>
  </Modal>}
  {msg&&<div role="status" className="toast"><CheckCircle2/>{msg}</div>}
 </>
}
