Object.assign(lineArt,{
 library:'<path d="M3 5a1 1 0 0 1 1-1h3v16H4a1 1 0 0 1-1-1ZM10 4h3v16h-3Zm6 2 3-.7L22 19l-3 .8Z" fill="currentColor" stroke-width="1.2"/>',
 pulse:'<path d="M3 12C-1 4 7 1 12 7c5-6 13-3 9 5-1 3-7 8-9 9-2-1-8-6-9-9Z"/><path d="M3 12h5l2-3 3 6 2-3h6"/>',
 chip:'<rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3"/>',
 language:'<path d="M2 5h12M8 2v3M5 8q2 6 7 8M12 5q-2 9-10 13M12 21l5-13 5 13M14 17h6"/>',
 music:'<path d="M9 17V5l12-3v12M9 9l12-3"/><ellipse cx="5.8" cy="17.9" rx="3.2" ry="2.6"/><ellipse cx="17.8" cy="14.9" rx="3.2" ry="2.6"/>',
 archive:'<path d="M3 4h18v5H3zm1.5 5v9.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9M10 13h4"/>',
 file:'<path d="M6 2.5h8l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4a1.5 1.5 0 0 1 1-1.5ZM13 3v6h6M9 13h6m-6 4h4"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5Z" fill="currentColor"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5" stroke-width="2.2"/>'
})
title.push('项目档案','草稿箱','阶段总结','项目')
navKeys.push('layers','pen','file','folder')
const seeds=%%SEEDS%%
const projects=()=>db.projects||seeds
const papers=()=>db.papers||[]
const posted=()=>papers().filter(p=>!p.draft).sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)
const drafts=()=>papers().filter(p=>p.draft).sort((a,b)=>b.updated-a.updated)
const projectName=i=>i<0?(isPersonal?'整体计划':'独立随笔'):projects()[i]?.name||'未分类'
let project=0,article='',scope=-2,showOld=false,lastPage=8
function validateFolio(x){
 if(x.profile!==undefined&&(!x.profile||typeof x.profile.title!=='string'||typeof x.profile.bio!=='string'||x.profile.title.length>48||x.profile.bio.length>400))throw Error('展示资料格式错误')
 const fail=()=>{throw Error('无效档案')}
 if(x.projects!==undefined&&(!Array.isArray(x.projects)||x.projects.some(p=>typeof p.name!=='string'||typeof p.goal!=='string'||typeof p.plan!=='string'||typeof p.archived!=='boolean')))fail()
 for(const p of x.projects||[]){
  if(p.steps!==undefined&&(!Array.isArray(p.steps)||p.steps.some(t=>typeof t!=='string')))fail()
  if(p.cover!==undefined&&!covers.includes(p.cover))fail()
 }
 if(x.papers!==undefined&&!Array.isArray(x.papers))fail()
 const ids=new Set()
 for(const p of x.papers||[]){
  if(typeof p.id!=='string'||!/^[-a-z0-9]{6,64}$/i.test(p.id)||ids.has(p.id)||!valid(p.date)||typeof p.draft!=='boolean'||!Number.isInteger(p.pid)||p.pid< -1||p.pid>=(x.projects||seeds).length)fail()
  for(const k of ['name','stage','body','next','link'])if(typeof p[k]!=='string')fail()
  if(p.removed!==undefined||p.body.length>60000||p.link&&!p.draft&&!safeURL(p.link))fail()
  ids.add(p.id)
 }
}
function safeURL(s){try{return ['https:','http:'].includes(new URL(s).protocol)}catch{return false}}
function periodInfo(d=now()){
 const [r,i,z]=where(d),index=Math.max(0,i)
 const n=[0,1,3,12][r]||0,k=(r===2?12:0)+n*index
 const a=r===-1?db.start:n?offset(k):move(db.start,index*7),b=n?move(offset(k+n),-1):move(a,6)
 return {a,b,r,i,z,label:r<0?'准备阶段':'第 '+(i+1)+' '+['周','个月','季度','年'][r]}
}
function projectOptions(s,all=false){
 return `${all?'<option value="-2">全部项目</option>':''}<option value="-1" ${s===-1?'selected':''}>${projectName(-1)}</option>${projects().map((p,i)=>`<option value="${i}" ${i===s?'selected':''}>${e(p.name)}${p.archived?'（已结项）':''}</option>`).join('')}`
}
function changeStatus(){
 db.projects=projects().slice();const v=db.projects[project]
 db.projects[project]={...v,archived:!v.archived}
 save();render()
}
function viewProject(i){project=i;navigate(11)}
function paperRows(rows){return rows.map(p=>`<button class="logline paperRow" onclick="readPaper('${p.id}')">${p.pid>=0?coverHTML(mediaName(projects()[p.pid],p.pid),'tiny'):icon(p.draft?'pen':'file',19)}<div><b>${e(p.name||'未命名草稿')}</b><small>${e([projectName(p.pid),p.stage].filter(Boolean).join(' · '))}</small></div><span>${p.draft?'继续写':p.date.replaceAll('-','.')}</span>${icon('next',17)}</button>`).join('')}
function draftPage(){
 const ds=drafts()
 return head('草稿箱','',writingButton())+(ds.length?paperRows(ds):'<p>还没有草稿。开始写总结后，未归档的内容会自动保留在这里。</p>')
}
function readPaper(id){
 const p=papers().find(v=>v.id===id)
 if(p.draft)return writePaper(p.pid,id)
 article=id;if(tab!==10)lastPage=tab;tab=10;render();window.scrollTo(0,0)
}
function putPaper(p){
 db.papers||=[]
 const i=db.papers.findIndex(v=>v.id===p.id)
 if(i<0)db.papers.push(p);else db.papers[i]=p
 save()
}
function writePaper(pid=-1,id='',stage='',date=now()){
 const orig=papers().find(p=>p.id===id)
 const {label,z,a}=periodInfo(date)
 const prev=periodInfo(move(a,-1))
 const v=orig||{id:Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),date,stage:stage||(pid>=0?projects()[pid].steps?.[0]||'':isPersonal?label+' · '+z[0]:''),pid,draft:true}
 const stored=()=>papers().some(p=>p.id===v.id)
 const payload=(f,draft)=>({id:v.id,pid:+f.pid,date:valid(f.date)?f.date:v.date,name:f.text.trim(),stage:f.stage.trim(),body:f.body,next:f.next.trim(),link:f.link.trim(),draft,updated:Date.now()})
 const saveDraft=()=>{const f=Object.fromEntries(new FormData($('#modal')));if(f.text.trim()||f.body.trim()||f.link||f.next||stored())putPaper(payload(f,true))}
 pop(v.draft?'写阶段总结':'编辑总结',`
 <label>标题${textBox(v.name,'给这一阶段起个标题')}</label>
 <div class="duo"><label>归属项目<select name="pid">${projectOptions(v.pid)}</select></label>${dateField(v.date)}</div>
 <label>阶段<input list="stages" name="stage" value="${e(v.stage)}" placeholder="第 1 周、一个月或一个里程碑" maxlength="180"></label>
 <datalist id="stages">${stageList(v.pid)}</datalist>
 ${isPersonal&&v.pid<0&&!orig&&prev.r>=0&&!stage?`<button class="link" id="previousStage" type="button">回顾上一阶段 · ${e(prev.label)} </button>`:''}
 <label>总结正文<textarea name="body" required rows="7" maxlength="60000" placeholder="这段时间做了什么？有什么变化或意外？留下了什么作品、体验或结论？">${e(v.body)}</textarea></label>
 <div class="duo"><label>成果链接（可选）<input name="link" type="url" maxlength="2000" placeholder="https://" value="${e(v.link)}"></label><label>下一步（可选）<input name="next" maxlength="500" value="${e(v.next)}" placeholder="还想继续做什么？"></label></div>
 <div class="minor">${demo?'示例空间的修改仅在本次体验中有效。':v.draft?'输入后自动保存草稿。归档后会出现在人生时间线。':'保留原文，直到保存修改。'}</div>`,f=>{
 if(!f.text.trim()||!f.body.trim()||!valid(f.date)||f.date>now()||f.link&&!safeURL(f.link)){$('#writingError').textContent='请填写标题和正文，使用非未来日期及有效的网页链接。';return false}
 putPaper(payload(f,false));if(tab!==10)lastPage=tab;article=v.id;tab=10;window.scrollTo(0,0);announce('已归档到人生时间线')
 },v.draft?'归档总结':'保存修改',orig?'<button type="button" id="discard" class="delete">删除</button>':'')
 $('#edit').classList.add('writer')
 const form=$('#modal').elements
 form.date.max=now()
 form.pid.addEventListener('input',()=>{
  const i=+form.pid.value
  $('#stages').innerHTML=stageList(i)
  form.stage.value=i>=0?projects()[i].steps?.[0]||'':''
 })
 $('#modal .actions').insertAdjacentHTML('beforebegin','<span role="alert" id="writingError"></span>')
 if($('#previousStage'))$('#previousStage').onclick=()=>{
 const f=$('#modal').elements;f.date.value=prev.b;f.stage.value=prev.label+' · '+prev.z[0]
 if(v.draft)saveDraft()
 }
 if(v.draft){
 $('#modal').addEventListener('input',saveDraft)
 $('#modal .actions .sub').textContent='留在草稿箱'
 }
 if(orig)$('#discard').onclick=()=>{
 if(!confirm('删除这篇'+(v.draft?'草稿':'总结')+'吗？'))return
 db.papers=papers().filter(p=>p.id!==v.id);save();if(tab===10)tab=8;dismiss();render()
 }
 $('#edit').onclose=()=>{$('#edit').classList.remove('writer');$('#edit').onclose=null;render()}
}
function markdown(p){
 return '# '+p.name+'\n\n'+[projectName(p.pid),p.stage,p.date].filter(Boolean).join(' · ')+'\n\n'+p.body+(p.link?'\n\n成果链接　'+p.link:'')+(p.next?'\n\n## 下一步\n\n'+p.next:'')+'\n'
}
function exportAll(pid=-2){
 const rows=posted().filter(p=>pid===-2||p.pid===pid)
 if(!rows.length)return announce('还没有归档总结')
 download('lifefolio-'+now()+'.md',rows.map(markdown).join('\n---\n\n'),'text/markdown')
}
function reader(){
 const p=papers().find(p=>p.id===article)
 return `<button class="link crumb" onclick="tab=lastPage;render();window.scrollTo(0,0)">${icon('book',16)}${title[lastPage]}</button>
 <article>${p.pid>=0?coverHTML(mediaName(projects()[p.pid],p.pid),'widePhoto'):''}<h1>${e(p.name)}</h1><p class="meta">${e([projectName(p.pid),p.stage,full(p.date)].filter(Boolean).join('　·　'))}</p>
 <div class="pre prose">${e(p.body)}</div>
 ${safeURL(p.link)?`<a class="link" href="${e(p.link)}" rel="noopener noreferrer" target="_blank">${icon('pin',17)}查看成果</a>`:''}
 ${p.next?'<h2>下一步</h2><p>'+e(p.next)+'</p>':''}</article>
 <div class="line"><button class="primary" onclick="navigate(4)">人生时间线</button>
 <button class="sub" onclick="writePaper(-1,article)">编辑</button>
 <button class="link" onclick="download('lifefolio-'+article+'.md',markdown(papers().find(p=>p.id===article)),'text/markdown')">导出 Markdown</button></div>`
}
