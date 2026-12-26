// Only explicit button clicks can call the public writer. Never run it from save(), ghSchedule() or restore().
let pageSession=null,pagePreview=null,pageBusy=false,pageStatus=null,pagePollTimer
function validatePublication(data){
 const bad=()=>{throw Error('发布记录无效')}
 const ids=new Set()
 for(const p of data.projects||[]){
  if(p.folioId===undefined)continue
  if(typeof p.folioId!=='string'||!/^[a-f0-9]{32}$/.test(p.folioId)||ids.has(p.folioId))bad()
  ids.add(p.folioId)
 }
 const rec=data.publication
 if(rec===undefined)return
 if(!rec||!Number.isSafeInteger(rec.id)||typeof rec.repo!=='string'||ghName(rec.repo)!==rec.repo.toLowerCase()||typeof rec.branch!=='string'||!ghSha(rec.sha)||rec.commit!==''&&!ghSha(rec.commit)||typeof rec.paused!=='boolean'||!Number.isFinite(rec.at))bad()
 const scope=rec.scope
 if(!scope||typeof scope.profile!=='boolean')bad()
 for(const k of ['projects','stories','goals','links']){
  if(!Array.isArray(scope[k])||scope[k].some(t=>typeof t!=='string'||!/^[-a-zA-Z0-9]{6,64}$/.test(t)))bad()
 }
}
function pageAllowed(){
 return ready&&showPortal&&surface==='portfolio'&&!demo&&!ghRunning
}
function pageReset(){
 pageSession=null;pagePreview=null;pageStatus=null
 clearTimeout(pagePollTimer)
}
function pageLock(){
 pageSession=null
 clearTimeout(pagePollTimer)
}
function pageRestoreScope(){
 const scope=db.publication?.scope
 const picked={projects:new Set(),stories:new Set(),goals:new Set(),links:new Set(),profile:!!scope?.profile}
 if(!scope)return picked
 const projectIds=new Set(scope.projects),goals=new Set(scope.goals)
 projects().forEach((project,i)=>{
  if(!project.folioId||!projectIds.has(project.folioId))return
  picked.projects.add(i)
  if(goals.has(project.folioId))picked.goals.add(i)
 })
 const ids=new Set(scope.stories),links=new Set(scope.links)
 for(const article of posted()){
  if(!ids.has(article.id)||article.pid>=0&&!picked.projects.has(article.pid))continue
  picked.stories.add(article.id)
  if(links.has(article.id)&&safeURL(article.link))picked.links.add(article.id)
 }
 return picked
}
function pageScope(picked){
 const list=projects().map(p=>({...p}))
 const scope={profile:picked.profile,projects:[],stories:[],goals:[],links:[]}
 for(const i of picked.projects){
  const project=list[i]
  if(!project)throw Error('所选项目已变化，请重新选择。')
  project.folioId||=Array.from(vaultRandom(16),x=>x.toString(16).padStart(2,'0')).join('')
  scope.projects.push(project.folioId)
  if(picked.goals.has(i))scope.goals.push(project.folioId)
 }
 for(const row of posted()){
  if(!picked.stories.has(row.id))continue
  if(row.pid>=0&&!picked.projects.has(row.pid))throw Error('所选文章已移动，请重新预览。')
  scope.stories.push(row.id)
  if(picked.links.has(row.id)&&safeURL(row.link))scope.links.push(row.id)
 }
 if(scope.stories.length!==picked.stories.size)throw Error('所选文章已经变化，请重新预览。')
 return {list,scope}
}
function pageHTML(picked){
 const view=pfData(db,false,picked)
 if(!view.entries.length&&!view.cards.length)throw Error('请至少选择一个项目或一篇已归档的文章。')
 return portfolioFile(view).replace('<!doctype html>','<!doctype html>\n'+pageMarker+'\n')
}
function pagePreviewStart(picked){
 if(!pageAllowed()||pageBusy)return
 const html=pageHTML(picked)
 printSelection=picked
 pagePreview={picked,html,generation:ghChange}
 render();window.scrollTo(0,0)
}
function pageCancel(){
 if(pageBusy)return
 printSelection=null;pagePreview=null
 render();window.scrollTo(0,0)
}
async function pageGuard(plan){
 const ensure=()=>{
  if(!pageAllowed()||ghChange!==plan.generation||dirty||busy||blocked||db.publication!==plan.previous)throw Error('本机档案有新变化。请等待保存完成并重新预览。')
 }
 ensure();await checkCurrentVersion();ensure()
 if(!plan.withdraw&&(plan.preview!==pagePreview||pageHTML(plan.preview.picked)!==plan.html))throw Error('已预览的内容发生了变化，请重新选择。')
}
async function pageTask(task){
 if(!pageAllowed()||pageBusy)return
 pageBusy=true
 clearTimeout(pagePollTimer)
 try{await task()}catch(err){
  pageLock()
  if(pageAllowed())render()
  const reason=err.name==='Error'?err.message:'无法确认 GitHub 的返回结果，请检查仓库状态。'
  pageFailure(reason)
 }finally{pageBusy=false}
}
async function pageConnect(repo,token,enable){
 return pageTask(async()=>{
  const previous=db.publication
  const shared=window.SuiteAuth?.valid(token)
  const ctx={repo:pageRepo(repo),token:shared?token:token.trim(),id:previous?.id,branch:previous?.branch,enable:!!enable}
  if(!shared&&!ghToken(ctx.token))throw Error('请使用公开仓库专用的细粒度令牌。')
  pageWait('正在只读检查仓库与 Pages 配置…')
  const remote=await pageInspect(ctx)
  pagePinned(ctx,remote)
  if(!remote.enabled&&(!ctx.enable||previous))throw Error('Pages 尚未开启。请在 GitHub 仓库的 Settings → Pages 选择默认分支和根目录，或在首次连接时允许应用开启。')
  if(!pageAllowed())throw Error('请回到自己的展示主页重试。')
  pageSession={ctx,expected:{sha:remote.sha,enabled:remote.enabled}}
  dismiss();render();window.scrollTo(0,0)
  announce('已核对公开仓库，尚未提交任何内容。')
  if(previous)pageCheck(false)
 })
}
async function pagePublish(withdraw=false){
 if(!pageAllowed()||pageBusy||!pageSession||!withdraw&&!pagePreview)return
 if(withdraw&&(!db.publication||db.publication.paused))return
 const {ctx,expected}=pageSession
 const plan={generation:withdraw?ghChange:pagePreview.generation,previous:db.publication,preview:pagePreview,withdraw,html:withdraw?pageGone:pagePreview.html}
 return pageTask(async()=>{
  pageWait(withdraw?'正在提交暂停展示的页面…':'正在核对版本并提交本次预览…')
  const guard=()=>pageGuard(plan)
  await guard()
  const picked=withdraw?null:pageScope(plan.preview.picked)
  const result=await pageCommit(ctx,expected,plan.html,withdraw,guard)
  try{await guard()}catch{throw Error('GitHub 已接受页面，但本机档案有变化。请核对公开仓库后再重新绑定。')}
  if(!withdraw)db.projects=picked.list
  const record={id:ctx.id,repo:ctx.repo,branch:ctx.branch,sha:result.sha,commit:result.commit,paused:withdraw,at:Date.now(),scope:withdraw?{profile:false,projects:[],stories:[],goals:[],links:[]}:picked.scope}
  pageSession.expected={sha:record.sha,enabled:true}
  db.publication=record;pagePreview=null;printSelection=null
  pageStatus={sha:record.sha,state:'waiting'}
  save();clearTimeout(timer);await flush()
  if(blocked||dirty||busy)throw Error('公开仓库已收到提交，但发布记录未能在本机保存。请先导出备份，再检查本地存储。')
  dismiss();render();window.scrollTo(0,0)
  announce(result.unchanged?'公开内容一致，无需重复提交。':'已提交，等待 GitHub Pages 构建。')
  pageCheck(false,0)
 })
}
async function pageCheck(manual=true,attempt=0){
 const session=pageSession,record=db.publication
 if(!session||!record||!pageAllowed())return
 clearTimeout(pagePollTimer)
 let state
 try{state=await pageBuild(session.ctx,record)}catch{state='unknown'}
 if(pageSession!==session||db.publication!==record||!pageAllowed()||pagePreview)return
 pageStatus={sha:record.sha,state}
 const panel=$('#publishedState')
 if(panel)panel.innerHTML=pageShelf()
 if(manual)announce(pageStateText(record))
 if(state==='waiting'&&attempt<4)pagePollTimer=setTimeout(()=>pageCheck(false,attempt+1),[5000,10000,15000,30000][attempt])
}
function pageStateText(rec){
 const state=pageStatus?.sha===rec.sha?pageStatus.state:'unknown'
 if(state==='built')return rec.paused?'已暂停展示':'已上线'
 if(state==='waiting')return rec.paused?'暂停页面构建中':'等待构建'
 if(state==='failed')return '构建失败'
 return rec.paused?'已提交暂停页面':'已提交 · 待核验'
}
function pageDisconnect(){
 if(!pageAllowed()||pageBusy||!confirm('断开发布并清除已选范围？线上页面和 Git 历史仍会保留，其他设备同步私人档案后也会解除绑定。'))return
 delete db.publication
 pageReset();printSelection=null
 save();dismiss();render()
}
