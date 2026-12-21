const newProject=()=>`<button class="sub addProject" onclick="projectEdit()">${icon('plus',17)}新建项目</button>`
function projectEdit(i=-1,t=-1){
 const p=projects()[i]||(t<0?{}:fromTemplate(t)),pic=i<0&&t<0?'seed':mediaName(p,i)
 pop(i>=0?'编辑项目':t<0?'新建项目':'使用「'+templates[t][0]+'」模板',`
 <label>项目名称${textBox(p.name,'例如，走遍城里的十家书店')}</label>
 <fieldset class="swatches"><legend>项目图标</legend>${covers.map((c,j)=>`<label title="${coverNames[j]}"><input type="radio" name="cover" aria-label="${coverNames[j]}" value="${c}" ${c===pic?'checked':''}>${coverHTML(c)}</label>`).join('')}</fieldset>
 <label>目标<input name="goal" maxlength="160" placeholder="想做到什么？" value="${e(p.goal)}"></label>
 <label>项目阶段<input name="steps" maxlength="2000" placeholder="用逗号分开，例如，准备，实践，回顾" value="${e((p.steps||[]).join('，'))}"></label>
 <label>阶段计划<textarea name="plan" maxlength="6000" rows="4" placeholder="准备怎么做？怎样知道自己有了收获？">${e(p.plan)}</textarea></label>`,f=>{
 const steps=[...new Set(f.steps.split(/[，,]/).map(v=>v.trim()).filter(Boolean))]
 if(!f.text.trim()||steps.some(v=>v.length>180)){announce('请输入名称，每个阶段请控制在 180 字以内');return false}
 db.projects=projects().slice()
 const item={...(p.folioId?{folioId:p.folioId}:{}),name:f.text.trim(),goal:f.goal.trim(),plan:f.plan.trim(),steps,cover:f.cover,archived:!!p.archived}
 if(i<0){project=db.projects.length;db.projects.push(item);tab=11;showOld=false;window.scrollTo(0,0)}else db.projects[i]=item
 },i<0?'创建项目':'保存修改')
}
function writingButton(fn='writePaper()'){
 return `<button class="primary write" onclick="${fn}">${icon('pen',17)}写总结</button>`
}
function templatePage(){
 return head('项目模板','',newProject())+'<p>选一个方向，按自己的节奏调整目标和阶段。</p><div class="sampleGrid">'+templateCards(templates.map((_,i)=>i))+'</div>'
}
function onboarding(){
 return `<div class="openBox"><div class="introBox">${sunMark()}<h1>想从哪件事开始？</h1><p>选一个模板，或者只写个项目名。等有了收获，再回来写第一篇总结。</p>
 <div class="line"><button class="primary" onclick="projectEdit()">${icon('plus',17)}从空白开始</button>
 ${demo?'':`<button class="sub" onclick="document.getElementById('load').click()">${icon('restoreBox',17)}导入备份</button><input hidden id="load" type="file" accept=".json" onchange="restore(this.files[0]);this.value=''">`}</div>${!demo?`<button class="ghStart" onclick="navigate(6);ghRun()">${icon('github',17)}从 GitHub 私有仓库同步 ${icon('next',15)}</button>`:''}</div><div class="introPic">${landscape}</div></div>
 <div class="sectionHead"><h2>从模板创建</h2><button class="light" onclick="navigate(12)">全部模板 ${icon('next',16)}</button></div>
 <div class="sampleGrid">${templateCards([0,1,2,3])}</div>
 <p class="minor localNote">${icon('lock',16)}${storageNote}</p>`
}
function projectRow(p,i,n){
 return `<button class="folioCard" onclick="viewProject(${i})"><span class="cardIcon">${coverHTML(mediaName(p,i))}${icon('diagonal',19)}</span>
 <span class="folioText"><b>${e(p.name)}</b><span>${e(p.goal||p.plan||'还没有填写目标')}</span>
 <small>${icon('file',15)} ${n} 篇总结 ${p.steps?.length?'<i></i>'+p.steps.length+' 个阶段':''}</small></span></button>`
}
function library(){
 const all=projects(),n=all.filter(p=>p.archived).length,rows=posted(),recent=rows.slice(0,5),draft=drafts()[0]
 if(!all.length&&!papers().length&&!isPersonal)return onboarding()
 const counts=Array(all.length).fill(0)
 for(const p of rows)if(p.pid>=0)counts[p.pid]++
 const {z,label}=periodInfo()
 const filterTab=(value,text,n)=>`<button aria-pressed="${showOld===value}" onclick="showOld=${value};render()">${text}<span>${n}</span></button>`
 return head('项目档案','',`<div class="line writeGroup">${newProject()}${writingButton()}</div>`)+
 (isPersonal?`<button class="currentPlan" onclick="navigate(2)">${icon('flag',17)}${label}　${e(z[0])}<span>查看计划</span>${icon('next',16)}</button>`:'')+
 `<div class="filters"><div>${filterTab(false,'进行中',all.length-n)}${filterTab(true,'已结项',n)}</div>
 <div class="modes">${['grid','rows'].map((m,i)=>`<button aria-label="${i?'列表':'卡片'}视图" aria-pressed="${mode===m}" onclick="mode='${m}';render()">${icon(m,18)}</button>`).join('')}</div></div>
 <div class="shelf ${mode} ${(showOld?n:all.length-n)===4?'quartet':''}">${all.map((v,i)=>v.archived===showOld?projectRow(v,i,counts[i]):'').join('')||`<p>${showOld?'结项后的项目会保留在这里。':'没有进行中的项目。可以新建项目，或重新开启已结项的项目。'}</p>`}</div>
 <div class="sectionHead"><h2>最近归档</h2><button class="light" onclick="navigate(4)">人生时间线 ${icon('next',15)}</button></div>
 ${recent.length?paperRows(recent):draft?paperRows([draft]):`<button class="empty" onclick="writePaper()">${icon('feather',24)}<span><b>写下第一篇阶段总结</b><small>回看这段时间，记下变化、成果与下一步。</small></span>${icon('next',17)}</button>`}`
}
function stepsHTML(i){
 const p=projects()[i],entries=posted().filter(v=>v.pid===i)
 return `<div class="waypoints">${(p.steps||[]).map((s,k)=>{
 const count=entries.filter(v=>v.stage===s).length
 return `<button onclick="writePaper(${i},'',projects()[${i}].steps[${k}])"><i>${two(k+1)}</i><span>${e(s)}</span>${count?'<small>'+count+' 篇总结</small>':''}${icon('pen',16)}写总结</button>`
 }).join('')}</div>`
}
function projectView(){
 const p=projects()[project],ms=posted().filter(v=>v.pid===project),ds=drafts().filter(v=>v.pid===project)
 return `<button class="link crumb" onclick="navigate(8)">${icon('prev',17)}项目档案</button>
 <div class="cross projectView"><h1>${coverHTML(mediaName(p,project),'widePhoto')}${e(p.name)}</h1>${writingButton('writePaper(project)')}</div>
 <p class="intro">${e(p.goal)}</p>
 <div class="line"><button class="link" onclick="projectEdit(project)">${icon('pen',16)}编辑项目</button><button class="light" onclick="changeStatus()">${icon('archive',16)}${p.archived?'重新开启':'标记结项'}</button></div>
 ${section('阶段计划','flag')}<p class="pre">${e(p.plan||'编辑项目，写下你想尝试的事。')}</p>${stepsHTML(project)}
 ${ds.length?section('草稿','pen')+paperRows(ds):''}
 ${section('阶段成果','archive',ms.length?'<button class="link" onclick="exportAll(project)">导出 Markdown</button>':'')}
 ${ms.length?paperRows(ms):'<p>完成一个阶段后，把尝试、发现和作品留在这里。</p>'}
 ${isPersonal&&project===1?resources():''}`
}
function projectRoadmap(){
 if(isPersonal)return roadmap()
 return head('成长路线','',newProject())+
 (projects().map((p,i)=>p.archived?'':`<section class="roadGroup"><button class="routeTitle" onclick="viewProject(${i})">${coverHTML(mediaName(p,i))}<span>${e(p.name)}<small>${e(p.goal)}</small></span>${icon('next',18)}</button>
 <p class="pre">${e(p.plan)}</p>${stepsHTML(i)}<button class="link" onclick="projectEdit(${i})">${icon('pen',15)}编辑计划</button></section>`).join('')||'<p>创建一个项目，为它写下几个阶段，就可以在这里回看各个项目的计划。</p><button class="link" onclick="navigate(12)">选择模板</button>')+
 (withDaily()?'<details class="extras"><summary>通用十年计划</summary>'+roadmap()+'</details>':'')
}
function stageList(pid){
 const list=pid>=0?projects()[pid].steps||[]:isPersonal?sets.flatMap((k,i)=>plan[k].map((v,j)=>(i===3?'':'第 '+(j+1)+' '+['周','个月','季度'][i]+' · ')+v[0])):[]
 return list.map(s=>`<option value="${e(s)}"></option>`).join('')
}
