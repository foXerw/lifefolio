function ghLabel(){
 if(ghRunning)return '同步中…'
 if(ghNotice)return '需要检查'
 if(!ghSession)return ghLink?'待解锁':'未连接'
 return ghPending?'待同步':'已同步'
}
function ghPanel(){
 if(demo)return ''
 const paired=!!ghLink,active=!!ghSession
 return `<div class="ghCard"><div class="ghHeading"><span class="ghMark">${icon('github',23)}</span><div><h2>GitHub 私有仓库</h2><small>${paired?e(ghLink.repo):'跨设备同步 · 可选'}</small></div>
 <span class="ghBadge ${active&&!ghNotice&&!ghPending?'ready':''}">${ghLabel()}</span></div>
 <p>${paired?'上次同步于 '+new Date(ghLink.last).toLocaleString('zh-CN',{hour12:false})+' · '+(ghLink.auto?'解锁后自动同步':'手动同步'):'把项目、总结、草稿和日常记录加密后存入自己的私有仓库。手机和电脑可以接着写，Git 历史保留旧版本。'}</p>
 ${ghNotice?`<p class="ghWarning" role="alert">${e(ghNotice)}</p>`:''}
 <div class="line"><button class="primary" ${ghRunning?'disabled':''} onclick="ghRun()">${icon(active?'cloud':'github',17)}${active?'立即同步':paired?'解锁并同步':'连接 GitHub'}</button>
 ${active?'<button class="sub" onclick="ghLock()">锁定同步</button>':''}
 ${paired?'<button class="link" onclick="ghSetup(true)">管理连接</button><button class="light" onclick="ghLock(true)">断开</button>':'<button class="link" onclick="ghHelp()">设置指南</button>'}</div>
 ${paired?'<small class="ghTip">锁定或刷新后暂停同步。此设备仍可查看已保存的记录。</small>':''}</div>`
}
function ghRefresh(){
 if(demo||!ready)return
 const bar=$('#gitArea')
 if(bar)bar.innerHTML=ghPanel()
 const state=$('#gitStatus')
 if(state)state.textContent=ghLink?'GitHub · '+ghLabel():hosted?'仅自己可见':'保存在当前浏览器'
 const mobile=$('#gitMobile')
 if(mobile){
  mobile.hidden=!ghLink
  mobile.innerHTML=icon('github',15)+ghLabel()
 }
 const fast=$('#gitFast')
 if(fast){
  fast.hidden=!ghLink
  fast.innerHTML=icon('github',17)+'GitHub · '+ghLabel()
 }
}
function ghSheet(title,body,submit,locked=false){
 const d=$('#edit')
 d.classList.add('gitSheet')
 d.innerHTML=`<form id="modal" autocomplete="off"><div class="cross"><h2 id="dialogtitle">${icon('github',22)}${title}</h2>${locked?'':ib('close','关闭','dismiss()')}</div>${body}</form>`
 $('#modal').onsubmit=ev=>{ev.preventDefault();if(submit)submit(ev.currentTarget)}
 d.oncancel=event=>{if(locked)event.preventDefault()}
 d.onclose=()=>{
  if(d.open)return
  d.classList.remove('gitSheet');d.innerHTML='';d.oncancel=null;d.onclose=null;ghPlan=null
  if(ghPending)ghSchedule(15000)
 }
 if(!d.open)d.showModal()
 d.scrollTop=0
}
function ghGuide(){
 return `<ol class="ghGuide">
 <li><b>准备一个专用私有仓库</b><span>在自己的 GitHub 账号下<a href="https://github.com/new?name=lifefolio-data" target="_blank" rel="noopener noreferrer">新建仓库</a>，选择 Private 并勾选 Add README。两台设备使用同一仓库，不要选择公开源码仓库。</span></li>
 <li><b>每台设备分别创建细粒度令牌</b><span><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">创建令牌</a>时选 Only select repositories，只选这个仓库。将 Contents 设为 Read and write，其余保留默认值。设置到期时间，过期后在「管理连接」更换。</span></li>
 <li><b>设置并妥善保存同步口令</b><span>两端输入同一口令。档案在浏览器内用 AES-GCM 加密。口令不上传，忘记后无法通过 GitHub 解密。建议另存完整 JSON 备份。</span></li>
 </ol>`
}
function ghHelp(){
 ghSheet('设置指南',ghGuide()+'<div class="actions"><span></span><button class="primary" type="button" onclick="ghSetup()">开始连接</button></div>')
}
function ghSetup(manage=false){
 if(demo||ghRunning||!ready||showPortal)return
 const old=ghLink||{},unlock=!!ghLink&&!manage
 const remembered=!!old.box
 const fields=`<label>私有仓库<input name="repo" autocomplete="off" autocapitalize="none" spellcheck="false" value="${e(old.repo)}" ${old.repo?'readonly':''} placeholder="用户名/lifefolio-data" maxlength="180" required></label>
 <label>细粒度访问令牌<input type="password" name="token" autocomplete="off" spellcheck="false" placeholder="${remembered?'留空使用已加密的令牌':'github_pat_…'}" ${remembered?'':'required'} maxlength="300"></label>`
 ghSheet(ghLink?manage?'管理连接':'解锁并同步':'连接私有仓库',`
 ${!ghLink?`<details class="ghInfo"><summary>第一次使用？查看仓库与授权步骤 ${icon('down',15)}</summary>${ghGuide()}</details>`:''}
 ${unlock&&remembered?`<div class="ghHint">${e(old.repo)} · 已加密保存令牌</div><details class="ghInfo"><summary>更换令牌 ${icon('down',15)}</summary>${fields}</details>`:fields}
 <label>同步口令<input name="passphrase" type="password" autocomplete="off" minlength="12" maxlength="512" required placeholder="${ghLink?'输入原同步口令':'至少 12 个字符，两台设备保持一致'}"></label>
 <small>${ghLink?'请使用首次建立档案时的口令。':'新档案请自设独立长口令并保管好。已有档案请填写原口令。'}切勿使用 GitHub 登录密码。</small>
 <div class="ghChecks"><label><input type="checkbox" name="remember" ${remembered?'checked':''}>用同步口令加密令牌，保留在本机</label>
 ${hosted?'':`<label><input type="checkbox" name="auto" ${old.auto?'checked':''}>本页解锁后自动同步</label><small>停止编辑约 15 秒或回到页面时同步。换设备前请确认状态。</small>`}</div>
 <small>令牌仅发送至 api.github.com。${hosted?'取回的记录也会写入你的私人站点。':'本地档案仍保存在浏览器。'} 请只在可信页面输入。</small>
 <div class="actions"><span></span><button type="button" class="sub" onclick="dismiss()">取消</button><button class="primary" type="submit">${ghLink?'解锁并同步':'检查仓库'}</button></div>`,form=>{
  const f=form.elements
  ghRun(null,false,{repo:f.repo.value,token:window.SuiteAuth?.selected(form)||f.token.value,password:f.passphrase.value,auto:f.auto?.checked,remember:f.remember.checked})
 })
 window.SuiteAuth?.mount($('#modal'),$('#modal').elements.token,'archive')
}
function ghWait(){
 ghSheet('GitHub 同步','<div role="status" class="ghWait"><i></i>正在核对档案与仓库版本…</div>',null,true)
}
function ghFailure(){
 ghSheet('同步未完成',`<div class="ghWarning" role="alert">${e(ghNotice)}</div><small>不会自动重试。请先核对本机数据和仓库状态。</small>
 <div class="actions"><span></span><button class="sub" type="button" onclick="dismiss()">关闭</button><button type="button" class="primary" onclick="ghSetup(true)">检查连接</button></div>`)
}
function ghPreview(title,data,other){
 const previous=new Map((other?.papers||[]).map(p=>[p.id,p]))
 const entries=data.papers.filter(p=>!other||!vaultEqual(p,previous.get(p.id))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3)
 return `<div class="ghPreview"><b>${title}</b><small>${vaultSummary(data)}</small>${entries.map(v=>`<span>${v.date}　${e(v.name.slice(0,58)||'未命名草稿')}${other?' · '+e(v.body.slice(0,82)):''}</span>`).join('')}</div>`
}
function ghCompare(plan,password){
 const {local,other,action,ctx}=plan
 const repo=`<div class="ghHint">${icon('lock',16)}${e(ctx.repo)} · ${e(ctx.branch)}</div>`
 const cancel='<button class="sub" type="button" onclick="dismiss()">取消</button>'
 if(action==='create'){
  plan.confirm=password
  ghSheet('在私有仓库中建立档案',repo+ghPreview('即将上传本机档案',local)+`<small>将在默认分支创建 ${vaultFile}。所有项目、事件、日记和草稿都在加密范围内。请将口令另存到密码管理器，遗失后无法找回。</small>
  <label>再次输入同步口令<input id="confirmSync" type="password" required autocomplete="off" oninput="this.setCustomValidity('')"></label>
  <div class="actions"><span></span>${cancel}<button class="primary" type="submit">加密并上传</button></div>`,()=>ghAccept('create'))
  return
 }
 if(action==='merge'){
  ghSheet('两端都有新记录',repo+ghPreview('合并后',plan.merged)+`<small>两边修改了不同的记录，可以合并到同一份档案。确认后会同步更新本机和仓库。</small><div class="actions"><span></span>${cancel}<button class="primary" type="button" onclick="ghAccept('merge')">合并并同步</button></div>`)
  return
 }
 const empty=ghEmpty(local)
 ghSheet(empty?'从 GitHub 取回档案':action==='first'?'选择首次同步的版本':'需要手动核对修改',repo+
 (empty?'':`<p class="ghWarning">${action==='first'?'本机与仓库已有不同的档案。':'两端的修改无法安全合并。'}请先下载将被替换的版本，再选择保留哪一份。下载的是未加密 JSON，请妥善保管。取消会保留两端原状。</p>
 ${ghPreview('本机',local,other)}<button class="link" type="button" onclick="ghCopy('local',this)">${icon('backup',16)}下载本机副本</button>`)+
 ghPreview('GitHub 私有仓库',other,local)+
 (empty?'':`<button class="link" type="button" onclick="ghCopy('other',this)">${icon('backup',16)}下载仓库副本</button>`)+
 `<div class="actions">${cancel}<span></span>${empty?'':'<button type="button" id="pickLocal" class="sub" disabled onclick="ghAccept(\'push\')">保留本机</button>'}<button id="pickRemote" class="primary" type="button" ${empty?'':'disabled'} onclick="ghAccept('pull')">${empty?'取回档案':'保留仓库'}</button></div>`)
}
function ghCopy(which,button){
 const plan=ghPlan
 if(!plan)return
 download('lifefolio-'+which+'-'+now()+'.json',JSON.stringify(plan[which],null,2),'application/json')
 if(which==='local'){plan.savedLocal=true;$('#pickRemote').disabled=false}
 else{plan.savedOther=true;$('#pickLocal').disabled=false}
 button.textContent='重新下载'+(which==='local'?'本机':'仓库')+'副本'
}
function ghRecover(box){
 if(demo||ghRunning)return
 ghSheet('恢复加密档案',`<small>在本机解密下载的 GitHub 文件。此操作不需要访问令牌。</small>
 <label>同步口令<input name="passphrase" type="password" autocomplete="off" required></label>
 <small class="ghWarning" id="vaultIssue" role="alert" hidden></small>
 <div class="actions"><span></span><button type="button" class="sub" onclick="dismiss()">取消</button><button type="submit" class="primary">解密并检查</button></div>`,async form=>{
  const issue=$('#vaultIssue')
  try{
   const data=await vaultRestore(box,form.elements.passphrase.value)
   if(!form.isConnected||!$('#edit').open)return
   if(applyRestore(data))dismiss()
  }catch{issue.hidden=false;issue.textContent='解密失败。请核对同步口令、文件和浏览器版本。'}
 })
}
