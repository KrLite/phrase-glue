import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {audit} from 'phrase-glue/audit'
test('responsive layout and regressions',async()=>{
  const browser=await chromium.launch()
  try {
    const page=await browser.newPage()
    const html=body=>'data:text/html;charset=utf-8,'+encodeURIComponent('<style>'+readFileSync('style.css','utf8')+'</style><main>'+body+'</main>')
    const ok=await audit(page,html('<span class="phrase-glue">你好 <b>MDX</b></span>'))
    assert.equal(ok.length,4)
    assert.ok(ok.every(r=>r.groups===1 && !r.issues.length))
    const [bad]=await audit(page,html('<span class="phrase-glue">'+'测'.repeat(80)+'</span><p>测试<br>字。</p><span class="phrase-glue" style="white-space:normal">一<br>二</span>'),'main',[320])
    for(const type of ['outside','overflow','orphan','style','split'])
      assert.ok(bad.issues.some(i=>i.type===type),type)
  } finally {await browser.close()}
})
