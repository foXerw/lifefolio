// #showcase always uses synthetic data. #portfolio is a local preview, never a sharing URL.
let surface='',printSelection=null
function routeSurface(){
 const hash=typeof location==='undefined'?'':location.hash.slice(1)
 if(hash==='portfolio'||hash==='showcase')return hash
 return !isPersonal&&['home','templates','how','questions'].includes(hash)?'home':''
}
function initSurface(){
 surface=routeSurface()
 if(surface)showPortal=true
}
function clearSurface(){
 surface='';printSelection=null;pagePreview=null
 if(typeof location!=='undefined'&&location.hash)history.replaceState(null,'',location.pathname+location.search)
}
function openSurface(name){
 if(ghRunning)return announce('请等待同步完成')
 drawer(false);surface=name;printSelection=null;pagePreview=null;showPortal=true
 if(typeof location!=='undefined'&&location.hash!=='#'+name)history.pushState(null,'','#'+name)
 render();window.scrollTo(0,0)
}
function leaveSurface(){
 showPortal=false;clearSurface();navigate(8)
 if(ghPending)ghSchedule()
}
window.addEventListener('hashchange',()=>{
 if(!ready)return
 if(pageBusy||$('#edit').open)return
 const next=routeSurface()
 if(next&&next!==surface)openSurface(next)
 else if(!next&&surface&&location.hash===''){
  if(!isPersonal&&!hasWorkspace&&!demo){surface='';showPortal=true;render();window.scrollTo(0,0)}
  else leaveSurface()
 }
})
function homeProfile(data,sample){
 if(sample||(demo&&!data.profile))return {title:'林舟的周末手记',bio:'我喜欢在清晨拍照，骑车走没走过的路，晚上练一段指弹。这里收集了我在工作之外，慢慢学会的小事。'}
 return {title:data.profile?.title||'我的作品集',bio:data.profile?.bio??'这里收录了我的长期项目，以及每个阶段值得留下的故事。'}
}
function pfData(data,sample=false,selection=null){
 // Copy only fields rendered on the page. Never serialize the workspace in exported HTML.
 const cards=[],entries=[]
 const index=new Map()
 for(const [i,p] of (data.projects||seeds).entries()){
  if(selection&&!selection.projects.has(i))continue
  index.set(i,cards.length)
  cards.push({name:p.name,cover:mediaName(p,i),goal:!selection||(selection.goals instanceof Set?selection.goals.has(i):selection.goals)?p.goal:'',count:0})
 }
 const list=(data.papers||[]).filter(p=>!p.draft&&(!selection||selection.stories.has(p.id)))
 list.sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)
 for(const row of list){
  if(row.pid>=0&&!index.has(row.pid))continue
  const group=index.get(row.pid)??-1
  if(group>=0)cards[group].count++
  entries.push({group,name:row.name,body:row.body,date:row.date,link:(!selection||(selection.links instanceof Set?selection.links.has(row.id):selection.links))&&safeURL(row.link)?row.link:''})
 }
 return {cards,entries,...(selection?.profile===false?{title:'我的作品集',bio:''}:homeProfile(data,sample))}
}
function pfNav(sample,file){
 const logo='<span class="pfLogo">%%LOGO%%LifeFolio</span>'
 if(file)return logo+'<small>个人作品集</small>'
 if(pagePreview&&!sample)return `<button onclick="leaveSurface()">${logo}</button><div class="pfTools"><button class="pfBtn pfLight" onclick="pageCancel()">退出公开预览</button></div>`
 const back='<button class="pfBtn pfDark" onclick="leaveSurface()">返回档案 '+icon('next',14)+'</button>'
 if(sample)return `<button onclick="${isPersonal?'leaveSurface()':'goPortal()'}">${logo}</button><div class="pfTools"><button class="pfBtn pfLight" onclick="${isPersonal?'leaveSurface()':'goPortal()'}">${isPersonal?'我的档案':'产品首页'}</button>${isPersonal?'':`<button class="pfBtn pfDark" onclick="begin()">${hasWorkspace?'我的档案':'开始使用'} ${icon('diagonal',15)}</button>`}</div>`
 return `<button onclick="leaveSurface()">${logo}</button><div class="pfTools">${printSelection?'<button class="pfBtn pfLight" onclick="choosePieces()">重新选择</button><button class="pfBtn pfAccent" onclick="downloadPortfolio()">下载 HTML</button>':`<button class="pfBtn pfLight" onclick="editProfile()">${icon('pen',16)}编辑主页</button><button class="pfBtn pfAccent" onclick="choosePieces()">${icon('backup',16)}导出展示页</button>${pageButton()}`}${back}</div>`
}
function renderPortfolio(view,sample=false,file=false){
 const {cards,entries,title,bio}=view
 const eyebrow=file?'个人作品集':sample||demo?'示例作品集':pagePreview?'发布预览 · 仅含所选内容':printSelection?'导出预览 · 仅含所选内容':'我的展示主页 · 私密预览'
 const rules=cards.map((card,i)=>{
  const match=`.pfContent:has(#pf-${i}:checked)`
  return match+' .pfStory:not(.group'+i+'){display:none}'+(card.count?'':match+' .pfBlank{display:block}')
 }).join('')
 return `<div class="pf">
 <header><div class="pfWidth pfBar">${pfNav(sample,file)}</div></header>
 <${file?'main':'div'} class="pfWidth pfBody">
 ${!file&&!sample?pageToolbar():''}
 <section class="pfHero"><div><div class="pfKicker">${sunMark()}${eyebrow}</div>
 <h1>${e(title)}</h1><p>${e(bio)}</p>
 <div class="pfNumbers"><span>${icon('folder',17)} ${cards.length} 个项目</span><i></i><span>${icon('file',17)} ${entries.length} 篇总结</span>${entries.length?`<i></i><span>${icon('calendar',16)} ${entries.at(-1).date.slice(0,7).replace('-','.')} 起</span>`:''}</div>
 </div>${landscape}</section>
 <div class="pfContent">
 <style>${rules}</style>
 <div class="pfTitle"><h2>项目集</h2>${cards.length?`<label class="pfAll"><input type="radio" checked name="category" id="pf-all">全部项目 ${icon('grid',15)}</label>`:''}</div>
 <div class="pfGrid pfCount${cards.length}">${cards.map((card,i)=>`<label class="pfCard"><input type="radio" id="pf-${i}" name="category" aria-label="筛选 ${e(card.name)}">
 <span class="pfCardTop">${coverHTML(card.cover)}<small>${card.count} 篇</small></span>
 <b>${e(card.name)}</b>${card.goal?'<span class="pfGoal">'+e(card.goal)+'</span>':''}</label>`).join('')}</div>
 ${!cards.length&& !file&&!printSelection?'<button class="pfBtn pfLight" onclick="leaveSurface()">回到档案创建第一个项目</button>':''}
 <div class="pfTitle pfLater"><h2>成果时间线</h2><small>${entries.length?'展开阅读全文':''}</small></div>
 <section class="pfFlow">${entries.map(p=>`<details class="pfStory group${p.group}"><summary>
 <time datetime="${p.date}">${p.date.replaceAll('-','.')}</time>
 <span class="pfTrack"></span>
 <span class="pfBy"><small>${e(cards[p.group]?.name||'独立随笔')}</small><b>${e(p.name)}</b></span>${icon('down',17)}
 </summary><div class="pfText">${e(p.body)}${p.link?`<a rel="noopener noreferrer" target="_blank" href="${e(p.link)}">查看作品 ${icon('diagonal',15)}</a>`:''}</div></details>`).join('')}
 <p class="pfBlank">${file?'这组项目暂未收录文章。':'这里会展示已归档的阶段总结。'}</p></section>
 </div>
 </${file?'main':'div'}><footer class="pfWidth"><span>%%LOGO%% LifeFolio</span>${file?'':sample?'<button onclick="goPortal()">了解 LifeFolio</button>':pagePreview?'<button onclick="pageCancel()">退出公开预览</button>':printSelection?'<button onclick="printSelection=null;render();window.scrollTo(0,0)">退出导出预览</button>':'<button onclick="openSurface(\'showcase\')">查看示例主页</button>'}</footer>
 </div>`
}
function portfolio(){
 const sample=surface==='showcase'
 return renderPortfolio(pfData(sample?demoData():db,sample,sample?null:printSelection),sample)
}
function editProfile(){
 if(surface!=='portfolio')return
 const profile=homeProfile(db,false)
 pop('编辑展示主页',`<label>主页标题<input required name="name" maxlength="48" value="${e(profile.title)}"></label>
 <label>个人简介<textarea name="bio" maxlength="400" rows="4">${e(profile.bio)}</textarea></label>
 <p class="minor">主页资料保存在档案中。导出网页时会包含标题和简介。</p>`,fields=>{
  if(!fields.name.trim())return false
  db.profile={title:fields.name.trim(),bio:fields.bio.trim()};return true
 })
}
function choosePieces(){
 if(surface!=='portfolio'||pagePreview)return
 const rows=posted(),old=printSelection
 const blocks=projects().map((v,i)=>({name:v.name,id:i,rows:[]}));blocks.push({name:'独立随笔',id:-1,rows:[]})
 for(const p of rows)(p.pid<0?blocks.at(-1):blocks[p.pid]).rows.push(p)
 pop('选择展示内容',`<p class="minor">分享时请发送导出的文件。网页包含主页标题、简介、勾选的项目名和所选文章的标题、日期与全文。请先检查正文中的私人信息。</p>
 <div class="pfPicker">${blocks.map(g=>g.id<0&&!g.rows.length?'':`<section>${g.id<0?'<b>独立随笔</b>':`<label><input type="checkbox" data-project="${g.id}" ${old?.projects.has(g.id)?'checked':''}>${coverHTML(mediaName(projects()[g.id],g.id))}${e(g.name)}</label>`}
 ${g.rows.map(p=>`<label class="pfSelectStory"><input type="checkbox" data-story="${p.id}" ${old?.stories.has(p.id)?'checked':''}><span>${e(p.name)}<small>${p.date}</small></span></label>`).join('')}</section>`).join('')||'<p>请先创建项目或归档总结。</p>'}</div>
 <div class="pfOptions"><label><input type="checkbox" id="pfGoals" ${old?.goals?'checked':''}>附上所选项目的目标</label><label><input type="checkbox" id="pfLinks" ${old?.links?'checked':''}>附上文章的成果链接</label></div>
 <small>不含草稿、日记、计划或下一步。文件由本机生成，未加密，任何拿到文件的人都可以阅读。</small><span id="pfIssue" role="alert"></span>
 <div class="actions"><span></span><button type="button" class="sub" onclick="dismiss()">取消</button><button type="submit" class="primary">预览所选内容</button></div>`)
 const form=$('#modal')
 form.onchange=ev=>{
  const t=ev.target,group=t.closest('section')
  if(!group)return
  if(t.hasAttribute('data-story')&&t.checked){
   const p=group.querySelector('[data-project]')
   if(p)p.checked=true
  }
  if(t.hasAttribute('data-project')&&!t.checked)group.querySelectorAll('[data-story]').forEach(x=>x.checked=false)
 }
 form.onsubmit=ev=>{
  ev.preventDefault()
  const items=new Set(Array.from(form.querySelectorAll('[data-project]:checked'),x=>+x.dataset.project))
  const stories=new Set(Array.from(form.querySelectorAll('[data-story]:checked'),x=>x.dataset.story))
  if(!items.size&&!stories.size){$('#pfIssue').textContent='请至少选择一个项目或一篇文章。';return}
  printSelection={projects:items,stories,links:$('#pfLinks').checked,goals:$('#pfGoals').checked}
  dismiss();render();window.scrollTo(0,0)
 }
}
function downloadPortfolio(){
 if(surface!=='portfolio'||!printSelection||pagePreview)return
 download('LifeFolio-portfolio.html',portfolioFile(pfData(db,false,printSelection)),'text/html')
}
function portfolioFile(view){
 const style=%%PORTSTYLE%%
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>${e(view.title)} · LifeFolio</title><link rel="icon" href="%%FAVICON%%"><style>body{margin:0}${style}</style></head><body>${renderPortfolio(view,false,true)}</body></html>`
}
