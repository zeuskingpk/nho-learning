import {z} from 'zod'
z.config({jitless:true, ...z.locales.vi()})

const text=z.string().regex(/\S/,'Không được bỏ trống')
const id=text
const strings=z.array(text)
const part=z.int().min(1).max(7)
const attribution={source:text,license:text}
const origin={...attribution,needs_review:z.boolean()}
const mcq={id,stem:text,options:z.strictObject({A:text,B:text,C:text,D:text}),answer:z.enum(['A','B','C','D']),explanation_vi:text}
export const vocab=z.strictObject({
  id,word:text,pos:text,ipa:text,meaning_vi:text,example_en:text,example_vi:text,
  collocations:strings,word_family:strings,tags:z.strictObject({topic:strings,cefr:z.enum(['A1','A2','B1','B2']),toeic_parts:z.array(part)}),...origin
})
export const grammar=z.strictObject({
  id,title_vi:text,rule_vi:text,formula:text,examples:z.array(z.strictObject({en:text,vi:text})).min(1),
  common_mistakes:strings,toeic_parts:z.array(part),
  exercises:z.array(z.strictObject({...mcq,type:z.literal('mcq'),error_tags:strings})),
  source:text.optional(),license:text.optional()
})
export const passage=z.strictObject({id,part,kind:z.enum(['text','script']),type:text,text,source:text.optional(),license:text.optional()})
export const question=z.strictObject({...mcq,part,passage_id:id.nullable(),skill_tags:strings,difficulty:text,topic:text,audio_file:text.nullable(),...origin})
const optional=z.string().nullish()
const fields={id,front:text,back:z.string(),latex:optional,conditions:optional,example:optional,
  language:optional,chapter:optional,tags:strings,...attribution}
export const card=z.discriminatedUnion('type',[
 z.strictObject({...fields,type:z.literal('basic'),back:text}),
 z.strictObject({...fields,type:z.literal('code'),back:text}),
 z.strictObject({...fields,type:z.literal('formula'),latex:text}),
 z.strictObject({...fields,type:z.literal('cloze'),front:text.regex(/\{\{c1::[^{}]+\}\}/,'Cần có {{c1::đáp án}}')})
])
export type Card=z.infer<typeof card>
export const schemas={
 'nho.cards.v1':z.strictObject({schema:z.literal('nho.cards.v1'),deck:text,cards:z.array(card).min(1)}),
 'nho.vocab.v1':z.strictObject({schema:z.literal('nho.vocab.v1'),items:z.array(vocab).min(1)}),
 'nho.grammar.v1':z.strictObject({schema:z.literal('nho.grammar.v1'),points:z.array(grammar).min(1)}),
 'nho.toeic.v1':z.strictObject({schema:z.literal('nho.toeic.v1'),passages:z.array(passage),questions:z.array(question).min(1)})
}
export const models={cards:card,items:vocab,points:grammar,passages:passage,questions:question}
export type Kind=keyof typeof models
export const record=z.discriminatedUnion('kind',[
 z.strictObject({kind:z.literal('cards'),data:card,deck:id}),
 z.strictObject({kind:z.literal('items'),data:vocab}),
 z.strictObject({kind:z.literal('points'),data:grammar}),
 z.strictObject({kind:z.literal('passages'),data:passage}),
 z.strictObject({kind:z.literal('questions'),data:question})
])
export type Entry=z.infer<typeof record>
export const deckModel=z.strictObject({id,name:text,subject:text,deadline:z.union([z.literal(''),z.iso.date()])})
export type Deck=z.infer<typeof deckModel>
export const goalModel=z.strictObject({
 id,name:text,unit:text,target:z.int().min(1).max(99999),
 source:z.enum(['words','due','reviews','toeic','focus','manual']),
 period:z.enum(['day','week']),color:z.enum(['orange','green','blue','purple','rose','gold']),
 subject:z.string(),from:z.iso.date().optional(),until:z.iso.date().optional(),trackingFrom:z.iso.date().optional()
})
export type Goal=z.infer<typeof goalModel>
export const planModel=z.strictObject({
 score:z.int().min(10).max(990).nullable(),target:z.int().min(10).max(990).nullable(),
 exam:z.union([z.literal(''),z.iso.date()]),goals:z.array(goalModel)
})
export type Plan=z.infer<typeof planModel>
export const timerModel=z.strictObject({id,subject:text,started:z.int().nonnegative().nullable(),
 elapsed:z.int().nonnegative(),duration:z.int().min(0).max(86400000)})
export type Timer=z.infer<typeof timerModel>
export const reasons=['Không biết từ','Ngữ pháp','Nghe không kịp','Hết giờ','Đọc sót'] as const
const snapshotQuestion=question.extend({context:passage.optional()})
export type Question=z.infer<typeof snapshotQuestion>
const idx=z.int().min(0).max(199)
export const testAction=z.discriminatedUnion('type',[
 z.strictObject({type:z.literal('start'),testId:id,title:text,mode:z.enum(['practice','exam','repair']),
  seconds:z.int().min(0).max(7200),questions:z.array(snapshotQuestion).min(1).max(200)}),
 z.strictObject({type:z.literal('listen'),index:idx}),
 z.strictObject({type:z.literal('move'),index:idx}),
 z.strictObject({type:z.literal('flag'),index:idx,value:z.boolean()}),
 z.strictObject({type:z.literal('pick'),index:idx,choice:z.enum(['A','B','C','D'])}),
 z.strictObject({type:z.literal('finish')}),
 z.strictObject({type:z.literal('reason'),index:idx,reason:z.enum(reasons)})
])
export type TestAction=z.infer<typeof testAction>
export const eventModel=z.strictObject({id,at:z.iso.datetime(),itemId:id,action:text,
 test:testAction.optional(),
 amount:z.number().positive().optional(),subject:text.optional(),
 study:z.strictObject({stage:z.int().min(-1).max(3),quality:z.union([z.literal(1),z.literal(4)]),subject:text,repair:z.boolean()}).optional()})
export const slotModel=z.strictObject({id,day:z.iso.date(),time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),subject:text,minutes:z.int().min(1).max(1440)})
export type Slot=z.infer<typeof slotModel>
export const backup=z.strictObject({schema:z.literal('nho.backup.v1'),at:z.iso.datetime(),
 slots:z.array(slotModel).optional(),
 since:z.iso.datetime().optional(),
 plan:planModel.optional(),
 favorites:z.array(id).optional(),
 theme:z.enum(['auto','light','dark']),decks:z.array(deckModel),entries:z.array(record),events:z.array(eventModel),
 limits:z.array(z.strictObject({subject:text,value:z.int().min(0).max(500)})).optional()})
export type Backup=z.infer<typeof backup>
