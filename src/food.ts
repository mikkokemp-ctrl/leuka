import {z} from 'zod'
const amount=z.number().finite().min(0).max(50000)
const mass=z.number().finite().positive().max(50000)
const values=z.tuple([amount,amount,amount,amount])
const name=z.string().trim().min(1).max(180)
const part=z.object({name,grams:mass,per:values,ref:z.string().max(72)})
const meal=z.object({name,values,items:z.array(part).min(1).max(80).optional()})
const days=z.record(z.string().date(),z.array(meal).max(50))
const goal=amount.positive().nullable()
const custom=z.object({id:z.string().regex(/^u_[a-z0-9_-]{1,60}$/),name,serving:mass,dl:mass.optional(),per:values,items:z.array(part).min(1).max(80).optional(),yieldCount:mass.optional()})
const book=z.object({format:z.literal('Vetoloki-makrot-2'),days,goals:z.tuple([goal,goal,goal,goal]),own:z.array(custom).max(500)})
export type Food=z.infer<typeof book>
export type Meal=z.infer<typeof meal>
export type Part=z.infer<typeof part>
export type Product=z.infer<typeof custom>
export type Values=z.infer<typeof values>
export const emptyFood=():Food=>({format:'Vetoloki-makrot-2',days:{},goals:[null,null,null,null],own:[]})
// Accept the original date-keyed meal log, including backups made before food goals existed.
export const foodSchema=z.union([book,days.transform(d=>({...emptyFood(),days:d}))])
