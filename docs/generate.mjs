import {writeFileSync} from 'node:fs'
import {z} from 'zod'
import {schemas} from '../src/schema.ts'
for(const [name,schema] of Object.entries(schemas)){
 writeFileSync('docs/'+name+'.schema.json',JSON.stringify(z.toJSONSchema(schema),null,2)+'\n')
}
