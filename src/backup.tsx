'use client'
import {useRef,useState} from 'react'
import {Download, Upload} from 'lucide-react'
import {restore, type Journal} from './store'

export default function Backup({journal,dirty}:{journal:Journal,dirty:boolean}){
 const ref=useRef<HTMLInputElement>(null)
 const [error,setError]=useState('')
 function download(){
  const data=JSON.stringify({format:'Vetoloki-1',...journal},null,2)
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='Vetoloki-'+new Date().toISOString().slice(0,10)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 async function load(file?:File){
  if(!file||!restore)return
  setError('')
  try{
   if(file.size>10_000_000)throw Error()
   const raw=await file.text()
   if(!confirm('Palautus korvaa tämän selaimen Vetoloki-tiedot. Lataa ensin nykyinen varmuuskopio, jos haluat säilyttää sen. Jatketaanko?'))return
   restore(raw)
   location.reload()
  }catch{setError('Palautus ei onnistunut. Tarkista tiedosto ja selaimen tallennustila.')}
 }
 return <section className="panel backup">
   <h2>Varmuuskopio</h2>
   <p>{restore?'Tiedot ovat tämän laitteen selaimessa. Siirrä ne toiseen selaimeen JSON-varmuuskopiolla.':'Voit siirtää asetukset, viikkotiedot, treenit ja makrot GitHub Pages -versioon JSON-varmuuskopiolla.'} Säilytä tiedosto yksityisenä.</p>
   <div className="group"><button className="btn" onClick={download}><Download/>Lataa varmuuskopio</button>
    {restore&&<><button className="btn" disabled={dirty} onClick={()=>ref.current?.click()}><Upload/>Palauta varmuuskopio</button>
     <input ref={ref} type="file" accept=".json,application/json" hidden onChange={event=>{const file=event.target.files?.[0];event.target.value='';void load(file)}}/></>}
   </div>
   {dirty&&<p className="amber">Tallenna keskeneräiset treenit ennen tietojen siirtämistä.</p>}
   {error&&<p className="err" role="alert">{error}</p>}
 </section>
}
