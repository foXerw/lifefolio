// Browser integration with an isolated GitHub API fixture. Never uses live repositories.
const {chromium}=require('playwright')
const {randomBytes}=require('node:crypto')
const assert=require('node:assert/strict'),path=require('node:path')
const token='github_pat_'+randomBytes(38).toString('hex'),sha=()=>randomBytes(20).toString('hex')
const owner={type:'User',id:313},repo={id:827,private:false,visibility:'public',default_branch:'main',owner,full_name:'Test/lifefolio-pages'}
const prefix='/repos/test/lifefolio-pages',html_url='https://test.github.io/lifefolio-pages/'
const config={build_type:'legacy',source:{branch:'main',path:'/'}}
const errors=[],writes=[]
let site=null,built='building',latest='',index=null,extra=false,forceRace=false
async function intercept(route){
 const req=route.request(),url=new URL(req.url()),method=req.method()
 if(url.href==='https://offline.test/')return route.fulfill({path:path.join(__dirname,'index.html'),contentType:'text/html'})
 if(url.origin!=='https://api.github.com'||url.href.includes(token)){errors.push('unexpected host');return route.abort()}
 const send=(status,json={})=>route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}})
 if(req.headers().authorization!=='Bearer '+token)return send(401)
 if(req.headers().cookie||req.headers().referer)errors.push('ambient credentials')
 if(method!=='GET')writes.push([method,url.pathname])
 if(url.pathname==='/user')return send(200,owner)
 if(url.pathname===prefix)return send(200,{...repo,has_pages:!!site})
 if(url.pathname===prefix+'/contents'){
  const files=[{type:'file',path:'README.md'}]
  if(extra)files.push({type:'file',path:'notes.txt'})
  if(index)files.push({type:'file',path:'index.html',sha:index.sha})
  return send(200,files)
 }
 if(url.pathname===prefix+'/pages'){
  if(method==='POST'){
   assert.deepEqual(req.postDataJSON(),config)
   site={...config,html_url,public:true}
   return send(201,site)
  }
  return site?send(200,site):send(404)
 }
 if(url.pathname===prefix+'/pages/builds/latest')return send(200,{commit:latest,status:built})
 if(url.pathname===prefix+'/contents/index.html'){
  if(method==='GET')return index?send(200,{...index,encoding:'base64',path:'index.html',type:'file'}):send(404)
  if(!site||method!=='PUT'||repo.private){errors.push('unexpected write');return send(403)}
  const data=req.postDataJSON()
  if(data.branch!=='main'||data.sha!==index?.sha)errors.push('missing write precondition')
  if(forceRace)return send(409)
  latest=sha()
  index={sha:sha(),content:data.content}
  return send(201,{content:{sha:index.sha},commit:{sha:latest}})
 }
 errors.push('unknown endpoint')
 return send(404)
}
const html=()=>Buffer.from(index.content,'base64').toString()
const clean=async p=>p.waitForFunction(()=>!pageBusy&&!dirty&&!busy)
async function shot(p,name){
 const [width,w,sw,cw]=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,$('#edit').scrollWidth,$('#edit').clientWidth])
 assert.ok(width===w&&sw<=cw+1,name+' overflow '+[width,w,sw,cw])
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+width+'.png')})
}
async function device(browser,width){
 const p=await browser.newPage({viewport:{width,height:width>850?960:844}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',err=>errors.push(err.message.slice(0,130)))
 p.on('dialog',d=>d.accept())
 await p.route('**/*',intercept)
 await p.goto('https://offline.test/#portfolio')
 await p.waitForSelector('.pgStart')
 await p.evaluate(()=>{
  db=demoData()
  db.profile={title:'林舟的周末手记',bio:'清晨去街头拍照，周末骑车到河边。这里收集了我在工作之外，慢慢学会的小事。'}
  db.projects[0].plan='private-plan';db.projects[0].steps=['private-stage'];db.projects[2].plan='private-third'
  db.papers[0].next='private-next';db.papers[0].link='https://example.org/photo'
  db.papers[0].stage='private-stage';db.papers[3].body='private-article'
  db.papers[4].draft=true;db.papers[4].body='private-draft'
  db.days[now()]={note:'private-diary'}
  save();render()
 })
 await clean(p)
 return p
}
const submit=p=>p.click('#modal [type=submit]')
async function connect(p,enable=false,check=true){
 await p.click('.pgSubmit')
 if(await p.locator('input[name=enable]').count()){
  await p.fill('[name=repo]',repo.full_name)
  if(enable)await p.check('input[name=enable]')
 }
 await p.fill('[name=token]',token)
 await submit(p)
 await clean(p)
 if(check)assert.equal(await p.evaluate(()=>!!pageSession),true,await p.locator('#edit').innerText())
}
async function pick(p){
 await p.click('.pgStart')
 assert.equal(await p.locator('[data-story="example-4"]').count(),0)
 assert.equal(await p.locator('.pgPicker :checked').count(),0)
 await p.check('[data-story="example-0"]')
 assert.ok(await p.isChecked('[data-project="0"]'))
 assert.equal(await p.isChecked('[data-story="example-3"]'),false)
}
async function publish(p){
 await p.click('.pgSubmit');await clean(p)
 assert.equal(await p.evaluate(()=>!!db.publication&&!pagePreview),true,await p.locator('#edit').innerText())
}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})
 try{
 const p=await device(browser,1440)
 await pick(p)
 await shot(p,'scope')
 await p.fill('#pgSearch','骑完')
 assert.ok(!await p.isVisible('[data-story="example-0"]')&&await p.isVisible('[data-story="example-1"]'))
 assert.ok(await p.isChecked('[data-story="example-0"]'))
 await p.fill('#pgSearch','')
 await submit(p)
 await shot(p,'preview')
 assert.equal(await p.locator('.pfHero h1').innerText(),'我的作品集')
 await connect(p,true)
 assert.equal(writes.length,0)
 const expected=await p.evaluate(()=>pagePreview.html)
 await publish(p)
 assert.deepEqual(writes,[['POST',prefix+'/pages'],['PUT',prefix+'/contents/index.html']])
 assert.equal(html()===expected,true)
 assert.ok(html().includes('拍下小巷')&&html().includes('街头摄影手记'))
 for(const text of [token,'林舟','example.org','周末骑行计划','同一个路口','private-','一组有共同主题','example-0','<script','onclick=',repo.full_name,'pageSession','lifefolio.v1.json'])assert.ok(!html().includes(text),'unexpected field in HTML')
 assert.equal(await p.locator('.pgShelf a').getAttribute('href'),html_url)
 await p.waitForSelector('.pgState:text("等待构建")')
 built='built';await p.click('text=刷新状态');await p.waitForSelector('.pgState:text("已上线")')
 await p.context().grantPermissions(['clipboard-read','clipboard-write'])
 await p.click('text=复制链接')
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),html_url)
 await shot(p,'status')
 const saved=await p.evaluate(()=>JSON.stringify([vaultCheck(vaultData()),localStorage,sessionStorage]))
 assert.ok(!saved.includes(token))
 const pass=randomBytes(18).toString('hex')
 const boxed=await p.evaluate(async pass=>{
  const salt=vaultRandom(16)
  return vaultSeal(await vaultKey(pass,salt),salt,vaultBytes(JSON.stringify(vaultData())))
 },pass)
 const second=await device(browser,390)
 assert.ok(await second.evaluate(async({boxed,pass})=>applyRestore(await vaultRestore(boxed,pass)),{boxed,pass}))
 await clean(second)
 assert.ok(await second.evaluate(()=>!pageSession&&db.publication.repo==='Test/lifefolio-pages'&&db.days[now()].note==='private-diary'))
 await second.click('.pgStart')
 assert.ok(await second.isChecked('[data-story="example-0"]')&&!await second.isChecked('[data-story="example-3"]'))
 assert.equal(await second.locator('.pgPicker :checked').count(),2)
 await submit(second)
 assert.equal(await second.locator('.pgSubmit').innerText(),'连接发布仓库')
 await second.close()
 await p.click('.pgStart');await submit(p);await publish(p)
 assert.equal(writes.length,2,'same HTML must not be re-committed')
 await p.reload();await p.waitForSelector('.pgStart')
 assert.ok(await p.evaluate(()=>!pageSession&&db.publication.scope.stories.length===1))
 await p.evaluate(()=>{
  db.papers[0].body='更新后的相册 <script>untrusted()</script>'
  db.papers.push({...db.papers[0],id:'article-b',name:'新收录',body:'private-future'})
  save();render()
 })
 await clean(p)
 await p.click('.pgStart')
 assert.equal(await p.locator('[data-story]:checked').count(),1)
 assert.equal(await p.locator('[data-project]:checked').count(),1)
 assert.equal(await p.isChecked('[data-story="article-b"]'),false)
 for(const sel of ['#pgBio','[data-link="example-0"]','[data-goal="0"]','[data-story="example-1"]','[data-story="example-2"]'])await p.check(sel)
 await submit(p)
 await connect(p)
 assert.equal(writes.length,2)
 await p.evaluate(()=>{clearTimeout(toastTimer);document.querySelector('#toast').textContent=''})
 await shot(p,'publish')
 await publish(p)
 assert.equal(writes.length,3)
 for(const shown of ['林舟','更新后的相册','&lt;script&gt;','example.org/photo','一组有共同主题','第一次连续骑完'])assert.ok(html().includes(shown),shown)
 assert.ok(!/private-|<script|example-0|补水/.test(html()))
 await p.click('.pgStart')
 await p.uncheck('[data-project="0"]')
 assert.ok(!await p.isChecked('[data-story="example-0"]')&&!await p.isChecked('[data-link="example-0"]'))
 await submit(p);await publish(p)
 assert.ok(!html().includes('相册')&&!html().includes('摄影手记'))
 const prev=index.sha
 await p.click('.pgStart');await submit(p)
 index.sha=sha()
 await p.click('.pgSubmit');await clean(p)
 assert.match(await p.innerText('#edit'),/版本已变化/)
 assert.equal(writes.length,4)
 index.sha=prev
 await p.click('#modal .sub');await connect(p)
 await p.click('text=退出公开预览 >> nth=0')
 await p.click('text=发布管理')
 await p.click('#modal button.delete');await clean(p)
 assert.ok(html().includes('展示已暂停')&&!html().includes('林舟')&&html().length<600)
 assert.equal(await p.evaluate(()=>pageRestoreScope().stories.size),0)
 await p.close()
 for(const width of [390,320,820]){
  const m=await device(browser,width)
  await shot(m,'work')
  await pick(m);await shot(m,'scope')
  await submit(m);await shot(m,'preview')
  await m.click('.pgSubmit');await shot(m,'setup');await m.click('#modal .sub')
  if(width===390){
   for(const [change,reason] of [
    [()=>{repo.private=true},/Public/],
    [()=>{repo.private=false;extra=true},/其他文件/],
    [()=>{extra=false;index.content=Buffer.from('Other website').toString('base64')},/其他首页/],
    [()=>{index=null;site.cname='other.example'},/不兼容/],
    [()=>{site=null},/尚未开启/]
   ]){
    change();await connect(m,false,false)
    assert.match(await m.innerText('#edit'),reason)
    await m.click('#modal .sub')
   }
   assert.equal(writes.length,5)
   site={...config,html_url,public:true}
   await connect(m);await m.click('.pgSubmit');await clean(m);await shot(m,'status')
   assert.equal(writes.length,6)
   await m.click('.pgStart');await m.check('#pgBio');await submit(m)
   forceRace=true
   await m.click('.pgSubmit');await clean(m)
   assert.match(await m.innerText('#edit'),/停止写入/)
   assert.ok(!html().includes('林舟'))
   forceRace=false
   await m.click('#modal .sub');await connect(m)
   await m.evaluate(()=>{db.papers[0].body='unreviewed';save()})
   await clean(m);await m.click('.pgSubmit');await clean(m)
   assert.match(await m.innerText('#edit'),/新变化/)
   assert.equal(writes.length,7)
  }
  await m.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS Pages · scope, private exclusions, preview bytes, activation, updates, stale versions, pause, manual setup and mobile layouts')
 }finally{await browser.close()}
})().catch(err=>{console.error(String(err.stack).slice(-960));process.exitCode=1})
