function pageButton(){
 if(demo)return ''
 return `<button class="pfBtn pgStart" onclick="pagePick()">${icon('github',16)}${db.publication?(db.publication.paused?'重新发布':'同步更新'):'发布到 GitHub'}</button>`
}
function pageShelf(){
 const rec=db.publication
 if(!rec||demo)return ''
 const href=pageUrl(rec.repo)
 return `<div class="pgShelf"><div class="pgShelfName">${icon('github',19)}<b>GitHub Pages</b><span class="pgState">${pageStateText(rec)}</span></div>
 <a href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(href.slice(8))} ${icon('diagonal',14)}</a>
 <div class="pgShelfActions">${rec.paused?'':'<button onclick="pageCopy()">复制链接</button>'}${pageSession?'<button onclick="pageCheck()">刷新状态</button>':''}<button onclick="pageManage()">发布管理 ${icon('settings',15)}</button></div></div>`
}
async function pageCopy(){
 const rec=db.publication
 if(!rec||rec.paused||!pageAllowed())return
 const url=pageUrl(rec.repo)
 try{await navigator.clipboard.writeText(url);announce('已复制 GitHub Pages 网址。')}catch{prompt('复制公开主页网址',url)}
}
function pageToolbar(){
 if(demo||surface!=='portfolio'||printSelection&&!pagePreview)return ''
 if(!pagePreview)return `<div id="publishedState">${pageShelf()}</div>`
 const {picked}=pagePreview,session=pageSession
 const target=session?.ctx.repo||db.publication?.repo
 const replace=!!session?.expected.sha&&!db.publication
 const action=session?db.publication&&!db.publication.paused?'同步更新':'确认发布':'连接发布仓库'
 return `<div class="pgReview">
 <div class="pgReviewMain"><div><b>${icon('globe',19)}公开预览</b><span>${picked.projects.size} 个项目 · ${picked.stories.size} 篇全文${picked.profile?' · 标题与简介':''}${picked.goals.size?' · '+picked.goals.size+' 个目标':''}${picked.links.size?' · '+picked.links.size+' 个链接':''}</span></div>
 <div class="pgControls"><button class="pfBtn pfLight" onclick="pagePick()">调整范围</button><button class="pfBtn pgSubmit" onclick="${session?'pagePublish()':'pageSetup()'}">${icon('github',16)}${action}</button></div></div>
 <p>${target?`发布到 <strong>${e(target)}</strong>。 `:''}${session&&!session.expected.enabled?'本次会开启 Pages。':''}${replace?'此仓库已有 LifeFolio 主页，发布将替换其当前版本。':''}任何人都能访问这份作品集。正文、链接和 Git 提交者信息会留在公开历史中。</p>
 ${session?`<button class="pgText" onclick="pageSetup()">检查或更换令牌</button>`:''}
 </div>`
}
function pagePick(){
 if(!pageAllowed()||pageBusy)return
 const old=pagePreview?.picked||pageRestoreScope()
 const groups=projects().map((p,i)=>({i,p,rows:[]}))
 groups.push({i:-1,p:null,rows:[]})
 const indices=new Map()
 for(const row of posted())(row.pid<0?groups.at(-1):groups[row.pid]).rows.push(row)
 const checked=b=>b?'checked':''
 const choices=groups.map(({i,p,rows})=>{
  if(!p&&!rows.length)return ''
  const chosen=old.projects.has(i)
  return `<section>
   ${p?`<div class="pgPickRow"><label><input type="checkbox" data-project="${i}" ${checked(chosen)}>${coverHTML(mediaName(p,i))}<span>${e(p.name)}</span></label>
    ${p.goal?`<label class="pgMore"><input type="checkbox" data-goal="${i}" ${checked(chosen&&old.goals.has(i))} ${chosen?'':'disabled'}>含目标</label>`:''}</div>`:'<b>独立随笔</b>'}
   ${rows.map(row=>{
    indices.set(row.id,i)
    return `<div class="pgPickRow pgPaper"><label><input type="checkbox" data-story="${row.id}" ${checked(old.stories.has(row.id))}><span>${e(row.name)}<small>${row.date}</small></span></label>
    ${safeURL(row.link)?`<label class="pgMore"><input type="checkbox" data-link="${row.id}" ${checked(old.links.has(row.id))} ${old.stories.has(row.id)?'':'disabled'}>含链接</label>`:''}</div>`
   }).join('')}
  </section>`
 }).join('')
 if(!choices)return ghSheet('用 GitHub Pages 展示作品',`<p class="pgExplain">先回到档案创建项目或归档一篇总结，再来这里选择公开范围。</p>${pageGuide()}<div class="actions"><span></span><button type="button" class="primary" onclick="dismiss();leaveSurface()">回到档案</button></div>`)
 pop('选择公开范围',`<p class="pgExplain">选中项目只公开名称和图标。文章需逐篇选择，会公开标题、日期和全文。新内容默认私密。</p>
 <div class="pgFind"><input type="search" id="pgSearch" placeholder="搜索项目、文章标题或日期" aria-label="搜索项目、文章标题或日期" autocomplete="off"><span id="pgCount" role="status"></span></div>
 <div class="pfPicker pgPicker"><section><label><input type="checkbox" id="pgBio" ${checked(old.profile)}>使用我的主页标题和简介</label></section>${choices}<small hidden id="pgNoMatch">没有匹配项。清空搜索后可查看全部内容。</small></div>
 <small>没有勾选的资料、草稿、日记、计划与下一步不会出现在公开网页中。私有同步不会触发发布。</small>
 <span id="pfIssue" role="alert"></span>
 <div class="actions"><span></span><button type="button" class="sub" onclick="dismiss()">取消</button><button type="submit" class="primary">预览公开页面</button></div>`)
 const form=$('#modal'),search=$('#pgSearch'),picker=$('.pgPicker')
 const refreshCount=()=>{
  $('#pgCount').textContent=picker.querySelectorAll('[data-project]:checked').length+' 个项目 · '+picker.querySelectorAll('[data-story]:checked').length+' 篇'
 }
 refreshCount()
 search.oninput=()=>{
  const q=search.value.trim().toLowerCase()
  let found=false
  for(const group of picker.querySelectorAll('section')){
   if(group.querySelector('#pgBio'))continue
   const match=group.firstElementChild.textContent.toLowerCase().includes(q)
   let show=match
   for(const row of group.querySelectorAll('.pgPaper')){
    row.hidden=!match&&!row.textContent.toLowerCase().includes(q)
    if(!row.hidden)show=true
   }
   group.hidden=!show
   if(show)found=true
  }
  $('#pgNoMatch').hidden=found
  picker.scrollTop=0
 }
 form.onchange=ev=>{
  const target=ev.target,group=target.closest('section')
  if(!group)return
  const project=group.querySelector('[data-project]')
  if(project){
   if(target.hasAttribute('data-story')&&target.checked)project.checked=true
   if(!project.checked)group.querySelectorAll('[data-story]').forEach(x=>x.checked=false)
  }
  for(const line of group.querySelectorAll('.pgPickRow')){
   const extra=line.querySelector('.pgMore input')
   if(!extra)continue
   extra.disabled=!line.querySelector('input').checked
   if(extra.disabled)extra.checked=false
  }
  refreshCount()
 }
 form.onsubmit=event=>{
  event.preventDefault()
  const set=(key,cast=String)=>new Set(Array.from(form.querySelectorAll('[data-'+key+']:checked:not(:disabled)'),x=>cast(x.dataset[key])))
  const picked={projects:set('project',Number),stories:set('story'),links:set('link'),goals:set('goal',Number),profile:$('#pgBio').checked}
  for(const id of picked.stories)if(indices.get(id)>=0)picked.projects.add(indices.get(id))
  if(!picked.projects.size&&!picked.stories.size){$('#pfIssue').textContent='至少选择一项。要移除整个公开页面，请在发布管理中暂停展示。';return}
  dismiss();pagePreviewStart(picked)
 }
}
function pageGuide(){
 return `<ol class="ghGuide">
 <li><b>创建专用公开仓库</b><span><a href="https://github.com/new?name=lifefolio-pages" target="_blank" rel="noopener noreferrer">新建 lifefolio-pages</a>，选择 Public 并勾选 Add README。只存放公开主页，保留原来的私有仓库。</span></li>
 <li><b>开启 GitHub Pages</b><span>在仓库 Settings → Pages 选 Deploy from a branch，再选默认分支和 / (root)，保存。也可以勾选下方的首次自动配置。</span></li>
 <li><b>单独授权这个仓库</b><span><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">创建细粒度令牌</a>，只选这个公开仓库。Contents 设为 Read and write，Pages 设为 Read-only。只有首次自动配置时才需额外的写权限。</span></li></ol>`
}
function pageSetup(){
 if(!pageAllowed()||pageBusy)return
 const current=db.publication,repo=current?.repo||pageSession?.ctx.repo||''
 ghSheet('连接发布仓库',`
 <details class="ghInfo" ${current||repo?'':'open'}><summary>首次设置与授权 ${icon('down',16)}</summary>${pageGuide()}</details>
 <label>专用公开仓库<input name="repo" autocomplete="off" autocapitalize="none" spellcheck="false" required maxlength="180" ${current?'readonly':''} value="${e(repo)}" placeholder="用户名/lifefolio-pages"></label>
 <label>发布令牌<input type="password" name="token" required autocomplete="off" maxlength="300" placeholder="github_pat_…" spellcheck="false"></label>
 ${current?'':`<div class="ghChecks"><label><input type="checkbox" name="enable">首次发布时自动开启 Pages</label><small>此选项要求专用仓库的 Pages 和 Administration 均有读写权限。如果已手动开启，请保持取消勾选。</small></div>`}
 <small>令牌只保留在当前页面的内存中，刷新后需重新输入。检查时不会上传作品。</small>
 <div class="actions"><span></span><button class="sub" type="button" onclick="dismiss()">取消</button><button class="primary" type="submit">检查仓库</button></div>`,form=>{
  const f=form.elements
  const shared=window.SuiteAuth?.selected(form)
  pageConnect(f.repo.value,shared||f.token.value,!shared&&f.enable?.checked)
 })
 window.SuiteAuth?.mount($('#modal'),$('#modal').elements.token,'pages')
}
function pageWait(message){
 ghSheet('GitHub Pages',`<div class="ghWait" role="status"><i></i>${message}</div>`,null,true)
}
function pageFailure(reason){
 ghSheet('发布未完成',`<div class="ghWarning" role="alert">${e(reason)}</div><small>如果写入时网络中断，提交可能已经成功。请先到 GitHub 核对文件，不会自动重试。</small><div class="actions"><span></span><button type="button" class="sub" onclick="dismiss()">关闭</button><button type="button" class="primary" onclick="pageSetup()">重新检查</button></div>`)
}
function pageManage(){
 const rec=db.publication
 if(!rec||!pageAllowed()||pageBusy)return
 ghSheet('发布管理',`
 <div class="ghPreview"><b>${e(rec.repo)}</b><small>${pageStateText(rec)} · ${new Date(rec.at).toLocaleString('zh-CN',{hour12:false})}</small>
 <a class="link" target="_blank" rel="noopener noreferrer" href="${e(pageUrl(rec.repo))}">访问公开主页 ${icon('diagonal',14)}</a>
 <a class="link" target="_blank" rel="noopener noreferrer" href="https://github.com/${e(rec.repo)}/settings/pages">查看 GitHub Pages 设置 ${icon('diagonal',14)}</a></div>
 <p class="pgExplain">要取消部分内容，在「同步更新」中取消勾选后重新发布。暂停展示会用一张空白提示页替换公开首页，之前的提交、缓存和他人副本仍可能存在。</p>
 <div class="line">${pageSession?'<button type="button" class="sub" onclick="pageLock();dismiss();render()">清除本页令牌</button>':'<button type="button" class="primary" onclick="pageSetup()">连接发布仓库</button>'}
 <button type="button" class="link" onclick="pageDisconnect()">断开发布</button></div>
 <div class="actions">${pageSession&&!rec.paused?'<button type="button" class="delete" onclick="pagePause()">暂停展示</button>':''}<span></span><button type="button" class="sub" onclick="dismiss()">完成</button></div>`)
}
function pagePause(){
 if(!pageSession||!db.publication||db.publication.paused||!pageAllowed())return
 if(confirm('确认用暂停提示替换当前公开主页并清空已选范围？历史提交和缓存仍可能被访问。'))pagePublish(true)
}
