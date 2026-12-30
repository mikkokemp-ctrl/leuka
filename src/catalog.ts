import data from './fineli.json'
import type {Part,Product,Values} from './food'
export type Choice={id:string,name:string,per:Values,units:number[],items?:Part[],origin:'Fineli'|'Oma'|'Malli',aliases:string[]}
export type Portion={quantity:number,measure:string,size:number,mult:number}
export type Draft={raw:string,manualMass?:boolean,part?:Part,grams:string,note:string,quantity?:Portion,query:string}
export const round=(n:number)=>Math.round(n*100)/100
export const asValues=(ns:number[])=>ns.map(round) as Values
export const totalParts=(items:Part[])=>asValues([0,1,2,3].map(i=>items.reduce((s,item)=>s+item.grams*item.per[i]/100,0)))
export const perHundred=(items:Part[],weight:number)=>asValues([0,1,2,3].map(i=>items.reduce((s,item)=>s+item.grams*item.per[i],0)/weight))
export const normalize=(s:string)=>s.toLocaleLowerCase('fi').normalize('NFC').replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ').trim()
const plain=(s:string)=>normalize(s).replace(/[ -]/g,'').replace(/ä/g,'a').replace(/ö/g,'o')
// Per 100 g, then portion masses (medium/small/large, pieces, dl, tbsp, tsp, manufacturer).
type Row=[number,string,number,number,number,number,...number[]]
const foods:Choice[]=(data as unknown as Row[]).map(([id,name,k,p,c,f,...units])=>({id:String(id),name,per:[k,p,c,f],units,origin:'Fineli',aliases:[]}))
export const count=foods.length
const fin=new Map(foods.map(f=>[Number(f.id),f]))
const common:Choice[]=[]
function add(id:number,aliases:string,unit?:number){
 const f=fin.get(id)!
 if(!f)throw Error('Puuttuva elintarvike '+id)
 f.aliases.push(...aliases.split('|'))
 if(unit)f.units[3]=unit
 common.push(f)
}
add(346,'kurkku|kurkkua|kurkun|kurkut|kurkkuja|tuorekurkku|tuorekurkkua|kasvihuonekurkku',300)
add(34255,'lohi|lohta|lohen|lohet|lohifilee|lohifile|lohifileetä|lohifilettä|lohenfilee|lohen filee|raaka lohi|raakaa lohta|lohi raaka|tuore lohi|tuoretta lohta|lohifileet')
add(33564,'uunilohi|uunilohta|uunilohen|lohi uunissa|uunissa paistettu lohi|kypsä lohi|kypsää lohta|paistettu lohi|paistettua lohta|lohta uunissa')
add(818,'graavilohi|graavilohta|graavisuolattu lohi')
add(33382,'savulohi|savulohta|lämminsavulohi|lämminsavulohta')
add(33419,'kirjolohi|kirjolohta|kirjolohen|kirjolohifilee')
add(8089,'uunikirjolohi|uunikirjolohta')
add(11067,'tonnikala|tonnikalaa|tonnikalaa vedessä|tonnikala vedessä')
add(828,'tonnikala öljyssä|tonnikalaa öljyssä')
add(32202,'katkarapu|katkarapuja|katkaravut')
add(11511,'peruna|perunat|perunaa|perunoita|perunan|keitetty peruna|keitetyt perunat|keitettyä perunaa|keitettyjä perunoita|pottu|pottuja')
add(2002,'paistettu peruna|paistettuja perunoita|paistetut perunat')
add(8513,'kananmuna|kananmunat|kananmunaa|kananmunan|kananmunia|munat|muna|munaa|keitetty kananmuna|keitettyä kananmunaa|keitetyt kananmunat|keitetty muna|keitettyä munaa|kananmunaa keitettynä|kananmuna keitettynä')
add(858,'raaka kananmuna|kananmuna raaka|raakaa kananmunaa')
add(8500,'paistettu muna|paistettu kananmuna|paistettua kananmunaa|paistettua munaa|paistetut kananmunat|paistettuja munia')
add(852,'valkuainen|valkuaista|valkuaisia|kananmunan valkuainen',35)
add(33596,'kaurajuoma|kauramaito|kauramaitoa|kaurajuomaa|kauramaidon|kauramaidolla')
add(33569,'pähkinät|pähkinöitä|pähkinää|pähkinä|pähkinäsekoitus|pähkinäsekoitusta|sekapähkinöitä|pahkinoita')
add(11086,'cashew|cashewpähkinät|cashewpähkinöitä|cashewpähkinä|casheweita')
add(378,'maapähkinät|maapähkinöitä|maapähkinä')
add(376,'saksanpähkinä|saksanpähkinät|saksanpähkinöitä')
add(379,'manteli|manteleita|mantelit')
add(34667,'maapähkinävoi|maapähkinävoita|maapähkinätahna|maapähkinälevite')
add(31211,'kurpitsansiemen|kurpitsansiemeniä|kurpitsansiemenet')
add(34847,'chia|chiansiemenet|chiansiemeniä|chia-siemeniä|chia-siemenet')
add(11049,'banaani|banaania|banaanin|banaaneja|banaanit')
add(28941,'omena|omenan|omenaa|omenat|omenoita')
add(11045,'appelsiini|appelsiinia|appelsiinin')
add(11057,'avokado|avokadoa|avokadon|avocado|avocadoa')
add(11062,'päärynä|päärynää|päärynän')
add(11055,'vesimeloni|vesimelonia|meloni|melonia')
add(11048,'sitruuna|sitruunaa|sitruunan')
add(423,'viinirypäleet|viinirypäleitä|rypäleet|rypäleitä')
add(454,'marjat|marjoja|marja|marjojen|marjasekoitus|marjasekoitusta|pakastemarjoja|pakastemarjat')
add(442,'mustikka|mustikoita|mustikkaa|mustikat|pakastemustikoita')
add(447,'mansikka|mansikoita|mansikkaa|mansikat|pakastemansikoita')
add(448,'vadelma|vadelmia|vadelmaa|vadelmat')
add(444,'mustaherukka|mustaherukoita|mustaherukkaa')
add(355,'paprika|paprikaa|paprikan')
add(352,'tomaatti|tomaatit|tomaatin|tomaatteja|tomaattia')
add(300,'porkkana|porkkanan|porkkanaa|porkkanoita|porkkanat')
add(335,'sipuli|sipulia|sipulin|keltasipuli')
add(34234,'punasipuli|punasipulia')
add(330,'lehtisalaatti|lehtisalaattia|salaatinlehti')
add(3307,'salaatti|salaattia|vihersalaatti|vihersalaattia|sekasalaatti|salaattisekoitus')
add(5005,'salaatinkastike|salaatinkastiketta|öljykastike|öljykastiketta|vinegretti')
add(324,'parsakaali|parsakaalia|brokkoli')
add(33456,'pinaatti|pinaattia|tuoretta pinaattia')
add(30223,'bataatti|bataattia|bataatin')
add(30600,'uunibataatti|uunibataattia')
add(363,'maissi|maissia')
add(370,'herne|herneet|herneitä')
add(34666,'hummus|hummusta')
add(33499,'soijarouhe|soijarouhetta|kuiva soijarouhe')
add(33026,'keitetty soijarouhe|keitettyä soijarouhetta')
add(3710,'soijapapu|soijapapuja|soijapavut')
add(31225,'linssit|linssejä|keitettyjä linssejä|punaiset linssit')
add(35619,'tofu|tofua|kiinteä tofu|maustamaton tofu')
add(32121,'kasvispyörykkä|kasvispyörykät|kasvispyörykkää|kasvispyöryköitä|kasvissoijapulla|kasvissoijapullaa|kasvispulla|kasvispullaa|kasvispullia',20)
add(33562,'soijapyörykkä|soijapyörykkää|soijapyörykät|soijapullat|soijapullaa|soijapyöryköitä',20)
add(684,'maito|maitoa|maidon|kevytmaitoa|kevytmaito')
add(606,'rasvaton maito|rasvatonta maitoa')
add(689,'täysmaito|täysmaitoa')
add(30207,'soijamaito|soijamaitoa|soijajuoma|soijajuomaa')
add(34738,'mantelijuoma|mantelimaito|mantelimaitoa')
add(622,'rahka|rahkaa|maitorahka|maitorahkaa|maustamaton rahka|maustamatonta rahkaa|rasvaton maitorahka|rasvatonta maitorahkaa')
add(649,'raejuusto|raejuustoa|raejuuston')
add(33162,'jogurtti|jugurtti|jogurttia|jugurttia|jogurtin|jugurtin|luonnonjogurtti|luonnonjogurttia|luonnonjugurtti|maustamaton jogurtti|maustamatonta jogurttia|maustamatonta jugurttia|maustamaton jugurtti')
add(32598,'rasvaton jogurtti|rasvatonta jogurttia')
add(32201,'turkkilainen jogurtti|turkkilaista jogurttia|turkkilaista jugurttia|turkkilainen jugurtti')
add(34611,'kreikkalainen jogurtti|kreikkalaista jogurttia|kreikkalaista jugurttia|kreikkalainen jugurtti')
add(11727,'maustettu jogurtti|maustettua jogurttia|marjajogurtti|marjajogurttia')
add(34983,'hera|heraa|heraproteiini|heraproteiinia|herajauhe|herajauhetta|heraproteiinijauhe|proteiinijauhe|proteiinijauhetta')
add(643,'juusto|juustoa|juuston|juustosiivu|juustoviipale|edam|edamia|edamjuusto')
add(654,'gouda|goudaa|goudajuusto')
add(642,'emmental|emmentalia|emmentaljuusto')
add(29239,'mozzarella|mozzarellaa')
add(11211,'feta|fetaa|fetan|fetajuusto|fetajuustoa')
add(690,'salaattijuusto|salaattijuustoa')
add(153,'kaurahiutaleet|kaurahiutaleita|kaurahiutale|kaurahiutaletta|kauraryynejä|kaurahiutaleilla')
add(1561,'puuro|puuroa|puuron|kaurapuuro|kaurapuuroa|kaurapuuron|vesipuuro|kaurapuuro veteen|kaurapuuroa veteen|veteen keitetty kaurapuuro')
add(33448,'maitopuuro|kaurapuuro maitoon|kaurapuuroa maitoon|maitoon keitetty kaurapuuro')
add(1568,'riisipuuro|riisipuuroa')
add(29785,'mysli|mysliä')
add(1036,'ruisleipä|ruisleipää|ruisleivän|leipä|leipää|leivän|ruisleipäviipale|leipäviipale')
add(29806,'paahtoleipä|paahtoleipää|paahtoleivän')
add(29787,'kauraleipä|kauraleipää')
add(29771,'näkkäri|näkkileipä|näkkileipää|näkkäriä')
add(11733,'sämpylä|sämpylää|sämpylän|vehnäsämpylä|sämpylät')
add(29794,'kaurasämpylä|kaurasämpylää')
add(1370,'riisi|riisiä|keitetty riisi|keitettyä riisiä|riisiä keitettynä|riisi keitettynä|kypsä riisi|kypsää riisiä')
add(30356,'makaroni|makaronia|makaronit|keitetty makaroni')
add(1373,'pasta|pastaa|spagetti|spagettia|keitetty pasta|keitettyä pastaa|kypsää pastaa|kypsä pasta')
add(7530,'kana|kanaa|kananrinta|broileri|broileria|broilerinfilee|paistettua kanaa|kanafilee')
add(7549,'uunikana|uunibroileri|broilerifilee')
add(11565,'raaka kana|raakaa kanaa|raaka broileri')
add(30604,'bataattikeitto|bataattikeittoa|bataattisosekeitto|bataattisosekeittoa')
add(3268,'kasvissosekeitto|kasvissosekeittoa|sosekeitto|sosekeittoa')
add(8060,'lohikeitto|lohikeittoa')
add(34433,'kermainen lohikeitto|kermaista lohikeittoa')
add(8022,'kalakeitto|kalakeittoa')
add(3711,'linssikeitto|linssikeittoa')
add(29222,'kasvishernekeitto|kasvishernekeittoa')
add(922,'vesi|vettä|veden|vesijohtovesi')
add(930,'kahvi|kahvia|kahvin|musta kahvi|mustaa kahvia|suodatinkahvi')
add(937,'tee|teetä|vihreä tee|vihreää teetä')
add(434,'appelsiinimehu|appelsiinimehua|appelsiinituoremehu|appelsiinitäysmehu')
add(4,'hunaja|hunajaa|hunajalla')
add(1,'sokeri|sokeria')
add(20,'kaakaojauhe|kaakaojauhetta')
add(535,'rypsiöljy|rypsiöljyä|öljy|öljyä')
add(536,'oliiviöljy|oliiviöljyä|oliiviöljyn')
add(576,'voi|voita')
add(631,'kuohukerma|kuohukermaa|kerma|kermaa')
add(33,'suklaa|suklaata|maitosuklaa|maitosuklaata')
add(32,'tumma suklaa|tummaa suklaata')
add(34831,'konvehti|konvehtia|konvehteja|suklaakonvehti|suklaakonvehtia',10)
add(1223,'lettu|lettua|letun|letut|lettuja|ohukainen|ohukaista|lätty|lättyä')
add(11089,'kikherne|kikherneitä|kikherneet|keitetyt kikherneet')
add(28966,'falafel|falafelia|falafelpyörykkä|falafelpyörykät|falafelpyörykkää',20)
add(33420,'kylmäsavulohi|kylmäsavulohta')
add(11521,'kuiva riisi|kuivaa riisiä|raakaa riisiä|riisi raaka|riisi kuivana|riisi kuiva|riisiä kuivana|raaka riisi')
add(117,'kuiva pasta|kuivaa pastaa|pasta raaka|pastaa kuivana|makaroni kuivana|pasta kuivana|raaka pasta|kuiva makaroni')
add(32562,'kaurajogurtti|kaurajogurttia|kaurajugurttia|kaurajugurtti|kauravälipala|kauragurtti|kauragurttia')
const whey:Choice={id:'whey-pure',name:'Puhdas heraproteiini (proteiinimäärä)',origin:'Malli',per:[400,100,0,0],units:[30],aliases:['puhdas heraproteiini','puhdasta heraproteiinia']}
export const makePart=(f:Choice,g:number):Part=>({ref:f.id,name:f.name,grams:round(g),per:f.per})
function model(id:string,name:string,aliases:string[],components:[number,number][],large?:number,dl?:number):Choice{
 const items=components.map(([key,g])=>makePart(key===-1?whey:fin.get(key)!,g))
 const grams=items.reduce((s,p)=>s+p.grams,0)
 return {id,name,origin:'Malli',items,per:perHundred(items,grams),units:[grams,grams*.65,large??grams*1.5,grams,0,0,dl??0],aliases}
}
export const examples=[
 model('smoothie','Proteiinismoothie',['proteiinismoothieta','proteiinismoothiet','proteiinismoothien','proteiinipirtelö','proteiinismoothieita'],[[-1,30],[33162,125],[11049,31.25],[454,34.38],[922,29.37]],375,100),
 model('latte','Kauramaitokahvi',['kauramaitokahvia','kahvi kauramaidolla','kahvia kauramaidolla','kahvi kaurajuomalla','kaurakahvi'],[[930,150],[33596,50]],300,100),
 model('applefeta','Omenainen fetasalaatti',['omena-fetasalaatti','omena fetasalaatti','omena-fetasalaattia','omenaista fetasalaattia','omenainen fetasalaattia'],[[3307,160],[11211,48],[28941,80],[5005,12]],375),
 model('fetasalad','Fetasalaatti',['fetasalaattia','feta salaatti','feta-salaatti'],[[3307,190],[11211,48],[5005,12]],375),
 model('coffee','Maitokahvi',['maitokahvia','kahvi maidolla','kahvia maidolla'],[[930,150],[684,50]],300,100),
 model('bun','Sämpylä juustolla',['sämpylää juustolla','juustosämpylä','juustosämpylää'],[[11733,65],[643,20]]),
 model('crepe','Lettu hunajalla',['lettua hunajalla','lätty hunajalla','ohukainen hunajalla'],[[1223,65],[4,10]]),
 model('oatbowl','Jogurtti kaurahiutaleilla',['jugurtti kaurahiutaleilla','jugurttia kaurahiutaleella','jogurttia kaurahiutaleilla','jugurttia kaurahiutaleilla','jogurttia kaurahiutaleella'],[[33162,200],[153,20]],330,88)
]
function productChoice(p:Product):Choice{
 return {id:p.id,name:p.name,origin:'Oma',items:p.items,aliases:[],per:p.per,units:[p.serving,0,0,p.serving,0,0,p.dl??0]}
}
const defaults=[...examples,...common,whey,...foods.filter(f=>!f.aliases.length)]
// Never auto-select a search substring. Only unambiguous aliases can feed the calculation.
function lexicon(entries:Choice[]){
 const words=new Map<string,Choice>(),stems=new Map<string,Choice|null>()
 for(const f of entries){
  const key=normalize(f.name)
  const base=key.split(',')[0].trim()
  if(!words.has(key))words.set(key,f)
  if(base!==key)stems.set(base,stems.has(base)?null:f)
 }
 for(const [k,f] of stems)if(f&&!words.has(k))words.set(k,f)
 for(const f of entries)for(const a of f.aliases)words.set(a,f)
 return words
}
const baseMap=lexicon(defaults)
const searchable=defaults.map(f=>({f,key:plain(f.name+' '+f.aliases.join(' '))}))
export function collection(own:Product[]){
 const custom=own.map(productChoice)
 const entries=[...custom,...defaults]
 const exact=new Map(baseMap)
 for(const c of custom){
  const key=normalize(c.name)
  const old=exact.get(key)
  if(old?.origin==='Malli')for(const a of old.aliases)exact.set(a,c)
  exact.set(key,c)
 }
 const lookup=new Map(entries.map(v=>[v.id,v]))
 function locate(q:string){
  const key=normalize(q)
  if(exact.has(key))return exact.get(key)
  // Conservative partitive, genitive and plural matching for single names.
  const possible=[key.replace(/[aätn]$/,''),key.replace(/t(t)?[aä]$/,''),key.replace(/(i|j)[aä]$/,'a'),key.replace(/(i|j)[aä]$/,'ä'),key.replace(/ista$/,'inen'),key.replace(/([aeiouyäö])ita$/,'$1'),key.replace(/ia$/,'i'),key.replace(/iä$/,'i')]
  const matches=new Set(possible.filter(x=>x.length>=3&&x!==key).map(x=>exact.get(x)).filter((f):f is Choice=>!!f))
  return matches.size===1?[...matches][0]:undefined
 }
 function search(q:string){
  const match=locate(q),keys=normalize(q).split(/[ ,]+/).filter(Boolean).map(plain)
  const available=[...custom.map(f=>({f,key:plain(f.name)})),...searchable]
  if(!keys.length)return entries.slice(0,40)
  const hits=available.filter(({key,f})=>f===match||keys.every(k=>key.includes(k)))
  return hits.map(({f,key})=>({f,score:f===match?-2:f.origin==='Oma'?-1:key.startsWith(keys[0])?0:1})).sort((a,b)=>a.score-b.score||a.f.name.length-b.f.name.length).map(x=>x.f)
 }
 return {locate,search,lookup,custom}
}
export type Index=ReturnType<typeof collection>
const numbers:Record<string,number>={yksi:1,yhden:1,yks:1,kaksi:2,kaks:2,pari:2,kolme:3,neljä:4,viisi:5,kuusi:6,seitsemän:7,kahdeksan:8,yhdeksän:9,kymmenen:10,puolikas:.5,puoli:.5,puolet:.5,puolikkaan:.5,neljäsosa:.25,neljännes:.25,neljäsosan:.25,puolikasta:.5,puolitoista:1.5}
const measures:Record<string,string>={
 kg:'kg',kiloa:'kg',kilo:'kg',kilogramma:'kg',kilogrammaa:'kg',g:'g',gr:'g',grammaa:'g',gramma:'g',gramman:'g',
 l:'l',litraa:'l',litra:'l',litran:'l',dl:'dl',desi:'dl',desiä:'dl',desilitraa:'dl',desilitra:'dl',ml:'ml',millilitraa:'ml',cl:'cl',
 rkl:'rkl',ruokalusikka:'rkl',ruokalusikkaa:'rkl',ruokalusikallinen:'rkl',ruokalusikallista:'rkl',tl:'tl',teelusikka:'tl',teelusikkaa:'tl',teelusikallinen:'tl',teelusikallista:'tl',
 kpl:'kpl',kappale:'kpl',kappaletta:'kpl',pala:'kpl',palaa:'kpl',
 viipale:'slice',viipaletta:'slice',siivu:'slice',siivua:'slice',siivut:'slice',kourallinen:'hand',kourallista:'hand',
 muki:'cup',mukia:'cup',kuppi:'cup',kuppia:'cup',lasia:'cup',lasi:'cup',lasillinen:'cup',lasillista:'cup',kupillinen:'cup',kupillista:'cup',
 annos:'portion',annosta:'portion',lautasellinen:'portion',lautasellista:'portion',lautanen:'portion',kulho:'portion',kulhollinen:'portion',kulhollista:'portion'
}
const sizes:Record<string,number>={iso:1,ison:1,isoa:1,isot:1,suuri:1,suuren:1,suurta:1,pieni:-1,pienen:-1,pienet:-1,pientä:-1,keskikokoinen:0,keskikokoista:0,normaali:0}
const has=(o:object,k:string)=>Object.prototype.hasOwnProperty.call(o,k)
const numeral=(s:string)=>has(numbers,s)?numbers[s]:/^\d+\/\d+$/.test(s)?Number(s.split('/')[0])/Number(s.split('/')[1]):/^\d+(?:[.,]\d+)?$/.test(s)?Number(s.replace(',','.')):undefined
const dlFactor:Record<string,number>={l:10,dl:1,ml:.01,cl:.1,cup:2,rkl:.15,tl:.05}
export const basic:Portion={quantity:1,measure:'',size:0,mult:1}
function mass(f:Choice,q:Portion){
 const {quantity,measure:m,size:s,mult}=q,u=f.units
 const piece=u[3]||u[9],portion=u[0]||piece||100
 const normalPiece=(s<0?u[4]:s>0?u[5]:piece)||piece*(s<0?.7:s>0?1.4:1)
 const normalPortion=(s<0?u[1]:s>0?u[2]:portion)||portion*(s<0?.65:s>0?1.5:1)
 let g=0,reason=''
 if(m==='kg'||m==='g')g=m==='kg'?1000:1
 else if(has(dlFactor,m)){
  const specific=m==='rkl'?u[7]:m==='tl'?u[8]:0
  g=specific||dlFactor[m]*(u[6]||100)
  reason=!specific&&!u[6]?'Tilavuusarvio · 1 dl ≈ 100 g':m==='cup'?'Kuppi tai lasi ≈ 2 dl':'Tilavuusarvio'
 }else if(m==='hand'){
  g=/salaatti|pinaatti/i.test(f.name)?20:/marja|mustikka|mansikka|viinirypäle/i.test(f.name)?50:30
  g*=s===1?1.5:s===-1?.65:1
  reason='Kourallinen ≈ '+round(g)+' g'
 }else if(m==='slice'){
  g=f.id==='346'?8:f.id==='352'?15:/juusto/i.test(f.name)?piece||10:/leipä/i.test(f.name)?piece||30:20
  g*=s===1?1.5:s===-1?.7:1
  reason='Viipale ≈ '+round(g)+' g'
 }else if(m==='portion'||!piece){
  g=normalPortion
  reason=m==='kpl'?'Kappalepaino puuttuu · annosarvio':'Annosarvio'
 }else{
  g=normalPiece
  reason='Kappalearvio'
 }
 return {g:round(g*quantity*mult),reason}
}
export function selected(f:Choice,q=basic,raw=''):Draft{
 const {g,reason}=mass(f,q)
 const note=[f.origin!=='Fineli'?(f.origin==='Malli'?'Malliresepti':'Oma'):null,reason].filter(Boolean).join(' · ')
 return {raw:raw||f.name,part:makePart(f,g),grams:g>0&&Number.isFinite(g)?String(g).replace('.',','):'',note,quantity:q,query:f.name}
}
function interpret(raw:string,index:Index):Draft{
 const source=normalize(raw).replace(/^(?:[-•]\s+|noin\s+|n\.\s*)/,'').replace(/^(?:aamu(?:pala|ainen)|lounas|päivällinen|ilta(?:pala|nen)|välipala|iltaruoka|iltasnäcks|syön|söin)\s*[:–-]?\s+/,'').replace(/^(?:noin\s+|n\.\s*)/,'').trim()
 const literal=index.locate(source)
 if(literal)return selected(literal,basic,raw)
 let key=source.replace(/(\d+)\s+(1\/2|1\/4|3\/4)(?=\s|$)/g,(_,n,r)=>String(Number(n)+numeral(r)!)).replace(/(\d)\s*½/g,'$1,5').replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ').replace(/(\d)([a-zäö])/g,'$1 $2').replace(/([a-zäö])(\d)/g,'$1 $2').replace(/\s+/g,' ').trim()
 const q={...basic}
 const suffix=key.match(/\s*[x×]\s*(\d+(?:[.,]\d+)?)$/),prefix=key.match(/^(\d+(?:[.,]\d+)?)\s*[x×]\s*/)
 if(suffix){q.mult=numeral(suffix[1])!;key=key.slice(0,-suffix[0].length)}
 else if(prefix){q.mult=numeral(prefix[1])!;key=key.slice(prefix[0].length)}
 const words=key.trim().split(/\s+/)
 let amount=false,unit=false,size=false,approx=false
 function strip(end:boolean){
  while(words.length>1){
   const word=words[end?words.length-1:0].replace(/\.$/,'')
   const n=numeral(word)
   if(n!==undefined&&!amount){q.quantity=n;amount=true}
   else if(has(measures,word)&&!unit){q.measure=measures[word];unit=true}
   else if(has(sizes,word)&&!size){q.size=sizes[word];size=true}
   else if(!approx&&['reilu','reilut','vajaa','vajaat'].includes(word)){q.mult*=word.startsWith('re')?1.2:.8;approx=true}
   else break
   if(end)words.pop();else words.shift()
   if(index.locate(words.join(' ')))break
  }
 }
 strip(false);strip(true)
 const query=words.join(' ')
 const f=index.locate(query)
 if(!f){
  // If only a number was understood, guessing a serving could multiply a misread unit.
  const manualMass=(!unit&&(amount||/\d/.test(query)))||/\d/.test(query)&&!['g','kg'].includes(q.measure)
  return {raw,query,quantity:q,manualMass,grams:'',note:'Tunnistamatta'}
 }
 const d=selected(f,q,raw)
 if(approx)d.note=[d.note,'Määräarvio ±20 %'].filter(Boolean).join(' · ')
 return d
}
export function parseMeal(text:string,index:Index):Draft[]{
 const simple=text.trim()
 if(!simple)return []
 const whole=index.locate(simple)
 if(whole)return [selected(whole,basic,simple)]
 const tokens=simple.replace(/\bn\.\s+(?=\d)/ig,'noin ').replace(/(\d),(?=\d)/g,'$1.').replace(/\b(?:aamupala|aamiainen|lounas|päivällinen|iltapala|välipala)\s*:/gi,'\n').split(/[,;\n+•]+|[.!?](?=\s|$)|\s+(?:ja|sekä)\s+/i).map(s=>s.trim()).filter(Boolean)
 return tokens.map(s=>interpret(s,index))
}
