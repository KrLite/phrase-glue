import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from '@mdx-js/mdx'
import phraseGlue from 'phrase-glue'
const run=(s,options={})=>compile(s,{remarkPlugins:[[phraseGlue,options]]})
test('demo preserves emphasis and inline code',async()=>{
  const out=String(await run(readFileSync('examples/demo.mdx','utf8')))
  assert.equal(out.match(/className: "phrase-glue"/g).length,4)
  assert.match(out,/strong: "strong"/)
  assert.match(out,/:n\[示例\]/)
})
test('no surrounding spaces required',async()=>{
  assert.match(String(await run('用:n[中文]。')), /phrase-glue/)
})
test('code, JSX attributes and link destinations stay untouched',async()=>{
  const out=await run('~~~mdx\n:n[芯片]\n~~~\n\n<X title=":n[芯片]" />\n\n[链接](https://example.org/芯片)',{words:['芯片']})
  assert.doesNotMatch(String(out),/phrase-glue/)
  assert.equal(out.messages.length,0)
})
test('lint only flags uncovered terms',async()=>{
  const file=await run('芯片和:n[芯片]',{words:['芯片']})
  assert.deepEqual(file.messages.map(m=>m.ruleId),['term'])
  assert.equal(file.messages[0].line,1)
})
test('nested and long spans',async()=>{
  const file=await run(':n[一:n[二]]',{maxLength:1})
  assert.deepEqual(file.messages.map(m=>m.ruleId),['long','nested'])
})
test('empty group',async()=>assert.equal((await run(':n[]')).messages[0].ruleId,'empty'))
