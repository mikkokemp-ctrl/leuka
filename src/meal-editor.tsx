'use client'
import {useState,type FormEvent} from 'react'
import {Plus,Search,Check,X,TriangleAlert} from 'lucide-react'
import {Modal} from './controls'
import {fmt,num} from './plan'
import {type Food,type Meal,type Part,type Values,type Product,foodSchema} from './food'
import {type Index,type Choice,type Draft,parseMeal,selected,makePart,totalParts,perHundred,normalize,round,asValues} from './catalog'
export const titles=['Energia','Proteiini','Hiilihydraatit','Rasva']
export const unit=(i:number)=>i?'g':'kcal'
export const show=(v:number,i:number)=>fmt(i?Math.round(v*10)/10:Math.round(v))+' '+unit(i)
export const brief=(v:number[])=>'Proteiini '+show(v[1],1)+' · HH '+show(v[2],2)+' · Rasva '+show(v[3],3)
const isNumber=(s:string)=>/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(s.trim())&&num(s)<=50000
const isMass=(s:string)=>isNumber(s)&&num(s)>=0.01
type Shared={book:Food,busy:boolean,save:(next:Food)=>Promise<boolean>,error:string,close:()=>void}
export type Start={kind:'meal'|'manual'|'own'|'recipe'|'targets',day:string,index?:number,rows?:Draft[],product?:Product,meal?:Meal,query?:string}
function Nutrients({fields,put,goal=false}:{fields:string[],put:(a:string[])=>void,goal?:boolean}){
 const kcal=calories(fields)
 return <><div className="foodinputs">{titles.map((l,i)=><label key={l}>{l} ({unit(i)})<input inputMode="decimal" value={fields[i]} maxLength={9} placeholder={goal?'Ei tavoitetta':i?'Anna määrä':Number.isFinite(kcal)?String(kcal):'Automaattinen'} onChange={e=>put(fields.map((v,k)=>k===i?e.target.value:v))}/></label>)}</div>
 <p className="small">{goal?'Voit asettaa vain haluamasi tavoitteet. Tyhjennä kenttä poistaaksesi tavoitteen.':'Kun energia on tyhjä, arvio lasketaan grammoista (4, 4 ja 9 kcal/g). Käytä nollaa, jos ravintoainetta ei ole.'}</p></>
}
function calories(fields:string[]){return Math.round(num(fields[1])*4+num(fields[2])*4+num(fields[3])*9)}
function getValues(fields:string[]){
 if(!fields.slice(1).every(isNumber)||fields[0].trim()&&!isNumber(fields[0]))return null
 const v=fields.map(num)
 if(!fields[0].trim())v[0]=calories(fields)
 return v.every(n=>n>=0&&n<=50000)?asValues(v):null
}
const blank=()=>['','','','']
const uid=()=>'u_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9)
function upsert(book:Food,p:Product):Food{
 return {...book,own:[p,...book.own.filter(x=>x.id!==p.id)]}
}
function nameInUse(book:Food,name:string,id?:string){return book.own.some(x=>x.id!==id&&normalize(x.name)===normalize(name))}
export function SimpleEditor({book,busy,save,close,error,initial,onCreate}:{initial:Start,onCreate?:(p:Product)=>void}&Shared){
 const {kind,product,meal,day}=initial,goal=kind==='targets',own=kind==='own'
 const [name,rename]=useState(product?.name??meal?.name??initial.query??'')
 const [serving,portion]=useState(fmt(product?.serving??100)),[dl,density]=useState(product?.dl?fmt(product.dl):'')
 const [fields,put]=useState(goal?book.goals.map(v=>v==null?'':fmt(v)):(product?.per??meal?.values)?.map(fmt)??blank())
 const [problem,warn]=useState('')
 async function submit(e:FormEvent){
  e.preventDefault();warn('')
  let next=book
  let made:Product|undefined
  if(goal){
   if(fields.some(s=>s.trim()&&!isMass(s)))return warn('Anna positiivinen luku tai tyhjennä kenttä.')
   next={...book,goals:fields.map(s=>s.trim()?num(s):null) as Food['goals']}
  }else{
   if(!name.trim())return warn('Anna nimi.')
   const values=getValues(fields)
   if(!values)return warn('Tarkista makrot. Anna jokainen määrä grammoina, myös nollat.')
   if(own){
    if(!isMass(serving)||dl.trim()&&!isMass(dl))return warn('Tarkista annospaino ja desilitran paino.')
    if(values[0]>1000||values.slice(1).reduce((a,b)=>a+b,0)>101)return warn('Tarkista pakkauksen arvot sataa grammaa kohti.')
    if(nameInUse(book,name,product?.id))return warn('Tämä nimi on jo käytössä. Valitse uusi nimi tai muokkaa vanhaa ruokaa.')
    made={id:product?.id??uid(),name:name.trim(),serving:num(serving),dl:dl.trim()?num(dl):undefined,per:values}
    next=upsert(book,made)
   }else{
    const rows=[...(book.days[day]??[])]
    rows[initial.index??rows.length]={name:name.trim(),values}
    next={...book,days:{...book.days,[day]:rows}}
   }
  }
  if(!foodSchema.safeParse(next).success)return warn('Tarkista tiedot. Päivään mahtuu 50 ateriaa ja kokoelmaan 500 ruokaa.')
  if(await save(next)){if(made&&onCreate)onCreate(made);else close()}
 }
 return <Modal heading={goal?'Päivän tavoitteet':own?'Oma ruoka':initial.index!=null?'Muokkaa ateriaa':'Kirjaa makrot käsin'} close={close}><form onSubmit={submit}>
 <fieldset className="fields" disabled={busy}>
 {!goal&&<label>{own?'Ruoan nimi':'Aterian nimi'}<input autoFocus maxLength={180} value={name} onChange={e=>rename(e.target.value)}/></label>}
 {own&&<><div className="two"><label>Annos tai kappale (g)<input inputMode="decimal" value={serving} onChange={e=>portion(e.target.value)}/></label><label>1 dl (g), valinnainen<input inputMode="decimal" value={dl} onChange={e=>density(e.target.value)}/></label></div><b>Ravintoarvot / 100 g</b></>}
 <Nutrients fields={fields} put={put} goal={goal}/>
 {(problem||error)&&<p role="alert" className="err">{problem||error}</p>}</fieldset>
 <div className="foot"><button type="button" className="btn" disabled={busy} onClick={close}>Peruuta</button><button className="primary" disabled={busy}>{goal?'Tallenna tavoitteet':own?'Tallenna ruoka':'Tallenna ateria'}</button></div></form></Modal>
}
export const asDraft=(part:Part):Draft=>({part,query:part.name,raw:part.name,grams:fmt(part.grams),note:''})
function asPart(d:Draft):Part|undefined{
 if(!d.part||!isMass(d.grams))return
 return {...d.part,grams:round(num(d.grams))}
}
function Finder({db,query,choose,cancel,create}:{db:Index,query:string,choose:(f:Choice)=>void,cancel:()=>void,create:(q:string)=>void}){
 const [q,set]=useState(query),[limit,more]=useState(12)
 const items=db.search(q)
 return <div className="finder">
 <div className="bar"><label className="findinput"><Search/><input autoFocus aria-label="Hae ruoka-ainetta" placeholder="Hae nimellä, esim. uunilohi" value={q} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(items.length===1)choose(items[0])}}} onChange={e=>{set(e.target.value);more(12)}}/></label><button aria-label="Sulje haku" type="button" className="square" onClick={cancel}><X/></button></div>
 <div className="bar finderhead"><span>{items.length?items.length+' osumaa · / 100 g':'Ei osumia'}</span><button className="link" type="button" onClick={()=>create(q)}><Plus/>Oma ruoka</button></div>
 <div className="results">{items.slice(0,limit).map(f=><button type="button" key={f.id} onClick={()=>choose(f)}><span>{f.name}<small>{f.origin} · {brief(f.per)}</small></span><b>{show(f.per[0],0)}</b></button>)}{items.length>limit&&<button type="button" className="link" onClick={()=>more(limit+25)}>Näytä lisää</button>}</div>
 </div>
}
function hintName(rows:Draft[]){
 if(rows.length===1)return rows[0].part?.name??rows[0].query
 return rows.slice(0,3).map(r=>r.part?.name.split(',')[0]??r.query).join(', ').slice(0,105)+(rows.length>3?'…':'')
}
export function Builder(props:Shared&{db:Index,initial:Start}){
 const {db,book,save,close,busy,error,initial}=props
 const {day,product}=initial,recipe=initial.kind==='recipe'
 const [draft,setDraft]=useState<Draft[]>(initial.rows??initial.meal?.items?.map(asDraft)??product?.items?.map(asDraft)??[])
 const [name,rename]=useState(product?.name??initial.meal?.name??'')
 const [count,divide]=useState(fmt(product?.yieldCount??1))
 const [also,remember]=useState(false),[query,type]=useState(''),[problem,warn]=useState('')
 const [finder,find]=useState<number|null>(initial.query!=null?-1:null)
 const [create,newFood]=useState<string|null>(null)
 const [revision,update]=useState(0)
 const valid=draft.map(asPart).filter((v):v is Part=>!!v)
 const total=totalParts(valid),grams=round(valid.reduce((s,p)=>s+p.grams,0))
 const missing=draft.length-valid.length
 const servings=recipe&&isMass(count)?num(count):1
 function modify(i:number,rows:Draft[]){
  const list=draft.slice()
  if(i<0)list.push(...rows)
  else list.splice(i,1,...rows)
  setDraft(list);warn('');find(null)
 }
 function choose(f:Choice){
  const was=finder!=null&&finder>=0?draft[finder]:undefined
  const next=selected(f,was?.quantity,was?.raw)
  if(was?.manualMass){
   next.grams='';next.note='Anna määrä grammoina';next.manualMass=true
  }else if(was?.part&&!was.quantity&&isMass(was.grams)){next.grams=was.grams;next.note='Tarkista määrä'}
  modify(finder??-1,[next])
 }
 function expand(i:number,f:Choice){
  const scale=num(draft[i].grams)/((f.items??[]).reduce((s,p)=>s+p.grams,0)||1)
  if(!name&&draft.length===1)rename(f.name)
  modify(i,(f.items??[]).map(p=>asDraft({...p,grams:round(p.grams*scale)})))
 }
 function append(){
  if(!query.trim())return
  modify(-1,parseMeal(query,db));type('')
 }
 async function submit(){
  if(query.trim())return warn('Lisää kirjoittamasi ruoat listaan tai tyhjennä tekstikenttä.')
  if(!draft.length||missing)return warn('Tarkista kaikki ruoat ja määrät ennen tallennusta.')
  if(draft.length>80||grams>50000)return warn('Jaa kirjaus pienempiin osiin. Yhteen kirjaukseen mahtuu 80 riviä ja 50 kg.')
  let next=book
  const title=name.trim()||hintName(draft)
  if(recipe||also){
   if(!name.trim())return warn('Anna reseptille nimi yläkentässä.')
   if(!isMass(count)||servings<1||servings>1000||grams/servings<.01)return warn('Anna annosmäärä väliltä 1–1 000.')
   if(nameInUse(book,title,product?.id))return warn('Tämä nimi on jo käytössä. Valitse uusi nimi tai muokkaa vanhaa reseptiä.')
   const item:Product={id:product?.id??uid(),name:title,serving:round(grams/servings),per:perHundred(valid,grams),items:valid,yieldCount:servings}
   next=upsert(book,item)
  }
  if(!recipe){
   const list=[...(book.days[day]??[])]
   list[initial.index??list.length]={name:title,values:total,items:valid}
   next={...next,days:{...book.days,[day]:list}}
  }
  if(!foodSchema.safeParse(next).success)return warn('Tarkista tiedot. Päivään mahtuu 50 ateriaa, kokoelmaan 500 ruokaa.')
  if(await save(next))close()
 }
 function openFinder(i:number){update(r=>r+1);find(i);warn('')}
 function renderFinder(i:number){
  return finder===i?<Finder key={revision} db={db} query={i<0?'':draft[i]?.query??''} choose={choose} cancel={()=>find(null)} create={newFood}/>:null
 }
 if(create!==null)return <SimpleEditor {...props} initial={{kind:'own',day,query:create}} close={()=>newFood(null)} onCreate={p=>{newFood(null);choose({id:p.id,name:p.name,origin:'Oma',per:p.per,units:[p.serving,0,0,p.serving,0,0,p.dl??0],aliases:[]})}}/>
 return <Modal heading={recipe?(product?'Muokkaa reseptiä':'Uusi resepti'):initial.index!=null?'Muokkaa ateriaa':'Tarkista ateria'} close={close}>
 <fieldset disabled={busy} className="builder">
 <div className="buildbody">
 <div className={'mealname '+(recipe?'splitmeal':'')}><label>{recipe?'Reseptin nimi':'Aterian nimi'}<input maxLength={180} value={name} placeholder={recipe?'Esim. Aamupuuroni':hintName(draft)||'Esim. lounas'} onChange={e=>rename(e.target.value)}/></label>
 {recipe&&<label>Annoksia<input inputMode="decimal" value={count} onChange={e=>divide(e.target.value)}/></label>}</div>
 {recipe&&<p className="small">Lisää koko reseptin ainekset. Annosmäärä jakaa ne yhtä suuriin osiin.</p>}
 {draft.length>0&&<div className="ingredients">
 {draft.map((d,i)=>{
  const part=asPart(d),candidate=d.part&&db.lookup.get(d.part.ref),f=candidate?.per.every((v,n)=>v===d.part?.per[n])?candidate:undefined
  return <div key={i} className={'ingredient '+(!part?'unresolved':'')}>
  <div className="ingline"><div className="ingdesc">
   <b>{d.part?.name??<><TriangleAlert/> {d.raw}</>}</b>
   <small>{!d.part?'Ruokaa ei tunnistettu':!part?'Anna määrä grammoina':[d.raw!==d.part.name?d.raw:'',d.note].filter(Boolean).join(' · ')||'Määrä grammoina'}</small>
   <div className="inglinks"><button className="link" onClick={()=>openFinder(i)}>{d.part?'Vaihda':'Valitse ruoka'}</button>
   {f?.items&&part&&!f.items.some(p=>p.ref===f.id)&&<button className="link" onClick={()=>expand(i,f)}>Näytä ainekset</button>}</div>
  </div>
  {d.part?<label className="unit"><input aria-label={d.part.name+' grammoina'} inputMode="decimal" maxLength={9} value={d.grams} onChange={e=>modify(i,[{...d,quantity:undefined,manualMass:false,note:'Muokattu määrä',grams:e.target.value}])}/><span>g</span></label>:<span/>}
  <strong>{part?show(part.grams*part.per[0]/100,0):'–'}</strong>
  <button className="square ghost" aria-label={'Poista rivi '+(i+1)} onClick={()=>modify(i,[])}><X/></button></div>
  {renderFinder(i)}
  </div>
 })}</div>}
 {finder===-1?renderFinder(-1):<div className="morefood"><textarea aria-label="Lisää aineksia tekstinä" placeholder="Lisää aineksia, esim. 1 dl marjoja, 200 g rahkaa" value={query} maxLength={2500} onChange={e=>type(e.target.value)}/><div className="bar"><button className="link" onClick={()=>openFinder(-1)}><Search/>Hae ruokia</button><button className="btn" disabled={!query.trim()} onClick={append}><Plus/>Lisää listaan</button></div></div>}
 {!recipe&&<label className="ticklabel"><input type="checkbox" checked={also} onChange={e=>remember(e.target.checked)}/>Tallenna myös omaksi reseptiksi (1 annos)</label>}
 </div>
 <div className="buildfoot">
 <div className="sumline"><b>{recipe?'Annos':'Yhteensä'} · {fmt(round(grams/servings))} g</b><strong>{show(total[0]/servings,0)}</strong></div>
 <div className="small">{brief(total.map(n=>n/servings))}</div>
 {missing>0&&<p className="amber" role="status">Tarkistettavia rivejä {missing}. Ne puuttuvat summasta.</p>}
 {(problem||error)&&<p role="alert" className="err">{problem||error}</p>}
 <div className="buildactions"><button className="btn" onClick={close}>Peruuta</button><button className="primary" disabled={busy||!!missing||!draft.length} onClick={submit}><Check/>{recipe?'Tallenna resepti':'Tallenna ateria'}</button></div>
 </div>
 </fieldset></Modal>
}
