import {foodSchema} from './food'
import {z} from 'zod'
import type { Config, Logs, Weeks } from './plan'
import {bounds} from './plan'
import {config,entry,weekly} from './schema'

export type Journal={food:import('./food').Food,config:Config,logs:Logs,weeks:Weeks}
export const browserOnly=true
const base=new URL('.',location.href)
const keyName='Vetoloki-1:'+base.pathname
const index=z.string().regex(/^(?:[0-9]|[1-4][0-9]|5[0-3])$/)
const weekIndex=z.string().regex(/^(?:[0-9]|1[0-7])$/)
const backup=z.object({
 format:z.literal('Vetoloki-1'),
 food:foodSchema.optional(),config,logs:z.record(index,entry),weeks:z.record(weekIndex,weekly)
})
type SavedItem={key:string,rev:number,value:unknown}
const records=z.array(z.object({key:z.string(),rev:z.number().int().positive(),value:z.unknown()})).max(74)
function validate(key:string, value:unknown) {
 if(key==='food')return foodSchema.parse(value)
 if(key==='config')return config.parse(value)
 if(key.startsWith('week:')){
  const w=weekIndex.parse(key.slice(5))
  const v=weekly.nullable().parse(value)
  const {monday,sunday}=bounds(Number(w))
  if(v&&(v.day<monday||v.day>sunday))throw Error('Virheellinen punnituspäivä.')
  return v
 }
 index.parse(key)
 return entry.nullable().parse(value)
}
function read():SavedItem[]{
 const stored=localStorage.getItem(keyName)
 if(stored===null)return []
 return records.parse(JSON.parse(stored)).map(r=>({key:r.key,rev:r.rev,value:validate(r.key,r.value)}))
}
export async function readJournal(){return Response.json(read())}
export async function writeJournal(key:string,value:unknown,rev:number){
 const run=()=>{
  const data=read()
  const at=data.findIndex(r=>r.key===key)
  if((data[at]?.rev??0)!==rev)return Response.json({}, {status:409})
  const next={key,rev:rev+1,value:validate(key,value)}
  if(at<0)data.push(next)
  else data[at]=next
  localStorage.setItem(keyName,JSON.stringify(data))
  return Response.json({rev:next.rev})
 }
 if(navigator.locks)return navigator.locks.request(keyName,run)
 return run()
}
export function restore(text:string){
 const snapshot=backup.parse(JSON.parse(text))
 const before=read()
 const revision=Date.now()
 const items=[['config',snapshot.config],...Object.entries(snapshot.logs),...Object.entries(snapshot.weeks).map(([k,v])=>['week:'+k,v])] as [string,unknown][]
 items.push(['food',snapshot.food??before.find(r=>r.key==='food')?.value??{}])
 for(const old of before)if(!items.some(([k])=>k===old.key))items.push([old.key,null])
 const data=items.map(([key,value])=>({key,rev:revision,value:validate(key,value)}))
 localStorage.setItem(keyName,JSON.stringify(data))
}
