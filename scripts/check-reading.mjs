import {readFile} from 'node:fs/promises'
import {runnerImport} from 'vite'
const {module:{checkedReading}}=await runnerImport('./src/reading.ts')
try{
 if(!process.argv[2])throw Error('Cần đường dẫn tệp JSON cá nhân.')
 const b=await checkedReading(JSON.parse((await readFile(process.argv[2],'utf8')).replace(/^\uFEFF/,'')))
 console.log(b.units.length+' bài · '+b.entries.filter(e=>e.kind==='items').length+' thẻ · '+b.entries.filter(e=>e.kind==='questions').length+' câu trắc nghiệm · '+b.practice.length+' bộ bài tập')
}catch(e){console.error(e.message);process.exitCode=1}
