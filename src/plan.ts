export type Config={body:number,max:number,post:number|null,april?:number|null,goal:number,step:number}
export const initial:Config={body:80,max:55,post:null,goal:60,step:.5}
export type Row={kg:number|null,reps:number|null,pct:number|null,count:number|null,target:number|null}
export type Entry={basis?:'added',baseline?:{body:number,max:number},body:number,max:number,rows:Row[],day:string,note:string,skip:boolean}
export type Logs=Record<number,Entry>
type Part=[number,number,number]
type Week=[Part,Part,Part,Part?]
// Sets, reps and percentage of the weekly maximum added weight.
export const plan:Week[]=[
 [[4,4,44],[5,2,24],[1,1,69.5],[3,3,49]],
 [[5,3,49],[5,2,29],[1,1,74.5],[4,2,56.5]],
 [[4,3,56.5],[5,2,34],[1,1,80],[3,2,62]],
 [[4,2,62],[4,2,29],[1,1,87.5],[3,1,69.5]],
 [[3,2,54.5],[3,2,24],[1,1,82],[2,1,54.5]],
 [[2,2,36],[2,1,24],[3,1,100]],
 [[2,3,11],[3,2,11],[3,3,24]],
 [[4,4,39],[4,2,24],[3,3,52]],
 [[5,3,52],[5,2,29],[1,1,69.5],[3,3,54.5]],
 [[4,3,56.5],[5,2,31],[1,1,77],[3,2,62]],
 [[4,2,62],[4,2,29],[1,1,82],[3,2,62]],
 [[3,2,64.5],[4,2,29],[1,1,87.5],[2,1,69.5]],
 [[3,2,52],[3,2,24],[1,1,82],[1,1,49]],
 [[2,2,36],[2,1,24],[3,1,100]],
 [[2,3,11],[3,2,11],[3,3,24]],
 [[3,4,31],[4,2,18.5],[3,3,44]],
 [[4,4,39],[5,2,24],[4,3,52]],
 [[5,3,46.5],[5,2,29],[4,2,59]]
]
export const stages=['Kisajakso','Kisajakso','Kisajakso','Kisajakso','Kevennys','Kisaviikko','Palautuminen','Perusvoima','Voima','Maksimivoima','Maksimivoima','Viimeistely','Kevennys','Kisaviikko','Palautuminen','Perusvoima','Perusvoima','Perusvoima']

export const cycleMax=(i:number,c:Config)=>i<18?c.max:i<42?c.post??c.max:c.april??c.post??c.max
export const days=['Maanantai','Keskiviikko','Lauantai']
export const short=['Ma','Ke','La']
export const test=(i:number)=>i===17||i===41
export const title=(i:number)=>i===17?'SM-kisat':i===41?'Suomen Cup':[6,14].includes(Math.floor(i/3))?['Palauttava','Tekniikka','Kevyt voima'][i%3]:[5,13].includes(Math.floor(i/3))?['Kevyt voima','Herättely','Kisa'][i%3]:i===14||i===38?'Avausveto':i>=45&&i%3===2?'Perusvoima':['Voima','Nopeus','Maksimivoima'][i%3]
export const rest=[210,120,270]
export const parts=(i:number):Part[]=>{
 const w=plan[Math.floor(i/3)],j=i%3
 return j===2&&w[3]?[w[2],w[3]]:[w[j]!]
}
export const high=(i:number)=>parts(i)[0][2]
export const fmt=(n:number)=>String(Math.round(n*100)/100).replace('.',',')
export const plus=(n:number)=>(n>0?'+':'')+fmt(n)
export const num=(s:string)=>s.trim()===''?NaN:Number(s.trim().replace(',','.'))
export const calc=(max:number,pct:number,step:number)=>Math.max(0,Math.round((max*pct/100+1e-8)/step)*step)
export const when=(i:number)=>new Date(Date.UTC(2027,0,4+Math.floor(i/3)*7+[0,2,5][i%3])).toISOString().slice(0,10)
export const fi=(iso:string,year=false)=>{
 const [y,m,d]=iso.split('-')
 return Number(d)+'.'+Number(m)+'.'+(year?y:'')
}
const month=['tammi','helmi','maalis','huhti','touko','kesä','heinä','elo','syys','loka','marras','joulu']
export function span(w:number,wide=false){
 const a=new Date(when(w*3)), b=new Date(a.getTime()+6*86400000)
 const l=a.getUTCMonth()===b.getUTCMonth()?a.getUTCDate()+'.':fi(when(w*3))
 return l+'–'+b.getUTCDate()+'.'+(wide?' '+month[b.getUTCMonth()]+'kuuta 2027':(b.getUTCMonth()+1)+'.')
}
export function prescription(i:number){
 if(test(i))return '82 % · 95–100 % · oma valinta'
 return parts(i).map(([s,r,p])=>s+' × '+r+' / '+fmt(p)+' %').join('  +  ')
}
export function make(i:number,c:Config):Entry{
 const max=cycleMax(i,c)
 const rows:Row[]=[]
 const add=(count:number,pct:number|null)=>rows.push({kg:null,reps:null,count,pct,target:pct==null?null:calc(max,pct,c.step)})
 if(test(i)){add(1,82);add(1,97.5);add(1,null)}
 else for(const [sets,count,pct] of parts(i))for(let k=0;k<sets;k++)add(count,pct)
 return {basis:'added',body:c.body,max,rows,note:'',day:when(i),skip:false}
}
export const best=(e?:Entry)=>{
 if(!e||e.skip)return null
 const lifts=e.rows.filter(r=>r.kg!=null&&r.reps!=null&&r.reps>0).map(r=>r.kg!)
 return lifts.length?Math.max(...lifts):null
}
export function guide(i:number){
 if(test(i))return (i===41?'Hämeenlinna 10.4.':'Helsinki 13.2.')+' Aloita varmasti hallitsemallasi painolla. Jos avaus sujuu, tähtää 95–100 prosenttiin. Valitse kolmas paino toisen vedon perusteella. Merkitse hyväksyttyyn vetoon 1 toisto ja hylättyyn 0.'
 if(i===35)return 'Jakson raskain harjoitusveto. Nosta 87,5 prosenttiin vain, jos lämmittely on sujuva. Jos 74,5 % on jo raskas, jätä viimeinen korotus tekemättä. Älä yritä ennätystä tänään.'
 if(i===39||i===15)return 'Tee kaksi helppoa kahden vedon sarjaa. Jätä ylimääräiset vedot, raskaat soudut ja otevoimaharjoitukset pois kisaviikolla.'
 if(i===40||i===16)return 'Tee kaksi nopeaa yksittäistä vetoa. Lepää leuanvedosta torstai ja perjantai ennen lauantain kilpailua.'
 if(i===14||i===38)return 'Kokeile suunniteltua avauspainoa. Jos veto on hidas, valitse kisoihin kevyempi avaus.'
 if([6,14].includes(Math.floor(i/3)))return 'Pidä vedot kisojen jälkeen kevyinä. Jätä vähintään neljä toistoa varastoon. Voit myös levätä tarpeen mukaan.'
 if([4,12].includes(Math.floor(i/3)))return 'Kevennä tällä viikolla. Jätä vähintään kolme toistoa varastoon ja keskity puhtaaseen tekniikkaan.'
 if(i>=45&&i%3===2)return 'Tee tasaisia sarjoja täydestä ojennuksesta. Jätä vähintään kaksi puhdasta toistoa varastoon. Tällä jaksolla ei testata maksimia.'
 return ['Vedä vastaotteella täydestä ojennuksesta. Laskeudu hallitusti ja jätä 1–2 puhdasta toistoa varastoon.','Lähde jokaiselle vedolle pysähdyksestä. Vedä mahdollisimman nopeasti ja lopeta, kun vauhti selvästi hidastuu.','Ojenna kyynärpäät ja odota lähtökomentoa. Vie leuan kärki selvästi tangon yli. Jätä raskaimpaankin vetoon hieman varaa.'][i%3]
}

// A weekly override is independent of the three training records.
export type Weekly={body:number|null,max:number|null,day:string}
export type Weeks=Record<number,Weekly>
export function bounds(w:number) {
 const monday=when(w*3)
 const sunday=new Date(Date.parse(monday)+6*86400000).toISOString().slice(0,10)
 return {monday,sunday}
}
export function weekValues(w:number,c:Config,weeks:Weeks,logs:Logs){
 const item=weeks[w]
 const sessions=[logs[w*3],logs[w*3+1],logs[w*3+2]].filter(e=>e&&!e.skip)
 const measured=sessions.map(best).filter((v):v is number=>v!==null)
 const top=measured.length?Math.max(...measured):null
 let source=w-1
 while(source>=0&&weeks[source]?.body==null)source--
 const previous=source>=0?weeks[source].body!:c.body
 const baseMax=cycleMax(w*3,c)
 const defaultBody=sessions[0]?.baseline?.body??sessions[0]?.body??previous
 const defaultMax=sessions[0]?.baseline?.max??sessions[0]?.max??baseMax
 const body=item?.body??defaultBody
 const max=item?.max??defaultMax
 const bodyInfo=item?.body!=null?'Punnittu '+fi(item.day):sessions[0]&&defaultBody!==previous?'Treenistä':source>=0?'Viikolta '+(source+1):'Oletus'
 return {body,max,total:body+max,topMass:top===null?null:body+top,source,bodyInfo,top,defaultBody,defaultMax,baseMax,previous}
}
export type WeekValues=ReturnType<typeof weekValues>
export function effort(max:number,added:number){
 return max>0?Math.round(1000*added/max)/10:null
}
export function effortLabel(max:number,added:number){
 const value=effort(max,added)
 return value===null?'–':fmt(value)+' %'
}
// Preserve recorded kilograms and reps. Convert legacy labels from their saved, rounded targets.
export function asAdded(entry:Entry):Entry{
 if(entry.basis==='added')return entry
 return {...entry,basis:'added',rows:entry.rows.map(r=>({...r,pct:r.target==null?null:effort(entry.max,r.target)}))}
}
export function raceEntry(e?:Entry){
 return !!e&&e.rows.length===3&&e.rows.every(r=>r.count===1)&&e.rows[2].target===null
}
export function asConfig(c:Config,v:WeekValues):Config{
 return {...c,body:v.body,max:v.max,post:v.max,april:v.max}
}
