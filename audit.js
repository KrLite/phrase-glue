// Runs inside the page via Playwright. No external closures.
export async function inspect(selector) {
  await document.fonts.ready
  const roots = [...document.querySelectorAll(selector)]
  if (!roots.length) throw Error('No matching content: ' + selector)
  const issues = []
  let groups = 0
  for (const root of roots) {
    const box = root.getBoundingClientRect()
    if (!box.width) continue
    if (root.scrollWidth > root.clientWidth + 1) issues.push({type:'overflow'})
    for (const el of root.querySelectorAll('.phrase-glue')) {
      if (!el.getClientRects().length) continue
      groups++
      const text = el.textContent
      const range = document.createRange()
      range.selectNodeContents(el)
      const rects = [...range.getClientRects()].filter(r => r.width && r.height)
      if (getComputedStyle(el).whiteSpace !== 'nowrap') issues.push({type:'style',text})
      if (rects.some(r => r.left < Math.max(0,box.left)-1 || r.right > Math.min(innerWidth,box.right)+1))
        issues.push({type:'outside',text})
      if (rects.length && Math.max(...rects.map(r=>r.top)) >= Math.min(...rects.map(r=>r.bottom)))
        issues.push({type:'split',text})
    }
    for (const el of root.querySelectorAll('p,h1,h2,h3')) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const last = []
      const range = document.createRange()
      let tail = walker.lastChild(); while (tail && walker.lastChild()) tail = walker.currentNode;
      for (let n = tail; n && last.length < 2; n = walker.previousNode()) {
        for (let i=n.length; i && last.length<2;) {
          const end=i--
          if (i && /[\uDC00-\uDFFF]/.test(n.data[i])) i--
          const ch=n.data.slice(i,end)
          if (/^[\s\p{P}]$/u.test(ch)) continue
          range.setStart(n,i)
          range.setEnd(n,end)
          const r=range.getBoundingClientRect()
          if (r.width) last.push({ch,r})
        }
      }
      if (last.length===2 && /\p{Script=Han}/u.test(last[0].ch) && last[0].r.top >= last[1].r.bottom-1)
        issues.push({type:'orphan',text:el.textContent.slice(-32)})
    }
  }
  return {width:innerWidth,groups,issues}
}

export async function audit(page,url,selector='main',widths=[320,375,768,1440]) {
  const results=[]
  for (const width of widths) {
    await page.setViewportSize({width,height:900})
    const response=await page.goto(url,{waitUntil:'load'})
    if (response && !response.ok()) throw Error('HTTP ' + response.status())
    await page.locator(selector).first().waitFor({state:'visible'})
    results.push(await page.evaluate(inspect,selector))
  }
  return results
}
