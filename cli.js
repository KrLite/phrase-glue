#!/usr/bin/env node
import {copyFile,mkdir} from 'node:fs/promises'
import {constants} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {audit} from './audit.js'
const [cmd,url,selector]=process.argv.slice(2)
if (cmd==='init') {
  const dest='.agents/skills/phrase-glue'
  await mkdir(dest,{recursive:true})
  await copyFile(new URL('./skills/phrase-glue/SKILL.md',import.meta.url),dest+'/SKILL.md',constants.COPYFILE_EXCL)
  console.log('Installed '+dest+' · follow AGENTS.md for MDX and CSS integration.')
} else if (cmd==='audit' && url) {
  const {chromium}=createRequire(resolve('package.json'))('playwright')
  const browser=await chromium.launch()
  try {
    const results=await audit(await browser.newPage(),url,selector)
    console.log(JSON.stringify(results,null,2))
    if(results.some(r=>r.issues.length)) process.exitCode=1
  } finally { await browser.close() }
} else {
  console.error('phrase-glue init | audit <url> [selector]')
  process.exitCode=2
}
