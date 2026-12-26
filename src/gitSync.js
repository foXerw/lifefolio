// Sync preferences stay outside the archive, the Sites database and exported backups.
const ghSlot='LifeFolio.github.v1.'+KEY+(hosted?'.hosted':'')
let ghStoreFound=false,ghLink=null,ghSession=null,ghPlan=null,ghRunning=false,ghTimer,ghChange=0,ghNotice='',ghPending=false
function ghSaved(){
 try{return JSON.parse(localStorage.getItem(ghSlot))||null}catch{return null}
}
function ghInit(){
 ghLink=ghSaved()
 ghPending=!!ghLink
}
function ghChanged(){
 ghChange++
 if(!ghLink)return
 ghPending=true
 ghRefresh()
 ghSchedule(15000)
}
function ghSchedule(delay=1000){
 clearTimeout(ghTimer)
 if(!ghSession?.auto||hosted||demo||ghNotice)return
 ghTimer=setTimeout(()=>{
  if(!ghSession?.auto||demo||showPortal||document.hidden||ghNotice||blocked)return
  if(ghRunning||busy||dirty||$('#edit').open||document.activeElement?.matches('input,select,textarea'))return ghSchedule(5000)
  ghRun(ghSession,true)
 },delay)
}
window.addEventListener('online',()=>ghSchedule())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ghSchedule()})
function ghIdle(){
 return !dirty&&!busy&&!blocked&&!demo&&!showPortal&&ready
}
async function ghGuard(plan){
 if(!ghIdle()||ghChange!==plan.generation||!vaultEqual(ghLink,ghSaved()))throw Error('档案或连接已变更，请等待保存完成后刷新并重新同步。')
 await checkCurrentVersion()
 if(!ghIdle()||ghChange!==plan.generation||!vaultEqual(ghLink,ghSaved()))throw Error('本机有新修改，请重新同步。')
}
async function ghConnect({repo,token,password,remember,auto}){
 if(!crypto.subtle)throw Error('同步需要 HTTPS 或支持 Web Crypto 的离线浏览器。')
 if(password.length<12)throw Error('请设置至少 12 个字符的同步口令。')
 if(!ghIdle())throw Error('请先等待当前记录保存完成。')
 try{localStorage.setItem(ghSlot+'.probe','1');localStorage.removeItem(ghSlot+'.probe')}catch{throw Error('请在浏览器中允许此站点使用本地存储。')}
 const old=ghLink||{}
 const shared=window.SuiteAuth?.valid(token)
 const ctx={repo:ghName(repo),token:shared?token:token.trim(),id:old.id,branch:old.branch,auto:!hosted&&!!auto}
 if(!ctx.token&&old.box){
  const key=await vaultKey(password,vaultSalt(old.box))
  ctx.token=await vaultOpen(key,old.box,'token/'+ctx.repo)
 }
 if(!shared&&(!ghToken(ctx.token)||ctx.token===password))throw Error('请填写细粒度令牌，并使用独立的同步口令。')
 await ghVerify(ctx)
 const remote=await ghRead(ctx)
 if(!remote&&ghLink)throw Error('原有远程文件未找到。请核对分支、权限或 Git 历史，应用不会自动重建。')
 ctx.salt=remote?vaultSalt(remote.box):vaultRandom(16)
 ctx.key=await vaultKey(password,ctx.salt)
 if(shared&&old.box)ctx.box=old.box
 if(remember&&!shared){
  const salt=vaultRandom(16)
  ctx.box=await vaultSeal(await vaultKey(password,salt),salt,vaultBytes(ctx.token),'token/'+ctx.repo)
 }
 return {ctx,remote}
}
function ghLock(remove=false){
 if(ghRunning)return
 if(remove&&!confirm('断开此浏览器与 GitHub 的连接？仅清除连接设置和本机保存的加密令牌，仓库文件和已有档案都会保留。'))return
 clearTimeout(ghTimer)
 pageLock();ghPlan=null;ghSession=null;ghNotice=''
 if(remove){localStorage.removeItem(ghSlot);ghLink=null}
 ghRefresh()
 if(tab===6)render()
}
async function ghInspect(ctx,remote,plan){
 const local=vaultData()
 plan.ctx=ctx;plan.local=local;plan.remote=remote
 const hash=await vaultDigest(local)
 if(!remote){
  if(ghLink)throw Error('仓库文件已移除。请先在 GitHub 确认原因，再重新连接。')
  return 'create'
 }
 const other=await ghDecode(ctx,remote)
 plan.other=other
 if(vaultEqual(vaultOrder(local),vaultOrder(other)))return 'equal'
 // Browser storage can be evicted independently of connection settings.
 if(!ghLink||!ghStoreFound||ghEmpty(local)&&!ghEmpty(other))return 'first'
 if(ghLink.sha===remote.sha)return 'push'
 if(ghLink.hash===hash)return 'pull'
 if(ghSha(ghLink.sha)){
  try{
   const base=await ghDecode(ctx,await ghRead(ctx,ghLink.sha))
   if(await vaultDigest(base)===ghLink.hash)plan.merged=vaultMerge(base,local,other)
  }catch{/* Missing history cannot justify replacing either copy. */}
 }
 return plan.merged?'merge':'conflict'
}
async function ghApply(plan,action){
 const {ctx,local,other,remote}=plan
 const data=action==='pull'?other:action==='merge'?plan.merged:local
 const hash=await vaultDigest(data)
 const guard=()=>ghGuard(plan)
 await guard()
 let sha=remote?.sha
 if(['create','push','merge'].includes(action)){
  if(hosted&&vaultBytes(JSON.stringify(data)).length>16000000)throw Error('此档案超过私人站点的同步上限，请导出后使用通用版。')
  sha=await ghWrite(ctx,data,sha,guard)
 }else if(action==='pull'){
  await ghVerify(ctx)
  const latest=await ghRead(ctx)
  if(latest?.sha!==sha)throw Error('仓库已更新，请重新同步。')
 }
 await guard()
 if(action==='pull'||action==='merge'){
  if(hosted&&vaultBytes(JSON.stringify(data)).length>16000000)throw Error('此档案超过私人站点的同步上限，请使用通用版。')
  if(plan.background&&($('#edit').open||document.activeElement?.matches('input,textarea,select')||document.hidden))throw Error('仓库有新记录。请保存编辑后同步。')
  pageReset();db=data
  save();clearTimeout(timer)
  await flush()
  if(!ghIdle())throw Error('取回的档案尚未保存，请导出当前备份后检查存储或其他窗口。')
  if(tab!==6){
   if([2,4,8,9,12].includes(tab))navigate(tab)
   else navigate(8)
  }
 }
 const prefs={repo:ctx.repo,id:ctx.id,branch:ctx.branch,sha,hash,auto:ctx.auto,last:Date.now()}
 if(ctx.box)prefs.box=ctx.box
 if(!vaultEqual(ghLink,ghSaved()))throw Error('其他标签页更新了连接，请刷新后核对。')
 localStorage.setItem(ghSlot,JSON.stringify(prefs))
 ghStoreFound=true;ghLink=prefs;ghSession=ctx;ghPending=false;ghPlan=null;ghNotice=''
 if(!plan.background)dismiss()
 ghRefresh()
 if(tab===6)render()
 if(!plan.background||action!=='equal')announce(({equal:'两端档案一致',create:'已建立加密档案',pull:'已取回仓库中的更新',push:'已上传加密档案',merge:'已合并并同步两端记录'})[action])
}
async function ghTask(background,worker){
 if(demo||ghRunning||showPortal||!ready)return
 clearTimeout(ghTimer)
 ghRunning=true;ghNotice=''
 if(!background)ghWait()
 ghRefresh()
 try{await worker()}catch(err){
  ghPlan=null
  ghNotice=err.name==='Error'?err.message:'同步未完成。请检查口令、文件格式或可用空间后重试。'
  if(!background)ghFailure()
 }finally{
  ghRunning=false
  ghRefresh()
 }
}
function ghRun(session=ghSession,background=false,fields=null){
 if(!session&&!fields)return ghSetup()
 const plan={generation:ghChange,background}
 return ghTask(background,async()=>{
  let ctx=session,remote
  if(fields){
   const link=await ghConnect(fields)
   ctx=link.ctx;remote=link.remote
  }else{
   await ghVerify(ctx)
   remote=await ghRead(ctx)
  }
  await ghGuard(plan)
  const action=await ghInspect(ctx,remote,plan)
  await ghGuard(plan)
  if(['create','first','conflict'].includes(action)||action==='merge'&&!background){
   if(background){ghNotice='两端都有修改，请手动核对。';return}
   plan.action=action;ghPlan=plan;ghCompare(plan,fields?.password);return
  }
  await ghApply(plan,action)
 })
}
function ghAccept(action){
 const plan=ghPlan
 if(!plan||ghRunning)return
 if(plan.action==='create'&&(!$('#confirmSync').value||$('#confirmSync').value!==plan.confirm)){
  $('#confirmSync').setCustomValidity('两次输入的同步口令不一致')
  $('#confirmSync').reportValidity();return
 }
 if(plan.action==='first'||plan.action==='conflict'){
  const empty=ghEmpty(plan.local)
  if(action==='push'&&!plan.savedOther||action==='pull'&&!empty&&!plan.savedLocal)return
  if((action==='push'||!empty)&&!confirm(action==='push'?'确认用本机内容替换远程加密档案？旧版仍保存在 Git 历史中。':'确认使用仓库版本替换当前全部档案？'))return
 }
 delete plan.confirm
 return ghTask(false,()=>ghApply(plan,action))
}
function ghEmpty(data){
 return !isPersonal&&!data.publication&&!data.profile&&!data.projects.length&&!data.papers.length&&!data.events.length&&!Object.keys(data.days).length&&!Object.keys(data.reviews).length&&!data.todos?.length&&!data.closed?.length&&!data.wake&&!data.bed&&data.daily===undefined
}
