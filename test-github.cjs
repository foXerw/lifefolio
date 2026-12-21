// Optional integration suite: use Playwright with Chromium. No credentials or live GitHub access.
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright')
const {randomBytes}=require('node:crypto')
const pass=randomBytes(20).toString('hex'),token='github_pat_'+randomBytes(38).toString('hex')
const history=new Map(),errors=[]
const file='lifefolio.v1.json',owner={id:123,type:'User'}
const repo={id:456,private:true,visibility:'private',default_branch:'main',owner,full_name:'test/diary'}
let head,offline=false,stale=false,failToken=false,forceBlob=false,reads=0
const prefix='/repos/test/diary'
async function fake(route){
 const req=route.request(),url=new URL(req.url())
 if(url.href==='https://offline.test/')return route.fulfill({path:path.join(__dirname,'index.html'),contentType:'text/html'})
 if(url.origin!=='https://api.github.com'||url.href.includes(token)||url.href.includes(pass)){errors.push('unexpected URL');return route.abort()}
 if(offline)return route.abort()
 const send=(status,json)=>route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}})
 if(req.headers().authorization!=='Bearer '+token||failToken)return send(401,{})
 if(req.headers().referer||req.headers().cookie)errors.push('sent ambient credentials')
 if(url.pathname==='/user')return send(200,owner)
 if(url.pathname===prefix)return send(200,repo)
 if(url.pathname.startsWith(prefix+'/git/blobs/')){
  const sha=url.pathname.split('/').pop(),content=history.get(sha)
  return content?send(200,{sha,content,encoding:'base64'}):send(404,{})
 }
 if(url.pathname!==prefix+'/contents/'+file)return send(404,{})
 if(req.method()==='GET'){
  reads++
  if(!head)return send(404,{})
  return send(200,{type:'file',path:file,sha:head,encoding:forceBlob?'none':'base64',content:forceBlob?'':history.get(head)})
 }
 if(req.method()!=='PUT'||repo.visibility!=='private'){errors.push('forbidden write');return send(403,{})}
 const body=req.postDataJSON()
 if(stale||head!==body.sha)return send(409,{})
 const raw=Buffer.from(body.content,'base64').toString()
 if(body.branch!=='main'||[token,pass,'private-test'].some(s=>req.postData().includes(s)||raw.includes(s))||JSON.parse(raw).format!=='LifeFolio/v1')errors.push('bad payload')
 head=randomBytes(20).toString('hex');history.set(head,body.content)
 return send(201,{content:{sha:head}})
}
async function device(browser,width=1280){
 const p=await browser.newPage({viewport:{width,height:880},acceptDownloads:true})
 p.setDefaultTimeout(8000)
 p.on('pageerror',err=>errors.push(err.message.slice(0,130)))
 p.on('dialog',d=>d.accept())
 await p.route('**/*',fake);await p.goto('https://offline.test/')
 await p.click('.coralBtn')
 return p
}
const settled=p=>p.waitForFunction(()=>!dirty&&!busy&&!ghRunning)
const success=async p=>{
 await p.waitForFunction(()=>!ghRunning)
 const issue=await p.evaluate(()=>ghNotice)
 assert.equal(issue,'')
 await p.waitForFunction(()=>!!ghSession&&!ghPlan)
}
async function shot(p,name){
 const sizes=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('#edit').clientWidth,document.querySelector('#edit').scrollWidth])
 assert.ok(sizes[1]<=sizes[0]&&sizes[2]+1>=sizes[3],name+' '+sizes)
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})
}
async function form(p,password=pass,remember=true,auto=false){
 await p.fill('[name=repo]',repo.full_name)
 await p.fill('[name=token]',token)
 await p.fill('[name=passphrase]',password)
 await p.locator('[name=remember]').setChecked(remember)
 await p.locator('[name=auto]').setChecked(auto)
 await p.click('#modal [type=submit]')
 await settled(p)
}
async function add(p,id,text){
 await p.evaluate(([id,text])=>putPaper({id,name:text,date:now(),pid:0,draft:false,body:'private-test '+text,updated:Date.now(),link:'',next:'',stage:''}),[id,text])
 await settled(p)
}
async function sync(p){
 await p.click('#gitArea .primary')
 await settled(p)
}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})
 try{
  const a=await device(browser),b=await device(browser,390)
  await a.locator('.template').first().click();await a.click('#modal button[type=submit]');await settled(a)
  await add(a,'entry-1','private-test 🗺️ 你好')
  await a.click('#prefs');await shot(a,'settings')
  await a.click('#gitArea .primary');await shot(a,'setup')
  repo.visibility='public';repo.private=false
  await form(a)
  assert.match(await a.evaluate(()=>ghNotice),/私有仓库/)
  assert.equal(reads,0);assert.equal(history.size,0)
  repo.visibility='private';repo.private=true
  await a.click('#modal .primary');await form(a)
  await a.fill('#confirmSync',pass);await a.click('#modal [type=submit]');await success(a)
  assert.equal(history.size,1)
  const prefs=await a.evaluate(()=>JSON.stringify(localStorage))
  assert.ok(!prefs.includes(pass)&&!prefs.includes(token)&&!prefs.includes('private-test'))
  console.log('PASS private-only, initial confirmation, encrypted payload and token storage')
  await b.click('.ghStart');await shot(b,'phone')
  await form(b,pass+'bad')
  assert.match(await b.evaluate(()=>ghNotice),/口令/)
  assert.equal(await b.evaluate(()=>papers().length),0)
  assert.equal(history.size,1)
  await b.click('#modal .primary');forceBlob=true;await form(b,pass,false)
  await b.click('#pickRemote');await success(b);forceBlob=false
  assert.equal(await b.evaluate(()=>papers()[0].name),'private-test 🗺️ 你好')
  assert.equal(await b.evaluate(()=>!!ghLink.box),false)
  await add(b,'phone-1','phone');await sync(b);await success(b)
  await a.reload();await a.click('#prefs')
  await a.click('#gitArea .primary');await a.fill('[name=passphrase]',pass)
  await a.click('#modal [type=submit]');await success(a)
  assert.equal(await a.evaluate(()=>papers().length),2)
  await sync(a);await success(a);assert.equal(history.size,2)
  console.log('PASS wrong passphrase, mobile pull, large-file path, remembered token unlock and no-op')
  await add(a,'entry-a','new article');await add(b,'entry-b','other article')
  await sync(a);await success(a)
  await sync(b);await b.click('button:has-text("合并并同步")');await success(b)
  await sync(a);await success(a)
  assert.equal(await a.evaluate(()=>papers().length),4)
  await add(a,'entry-1','version A');await add(b,'entry-1','version B')
  await sync(a);await success(a);const count=history.size
  await sync(b)
  await shot(b,'conflict')
  assert.equal(await b.locator('#pickRemote').isDisabled(),true)
  assert.equal(await b.locator('#pickLocal').isDisabled(),true)
  assert.equal(history.size,count)
  await Promise.all([b.waitForEvent('download'),b.click('button:has-text("下载本机副本")')])
  await b.click('#pickRemote');await success(b)
  assert.equal(await b.evaluate(()=>papers().find(p=>p.id==='entry-1').name),'version A')
  console.log('PASS three-way independent changes and guarded conflict resolution')
  await add(a,'entry-c','pending');stale=true;await sync(a)
  assert.match(await a.evaluate(()=>ghNotice),/更新/)
  stale=false;await a.click('#modal button.sub');offline=true;await sync(a)
  assert.match(await a.evaluate(()=>ghNotice),/连接 GitHub/)
  assert.equal(history.size,count)
  offline=false;await a.click('#modal button.sub');await sync(a);await success(a)
  assert.equal(history.size,count+1)
  const original=head;head=null;await sync(a)
  assert.match(await a.evaluate(()=>ghNotice),/移除/)
  assert.equal(history.size,count+1);head=original;await a.click('#modal button.sub')
  failToken=true;await sync(b)
  assert.match(await b.evaluate(()=>ghNotice),/令牌/)
  failToken=false;await b.click('#modal button.sub')
  await a.click('button:has-text("断开")')
  assert.equal(await a.evaluate(()=>!!ghSession||!!ghSaved()),false)
  assert.equal(await a.evaluate(()=>papers().length),5)
  console.log('PASS stale SHA, offline retry, removed file, expired token and disconnect')
  const c=await device(browser,375)
  await c.setInputFiles('#load',{name:file,mimeType:'application/json',buffer:Buffer.from(history.get(head),'base64')})
  await c.fill('[name=passphrase]',pass)
  await c.click('#modal button[type=submit]');await settled(c)
  await c.waitForFunction(()=>papers().length===5)
  assert.equal(await c.evaluate(()=>!!ghLink),false)
  await c.click('#hamb');await c.click('#prefs')
  await c.click('#gitArea .primary');await form(c,pass,false,true);await success(c)
  await add(c,'auto-1','auto');await c.evaluate(()=>window.dispatchEvent(new Event('online')))
  await c.waitForFunction(()=>!ghPending&&!ghRunning)
  assert.equal(history.size,count+2)
  console.log('PASS offline recovery and opt-in automatic sync')
  const lastHead=head
  // Simulate loss of IndexedDB with the old connection metadata still in localStorage.
  await c.evaluate(async()=>{
   ghLock();localDB.close()
   await new Promise((ok,no)=>{
    const req=indexedDB.deleteDatabase('lifefolio-v1-'+KEY)
    req.onsuccess=ok;req.onerror=no
   })
  })
  await c.reload()
  await c.click('.coralBtn');await c.click('.ghStart')
  await c.fill('[name=token]',token);await c.fill('[name=passphrase]',pass)
  await c.click('#modal [type=submit]');await c.waitForSelector('#pickRemote')
  assert.equal(head,lastHead)
  await c.click('#pickRemote');await success(c)
  assert.equal(await c.evaluate(()=>papers().length),6)
  assert.equal(head,lastHead)
  const bulk=await c.evaluate(async()=>{
   const doc=vaultData(),seed=doc.papers[0]
   doc.papers=Array.from({length:2000},(_,i)=>({...seed,id:'story-'+i,body:'记录'.repeat(300)}))
   const box=await vaultSeal(ghSession.key,ghSession.salt,vaultBytes(JSON.stringify(doc)))
   const data=await ghDecode(ghSession,{box})
   return [box.codec,data.papers.length,data.papers[1999].id]
  })
  assert.deepEqual(bulk,['gzip',2000,'story-1999'])
  assert.deepEqual(errors,[])
  console.log('PASS local data eviction and 2000-entry compression/decryption')
 }finally{if(errors.length)console.error(errors.slice(0,4));await browser.close()}
})().catch(err=>{console.error(err.stack.slice(0,950));process.exitCode=1})
