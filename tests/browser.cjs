const pw=require('../.work/node_modules/playwright'),assert=require('node:assert/strict')
async function test(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{channel:'chrome'}:{})
 try{
 const p=await browser.newPage(),errors=[],external=[]
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith('http://localhost:8000/')?r.continue():(external.push(r.request().url()),r.abort()))
 await p.clock.install()
 await p.goto('http://localhost:8000/',{timeout:15000})
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+1500))
 const click=k=>p.locator('[data-do="'+k+'"]').first().evaluate(b=>b.click())
 const key=k=>p.keyboard.press(k)
 const snap=async name=>{
  await p.evaluate(async()=>{await Promise.all([...document.images].map(im=>im.decode()));document.getAnimations().forEach(a=>a.finish())})
  const overflow=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight])
  const context=engine+' '+name+' '+p.viewportSize().width
  assert.ok(overflow.every(v=>v<=0),context+' overflow '+overflow)
  if(name==='review')assert.ok(await p.locator('dialog').evaluate(d=>d.scrollHeight<=d.clientHeight&&d.scrollWidth<=d.clientWidth),context)
  if(name==='fullboard'){
    assert.ok(await p.locator('.place span').evaluateAll(names=>names.every(n=>n.scrollWidth<=n.clientWidth)),context+' clipped name')
  }
  if(name==='game'){
    const sizes=await p.locator('.choice img').evaluateAll(imgs=>imgs.map(im=>[im.clientWidth,im.clientHeight]))
    assert.deepEqual(sizes[0],sizes[1])
    assert.equal(sizes[0][0],sizes[0][1])
    assert.ok(sizes[0][1]>=p.viewportSize().height*.65)
  }
  await p.screenshot({path:'.work/'+engine+p.viewportSize().width+name+'.png'})
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mayz.v2')))
 const ready=async()=>{for(let n=0;n<100;n++){if(await p.evaluate(()=>document.querySelector("#clock")?.textContent.endsWith("sn")))return;await new Promise(r=>setTimeout(r,20))}throw Error(JSON.stringify([errors,await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,130),document.body.innerText])]))}
 const panel=()=>key('Control+Shift+m')
 const push=sel=>p.locator(sel).first().evaluate(b=>b.click())
 const tab=i=>push('[data-tab="'+i+'"]')
 const close=async()=>{await click('close');await p.waitForTimeout(150)}
 const enter=()=>key('Enter')
 const old={version:1,campus:0,sound:false,scores:[{date:1,campus:0,nick:'Eski',points:500,ms:99}],stats:[]}
 await p.evaluate(d=>localStorage.setItem('mayz.v1',JSON.stringify(d)),old)
 await p.reload({timeout:15000})
 const sizes=await p.evaluate(async()=>{
   const {questions}=await import('/js/questions.js')
   const images=questions.flatMap(q=>['a','r'].map(t=>'assets/images/'+q.id+t+'.webp'))
   return Promise.all([...images,'assets/brand/iris.svg','assets/brand/mayz.svg'].map(async path=>{
     const im=new Image();im.src=path;await im.decode();return [im.naturalWidth,im.naturalHeight]
   }))
 })
 assert.equal(sizes.length,102)
 for(let i=0;i<100;i+=2){assert(sizes[i][0]>0);assert.deepEqual(sizes[i],sizes[i+1])}
 const dimensions=[[1280,720],[1366,768],[1440,900],[1920,1080]]
 for(const [width,height] of dimensions){
   await p.setViewportSize({width,height})
   await snap('home')
   const entry=p.locator('[data-do=prize]')
   assert.equal(await entry.isDisabled(),width===1280)
   await click('help');await snap('help');await close()
   await panel();await snap('admin')
   if(width===1280){
     await push('#toggle')
     assert.deepEqual((await state()).legacy.scores,old.scores)
   }
   await tab(1)
   await p.evaluate(()=>{
     const f=document.querySelector('#settings')
     f.elements.stock.value=10;f.elements.instant.checked=true;f.requestSubmit()
   })
   await snap('settings')
   await close()
   assert(await entry.isEnabled())
   await snap('open')
   await click('prize')
   let art=0
   for(let i=0;i<7;i++){
     await ready()
     const [ai,id]=await p.evaluate(()=>{const im=document.querySelector('.choice img');return [im.src.endsWith('a.webp')?'A':'B',Number(im.src.match(/(\d+)[ar].webp/)[1])]})
     const painting=id>=21&&id<=30
     if(painting){art++;await snap('art')}
     if(!i)await snap('game')
     await p.clock.runFor(200)
     await p.evaluate(k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,repeat:true})),ai)
     assert.equal(await p.locator('.right').count(),0)
     await key(ai);await click(ai)
     assert.equal(await p.locator('.right').count(),1)
     assert.equal(await p.locator('.neutral span').textContent(),painting?'Orijinal Eser':'Gerçek Fotoğraf')
     if(painting)await snap('lesson')
     if(!i){
       await p.clock.runFor(7999)
       assert.equal(await p.locator('.right').count(),1)
       await p.clock.runFor(2)
     }else if(i%2)await enter()
     else await click('next')
   }
   assert.equal(art,2)
   await snap('result')
   const s=await state(),last=s.scores.at(-1)
   assert.equal(last.points,700);assert(last.ms>=1400&&last.ms<1600)
   assert.equal(last.gift,'pending')
   assert.equal(last.nick,'Anonim')
   assert((await p.locator('.identity').innerText()).includes(last.code))
   await click('review')
   for(let i=0;i<7;i++){await click('q'+i);await snap('review')}
   await close()
   await p.evaluate(()=>{const f=document.querySelector('form');f.querySelector('input').value='<img src=x>';f.requestSubmit();f.requestSubmit()})
   assert.equal((await state()).scores.length,s.scores.length)
   await click('board')
   assert.equal(await p.locator('.board img').count(),0)
   await snap('board');await click('f4');assert((await p.locator('.board').innerText()).includes('Eski'))
   await click('home')
   assert(await entry.isEnabled())
   if(width===1280){
     await enter();await ready();await p.clock.fastForward(91000)
     const repeat=await state()
     assert.deepEqual(repeat.scores.map(s=>s.code),['GZ-0001','GZ-0002'])
     await click('home')
     await p.reload({timeout:15000})
     assert(await entry.isEnabled())
     assert.deepEqual(await state(),repeat)
   }
   await click('start');await ready();await snap('free')
   const wrong=await p.evaluate(()=>document.querySelector('.choice img').src.endsWith('a.webp')?'B':'A')
   await click(wrong);await snap('wrong');await click('next');await ready()
   await p.clock.fastForward(91000);await snap('timeout')
   assert.equal((await state()).stats.at(-1).ms,90000)
   await push('form button')
   assert.equal((await state()).scores.at(-1).code,null)
   assert.equal(await p.locator('.gift').count(),0)
   await click('home')
   console.log(engine,width,'PASS')
 }
 await panel();await tab(1);await push('#giftGZ-0001');await push('#yes')
 assert.equal((await state()).scores[0].gift,'given')
 await tab(0);await push('#toggle');await push('#yes');await close()
 assert(await p.locator('[data-do=prize]').isDisabled())
 assert(await p.locator('[data-do=start]').isEnabled())
 await panel();await push('#final');await push('#yes')
 assert(await p.locator('#toggle').isDisabled())
 await tab(1);await snap('winners');await push('#award'+(await state()).events[0].final[0]);await push('#yes')
 await tab(2);await snap('stats');await tab(3);await snap('files')
 const backup=await state()
 for(const id of ['scoresCsv','prizeCsv','winnersCsv','json']){
   const [download]=await Promise.all([p.waitForEvent('download'),push('#'+id)])
   const text=require('fs').readFileSync(await download.path(),'utf8')
   assert(text.includes('GZ-'))
   if(id==='json')assert.deepEqual(JSON.parse(text),backup)
   if(['prizeCsv','winnersCsv'].includes(id))assert(!text.includes('<img'))
 }
 await push('#clear');await push('#yes')
 for(const obj of [{},backup]){
   await p.setInputFiles('input[type=file]',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
   if(obj.version)await push('#yes')
   else{await p.getByText(/Geçersiz/).waitFor();await close();await panel();await tab(3)}
 }
 await p.reload({timeout:15000})
 assert.deepEqual(await state(),backup)
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('mayz.v1'))),old)
 await panel();await push('#trial')
 assert(await p.locator('body').evaluate(b=>b.classList.contains('trial')))
 await push('#toggle')
 await tab(3);await push('#reset');await push('#yes')
 assert.deepEqual(await state(),backup)
 await tab(0);await push('#trial');await close()
 await click('board');await snap('final')
 assert((await p.locator('.board').innerText()).includes('Kesinleşen Sonuçlar'))
 await click('home')
 await p.evaluate(()=>{
   const d=JSON.parse(localStorage.getItem('mayz.v2'))
   d.scores.push(...Array.from({length:10},()=>({...d.scores.find(s=>!s.code),id:crypto.randomUUID(),nick:'W'.repeat(20)})))
   localStorage.setItem('mayz.v2',JSON.stringify(d))
 })
 await p.reload({timeout:15000});await click('board');await click('f3')
 assert.equal(await p.locator('tbody tr').count(),7)
 for(const [width,height] of dimensions){await p.setViewportSize({width,height});await snap('fullboard')}
 await click('home')
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('quota')}})
 await click('start');await ready();await p.clock.fastForward(91000)
 assert((await p.locator('dialog').innerText()).includes('Kayıt başarısız'))
 assert.equal(await p.locator('.gift').count(),0)
 await close()
 await p.clock.resume()
 await p.locator('header button').click()
 await p.waitForFunction(()=>document.fullscreenElement!==null,null,{timeout:3000})
 assert.ok(await p.evaluate(()=>document.fullscreenElement===document.documentElement))
 assert.deepEqual(errors,[])
 assert.deepEqual(external,[])
 console.log(engine,'fullscreen, offline, storage, admin PASS')
 }finally{await browser.close()}
}
;(async()=>{
 for(const engine of ['chromium','webkit']){
   try{await test(engine)}
   catch(error){console.error(engine,error);process.exitCode=1}
 }
})()
