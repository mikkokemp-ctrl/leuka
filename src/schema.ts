import {z} from 'zod'
const weight=z.number().min(30).max(250)
const load=z.number().min(0).max(250)
export const config=z.object({body:weight,max:load,post:load.nullable(),april:load.nullable().optional(),goal:load.min(1),step:z.number().refine(n=>[0.25,0.5,1,1.25,2.5].includes(n))})
export const weekly=z.object({body:weight.nullable(),max:load.nullable(),day:z.string().date()})
const row=z.object({kg:load.nullable(),reps:z.number().int().min(0).max(100).nullable(),target:load.nullable(),pct:z.number().finite().min(0).nullable(),count:z.number().int().min(0).max(100).nullable()})
export const entry=z.object({basis:z.literal('added').optional(),baseline:z.object({body:weight,max:load}).optional(),day:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),body:weight,max:load,rows:z.array(row).min(1).max(35),note:z.string().max(1500),skip:z.boolean()}).refine(e=>e.skip||e.rows.some(s=>s.kg!=null&&s.reps!=null))
