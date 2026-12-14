const pw=require('../.work/node_modules/playwright'),assert=require('node:assert/strict')
async function test(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{channel:'chrome'}:{})
 try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith('http://localhost:8000/')?r.continue():r.abort())
 await p.clock.install()
 await p.goto('http://localhost:8000/')
 await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+1500))
 const click=k=>p.locator('[data-do="'+k+'"]').first().evaluate(b=>b.click())
 const key=k=>p.keyboard.press(k)
 const snap=async name=>{
  await p.evaluate(()=>document.getAnimations().forEach(a=>a.finish()))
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
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('mayz.v1')))
 const ready=async()=>{for(let n=0;n<100;n++){if(await p.evaluate(()=>document.querySelector("#clock")?.textContent.endsWith("sn")))return;await new Promise(r=>setTimeout(r,20))}throw Error(JSON.stringify([errors,await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,130),document.body.innerText])]))}
 const panel=()=>key('Control+Shift+m')
 await p.evaluate(async()=>{await document.querySelector('img').decode();await Promise.all(Array.from({length:40},(_,i)=>{let im=new Image;im.src='assets/images/'+(1+(i>>1))+(i%2?'a':'r')+'.webp';return im.decode()}))})
 for(const [width,height] of [[1280,720],[1366,768],[1440,900],[1920,1080]]){
 await p.setViewportSize({width,height})
 await snap('home')
 if(width===1280){
   await click('board');await snap('empty')
   assert.equal(await p.locator('.place').count(),0)
   await click('home')
 }
 await click('help');await snap('help');await click('close')
 await p.waitForTimeout(150);await key('Enter')
 for(let i=0;i<5;i++){
 await ready()
 if(!i)await snap('game')
 const ai=await p.evaluate(()=>document.querySelector('.choice img').src.endsWith('a.webp')?'A':'B')
 await p.clock.runFor(200)
 const choice=i===1?(ai==='A'?'B':'A'):ai
 assert.equal(await p.locator('.right').count(),0)
 await key(choice);await click(choice)
 assert.equal(await p.locator('.right').count(),1)
 if(i===0)await snap('correct')
 if(i===1)await snap('feedback')
 await p.clock.runFor(2501)
 }
 await snap('result')
 assert.equal((await state()).stats.at(-1).points,400)
 assert.ok((await state()).stats.at(-1).ms<1300)
 await click('review');await click('q4');await snap('review');await click('close')
 await p.evaluate(()=>{let f=document.querySelector('form');f.requestSubmit();f.requestSubmit()})
 assert.equal((await state()).scores.at(-1).nick,'Anonim')
 await click('board');await snap('board')
 assert.equal(await p.locator('.place').count(),Math.min(3,(await state()).scores.length))
 await click('home')
 await panel();await snap('admin');await click('close')
 console.log(engine,width,'ok')
 }
 assert.equal((await state()).scores.length,4)
 await p.waitForTimeout(150);await key('Enter');await ready();await p.clock.fastForward(61000)
 assert.equal((await state()).stats.at(-1).ms,60000)
 await snap('timeout')
 await click('home')
 await panel();await p.selectOption('select',{index:1})
 const backup=await state()
 for(const id of ['csv','json']){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:4000}),p.locator('#'+id).evaluate(b=>b.click())])
 assert.ok(require('fs').readFileSync(await d.path(),'utf8').includes('Anonim'))
 }
 await p.locator('#scores').evaluate(b=>b.click());await p.locator('#yes').evaluate(b=>b.click())
 assert.equal((await state()).scores.length,0)
 for(const obj of [{},backup]){
 await p.setInputFiles('input',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
 if(obj.version)await p.locator('#yes').evaluate(b=>b.click())
 else{await p.getByText(/Geçersiz/).waitFor({timeout:3000});await click('close');await panel()}
 }
 await p.reload();assert.deepEqual(await state(),backup)
 await p.evaluate(()=>{let d=JSON.parse(localStorage.getItem('mayz.v1'));d.scores=Array.from({length:10},(_,i)=>({...d.scores[0],nick:i?'W'.repeat(20):'<img src=x>'}));localStorage.setItem('mayz.v1',JSON.stringify(d))})
 await p.reload()
 await click('board')
 assert.equal(await p.locator('.board img').count(),0)
 assert.equal(await p.locator('.place').count(),3)
 assert.equal(await p.locator('tbody tr').count(),7)
 for(const [width,height] of [[1280,720],[1366,768],[1440,900],[1920,1080]]){await p.setViewportSize({width,height});await snap('fullboard')}
 await click('home')
 await p.clock.resume()
 await p.locator('header button').click({timeout:3000})
 await p.waitForFunction(()=>document.fullscreenElement!==null,null,{timeout:3000})
 assert.ok(await p.evaluate(()=>document.fullscreenElement===document.documentElement),engine+' fullscreen')
 console.log(engine,'fullscreen PASS')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
(async()=>{for(const e of ['chromium','webkit'])await test(e).catch(e=>{console.error(e);process.exitCode=1})})()
