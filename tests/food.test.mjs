import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
import {mkdtempSync, rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {initial,make} from '../src/plan.ts'

// Load the same modules as the browser, including the bundled local food data.
function bundled(entry) {
 const dir=mkdtempSync(join(tmpdir(),'vetoloki-'))
 const outfile=join(dir,'test.cjs')
 try {
  buildSync({entryPoints:['src/'+entry+'.ts'],platform:'node',bundle:true,format:'cjs',outfile})
  return createRequire(import.meta.url)(outfile)
 } finally { rmSync(dir,{recursive:true,force:true}) }
}
const {collection,parseMeal,totalParts,examples,count,perHundred}=bundled('catalog')
const {foodSchema,emptyFood}=bundled('food')
const db=collection([])
const parts=(s,idx=db)=>parseMeal(s,idx).map(a=>{assert.ok(a.part,a.raw);return a.part})
const grams=(s,idx)=>parts(s,idx).map(p=>p.grams)
test('Paikallisessa aineistossa on 4 232 erillistä ruokaa, joilla on kaikki neljä arvoa',()=>{
 const rows=[...db.lookup.values()].filter(f=>f.origin==='Fineli')
 assert.equal(count,4232)
 assert.equal(rows.length,count)
 assert.ok(rows.every(f=>f.per.length===4&&f.per.every(n=>Number.isFinite(n)&&n>=0)))
})
test('Taivutukset, useat ainekset, kappaleet ja kourallinen',()=>{
 const fish=parts('Puolikas kurkku, 200g lohta')
 assert.deepEqual(fish.map(p=>[p.ref,p.grams]),[['346',150],['34255',200]])
 assert.deepEqual(totalParts(fish),[468.95,40.98,2.1,32.89])
 assert.deepEqual(grams('3 perunaa, 2 kananmunaa, 1 dl kauramaitoa ja kourallinen pähkinöitä'),[180,110,100,30])
 assert.notEqual(parts('200 g raakaa lohta')[0].ref,parts('200 g uunilohta')[0].ref)
})
test('Desimaalipilkku, murtoluvut, välilyönnit, kertoimet ja yksiköt',()=>{
 assert.deepEqual(grams('2 1/2 dl kauramaitoa, 2,5dl kauramaitoa, 1½ dl kauramaitoa ja ½ kurkkua'),[250,250,150,150])
 assert.deepEqual(grams('2x250g lohta; lohta 0,25 kg\nn. 200g lohta'),[500,250,200])
 assert.deepEqual(grams('puuro 4dl ja kauramaitokahvi. Yksi lettu hunajalla.'),[400,200,75])
})
test('Smoothien annos sisältää 30 g heraproteiinia, kaksi annosta vastaa viittä desilitraa',()=>{
 assert.deepEqual(grams('proteiinismoothie x2, 0,5 l proteiinismoothieta, 5dl proteiinismoothieta'),[500,500,500])
 const model=examples.find(f=>f.id==='smoothie')
 const whey=model.items.find(p=>p.ref==='whey-pure')
 assert.equal(whey.grams*whey.per[1]/100,30)
 assert.equal(model.items.reduce((s,p)=>s+p.grams,0),250)
})
test('Iso omenainen fetasalaatti ja käyttäjän saman niminen resepti',()=>{
 const s='omenainen fetasalaatti iso lautasellinen'
 assert.deepEqual(grams(s),[375])
 assert.equal(db.lookup.get('applefeta').items.length,4)
 const local=collection([{id:'u_abc',name:'Omenainen fetasalaatti',per:[130,10,5,4],serving:600}])
 assert.equal(parts('puolikas omenainen fetasalaatti',local)[0].grams,300)
 assert.equal(parts('100 g omenaista fetasalaattia',local)[0].ref,'u_abc')
})
test('Epäselvät määrät ja tuntemattomat ruoat eivät muutu arvatuiksi annoksiksi',()=>{
 const [unclear,knownAmount,known]=parseMeal('2 lusikallista kastiketta, 200g zzzruokaa, 1 kurkku',db)
 assert.equal(unclear.manualMass,true)
 assert.equal(unclear.part,undefined)
 assert.equal(knownAmount.part,undefined)
 assert.equal(knownAmount.quantity.quantity,200)
 assert.equal(knownAmount.quantity.measure,'g')
 assert.equal(known.part.grams,300)
 assert.deepEqual(parseMeal(' ',db),[])
})
test('Oma resepti skaalautuu ja aiemman kirjauksen lukuarvot pysyvät samoina',()=>{
 const items=parts('100 g lohta ja 100 g kurkkua')
 const f={id:'u_kala',name:'Kalalounas',items,serving:200,per:perHundred(items,200)}
 const serving=parts('puolikas Kalalounas',collection([f]))
 assert.deepEqual(totalParts(serving),f.per)
 const saved=totalParts(serving)
 f.per=[0,0,0,0]
 assert.deepEqual(totalParts(serving),saved)
})
const old={'2027-01-05':[{name:'Aamiainen',values:[200,15,26,4]}]}
test('Aiempi ruokapäiväkirja avautuu ja virheellinen syöte hylätään',()=>{
 assert.deepEqual(foodSchema.parse(old),{...emptyFood(),days:old})
 assert.equal(foodSchema.safeParse({'2027-02-30':[]}).success,false)
 assert.equal(foodSchema.safeParse({...emptyFood(),goals:[-1,null,null,null]}).success,false)
})
test('Vanha selainvarmuuskopio, uudet ateriat ja treenit säilyvät yhdessä',async()=>{
 const data=new Map()
 globalThis.location={href:'https://example.test/treenit/index.html'}
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}})
 const {restore,readJournal,writeJournal}=bundled('store')
 const read=async()=>Object.fromEntries((await (await readJournal()).json()).map(r=>[r.key,r]))
 const config={...initial,body:85}
 const workout=make(0,config)
 workout.rows[0].kg=25
 workout.rows[0].reps=4
 const snapshot={format:'Vetoloki-1',config,logs:{0:workout},weeks:{0:{day:'2027-01-04',body:85,max:55}}}
 data.set('Vetoloki-1:/treenit/',JSON.stringify([{key:'food',rev:1,value:old}]))
 assert.deepEqual((await read()).food.value.days,old)
 restore(JSON.stringify({...snapshot,food:old}))
 const before=await read()
 const items=parts('2 kananmunaa')
 const meal={name:'Munat',items,values:totalParts(items)}
 const book={...before.food.value,days:{...old,'2027-01-06':[meal]},goals:[2100,120,null,null],own:[{id:'u_xyz',name:'Jälkiruoka',serving:135,per:[120,10,11,4]}]}
 assert.equal((await writeJournal('food',book,before.food.rev)).status,200)
 assert.equal((await writeJournal('food',emptyFood(),before.food.rev)).status,409)
 assert.deepEqual((await read()).food.value,book)
 restore(JSON.stringify(snapshot))
 const after=await read()
 assert.deepEqual(after.food.value,book)
 assert.deepEqual(after['0'].value,workout)
 assert.deepEqual(after['week:0'].value,snapshot.weeks[0])
 const previous=data.get('Vetoloki-1:/treenit/')
 assert.throws(()=>restore(JSON.stringify({...snapshot,food:{invalid:true}})))
 assert.equal(data.get('Vetoloki-1:/treenit/'),previous)
})
