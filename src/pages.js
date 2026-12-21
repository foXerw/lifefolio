function timelineType(i){setFilter(i===2?4:i)}
function periodBar(a,b,prev,next){
 return `<div class="period">${ib('prev','上一时段',prev)}<b>${a.replaceAll('-','.')}　–　${a.slice(0,4)===b.slice(0,4)?fmt(b):b.replaceAll('-','.')}</b>${ib('next','下一时段',next)}</div>`
}
function setRoute(i){route=i;render()}
function roadmap(){
 const span=[0,1,3,12][route],unit=['周','月','季','年'][route]
 const steps=plan[sets[route]].map((row,i)=>{
 const k=span*i+(route===2?12:0),a=span?offset(k):move(db.start,i*7),b=span?move(offset(k+span),-1):move(a,6)
 return {row,a,b,current:now()>=a&&now()<=b}
 })
 const open=Math.max(0,steps.findIndex(({a,b})=>selected>=a&&selected<=b))
 return head('成长路线','',writingButton())+
 `<div class="cross tools">${segmented(rnames,route,'setRoute')}%%MANUAL%%</div>`+
 `<div class="road">${steps.map(({row:[name,p,q,r],a,b,current},i)=>
 `<details class="stage ${current?'current':''}" ${i===open?'open':''}>
 <summary><i>${two(i+1)}</i><div><b>${e(name)}</b><small>${route===3?'':'第 '+(i+1)+' '+unit+'　'}${a.replaceAll('-','.')} – ${a.slice(0,4)===b.slice(0,4)?fmt(b):b.replaceAll('-','.')}</small></div>${current?'<em>当前</em>':''}${icon('down',16)}</summary>
 <div class="stageBody">${[p,q,r].map((s,j)=>s?`<div><strong>${(r?['午间','周末','生活']:['成长','生活'])[j]}</strong><p>${e(s)}</p></div>`:'').join('')}
 <div class="line"><button class="link" onclick="openDay('${current?now():a}')">查看安排</button>${a<=now()?`<button class="link" onclick="writePaper(-1,'',plan[sets[route]][${i}][0]+' · ${a} 至 ${b}','${b<now()?b:now()}')">写阶段总结</button>`:''}
 <button class="link" onclick="editTodo(-1,false,'${current?now():a}',1,plan[sets[route]][${i}][0])">${icon('plus',16)}加入待办</button></div>
 </div></details>`).join('')}</div>`
}
function life(){
 const [a,b]=week(selected),days=Array.from({length:7},(_,i)=>move(a,i))
 return head('生活习惯','',`<button class="sub" onclick="bedtime()">${icon('clock',17)}作息设置</button>`)+
 periodBar(a,b,"choose(move(selected,-7))","choose(move(selected,7))")+
 `<div class="matrix"><div><span>每周记录</span>${days.map(d=>`<button class="daycell ${d===now()?'current':''}" onclick="openDay('${d}')">${names[day(d).getDay()]}<b>${+d.slice(8)}</b></button>`).join('')}</div>
 ${Object.entries(habitInfo).map(([k,v],i)=>`<div><span>${dot([0,1,3,2][i])}${v[3]}</span>${days.map(d=>`<button class="habit a${[0,1,3,2][i]}" aria-label="${md(d)}${v[3]}" aria-pressed="${!!db.days[d]?.[k]}" onclick="mark('${k}','${d}')" ${d>now()?'disabled':''}><i>${db.days[d]?.[k]?icon('check',15):d>now()?'·':''}</i></button>`).join('')}</div>`).join('')}</div>
 <div class="minor">点击方格记录习惯，空白表示未记录。</div>
 ${section('睡眠与精力','evening',`<button class="link" onclick="openReview(0,selected)">本周回顾</button>`)}
 ${days.filter(d=>d<=now()).map(d=>`<button class="logline" onclick="stateForm('${d}')"><b>${md(d)}　${dayName(d)}</b><span>${e([db.days[d]?.hour?db.days[d].hour+' 小时':'',db.days[d]?.energy].filter(Boolean).join(' · ')||'记录')}</span>${icon('pen',17)}</button>`).join('')||'<p>到了这周再记录睡眠。</p>'}`
}
function setFilter(i){if(i!==4)scope=-2;filter=i;limit=24;render()}
function eventList(){
 const list=isPersonal?[{date:db.start,kind:1,label:'计划起点',name:'开启人生计划',body:'先照顾自己，给兴趣和身边的人留出时间。',key:'flag',fn:'navigate(2)'}]:[]
 events().forEach((m,i)=>list.push({date:m.date,kind:1,label:domains[m.area],name:m.text,body:m.body,key:'star',fn:'editMoment('+i+')',area:m.area}))
 const history=entries('1900-01-01','2199-12-31')
 for(const p of posted())list.push({date:p.date,kind:4,name:p.name,body:p.body,extra:p.next,label:[projectName(p.pid),p.stage].filter(Boolean).join(' · '),key:'file',pid:p.pid,fn:"readPaper('"+p.id+"')"})
 for(const d of history){
 const x=db.days[d]||{},done=todoList(d).filter(t=>t.done)
 const name=x.note?'随手记':x.done?todayTask(d)[1]:done[0]?.text||'生活记录'
 const body=x.note?details(d):[...done.slice(x.done?0:1).map(t=>t.text),...Object.entries(habitInfo).filter(([k])=>x[k]).map(([,v])=>v[3]),x.hour?x.hour+' 小时':'',x.energy].filter(Boolean).join(' · ')
 list.push({date:d,kind:2,name,body,key:'pen',label:x.done?'已完成重点':'日常',fn:`openDay('${d}')`})
 }
 for(const [k,body] of Object.entries(db.reviews))if(body){
 const d=k.slice(2),p=+k[0]
 list.push({date:d,kind:3,name:pnames[p],label:'回顾',key:'journal',body,fn:`openReview(${p},'${d}')`})
 }
 return list.sort((a,b)=>b.date.localeCompare(a.date)||b.kind-a.kind)
}
function timeline(){
 const list=eventList(),years=[...new Set(list.map(m=>m.date.slice(0,4)))],shown=list.filter(m=>(!filter||m.kind===filter)&&m.date.startsWith(year)&&(scope===-2||scope===m.pid))
 let last=''
 const html=shown.slice(0,limit).map(m=>{
 const y=m.date.slice(0,4),date=m.date.length===4?'':md(m.date)
 const h=last===y?'':`<h3>${y} 年</h3>`;last=y
 return `${h}<button class="moment t${m.kind}" onclick="${m.fn}"><span class="track">${icon(m.key,18)}</span>
 <span class="story"><small>${date?date+'  ·  ':''}${m.date>now()?'计划中 · ':''}${e(m.label)}</small><b>${e(m.name)}</b>${m.body?`<span>${e(m.body.slice(0,180))}</span>`:''}</span>${m.pid>=0?coverHTML(mediaName(projects()[m.pid],m.pid),"storyPic"):""}${icon('next',17)}</button>`
 }).join('')
 return head('人生时间线','',writingButton())+
 `<div class="cross tools">${withDaily()?segmented(['全部','里程碑','日常','回顾','总结'],filter,'setFilter'):segmented(['全部','里程碑','总结'],filter===4?2:filter,'timelineType')}
 <div class="line"><select aria-label="筛选项目总结" onchange="scope=+this.value;limit=24;filter=scope===-2?0:4;render()">${projectOptions(scope,true)}</select>
 <select aria-label="选择年份" onchange="year=this.value;limit=24;render()"><option value="">全部年份</option>${years.map(y=>`<option ${y===year?'selected':''} value="${y}">${y} 年</option>`).join('')}</select></div></div>
 <button class="link" onclick="editMoment()">${icon('plus',16)}记录人生事件</button><div class="timeline">${html||'<p>这一段还没有记录。</p>'}</div>
 ${shown.length>limit?'<button class="sub" onclick="limit+=24;render()">更早的记录</button>':''}`
}
function domain(){
 const tasks=(db.todos||[]).map((v,i)=>({...v,i})).filter(v=>v.area===area).sort((a,b)=>a.date.localeCompare(b.date))
 const ms=eventList().filter(v=>v.area===area)
 const days=Array.from({length:14},(_,i)=>move(now(),i)).filter(d=>keyArea(d)===area)
 const log=(v,d,fn)=>`<button class="logline" onclick="${fn}"><b>${e(v)}</b><span>${d}</span>${icon('next',16)}</button>`
 return head(domains[area],'',newButton())+`<p class="intro">${['让作息稳定下来，给身体留出恢复的时间。','亲手复现问题，留下实验、记录和自己的结论。','练习把学到的东西讲明白，再试着用英语说一次。','给想学的乐器、想见的人和新的体验留出时间。'][area]}</p>
 ${section('待办','today',ib('plus','添加待办','editTodo()'))}
 ${tasks.map(v=>log((v.done?'✓  ':'')+v.text,v.date,'editTodo('+v.i+')')).join('')||'<p>还没有自定待办。</p>'}
 ${days.length?section('未来两周的重点','calendar')+days.map(d=>log(todayTask(d)[1],md(d),`openDay('${d}')`)).join(''):''}
 ${section('里程碑','flag',ib('plus','记录事件','editMoment()'))}${ms.map(m=>log(m.name,m.date,m.fn)).join('')||'<p>第一次完成一件事时，记下它的日期和过程。</p>'}
 ${area===1?resources():''}`
}
function setPeriod(i){period=i;render()}
function stepPeriod(n){
 if(period===0)return choose(move(selected,7*n))
 const [a,b]=range(period)
 if(period===1)return choose(n>0?move(b,1):move(a,-1).slice(0,8)+'01')
 if(period===2)return choose((Number(a.slice(0,4))+n)+'-01-01')
 choose(offset(12*(Math.floor(month(selected)/12)+n)))
}
function review(){
 const [a,b]=range(period),key=period+'@'+a,days=entries(a,b),rs=nested(a,b),measured=days.filter(d=>db.days[d]?.hour!==undefined)
 const avg=measured.length?(measured.reduce((sum,d)=>sum+Number(db.days[d].hour),0)/measured.length).toFixed(1):''
 const ms=eventList().filter(m=>m.kind===1&&m.date>=a&&m.date<=b),docs=posted().filter(v=>v.date>=a&&v.date<=b)
 return head('回顾',datePicker())+segmented(pnames,period,'setPeriod')+
 periodBar(a,b,'stepPeriod(-1)','stepPeriod(1)')+
 `<div class="stats">${days.length?['记录 '+days.length+' 天','完成 '+days.filter(d=>db.days[d]?.done).length+' 件重点',avg?'平均睡眠 '+avg+' 小时':''].filter(Boolean).join('　·　'):'这段时间还没有日常记录。'}</div>
 ${days.length?`<div class="summary">${Object.entries(habitInfo).map(([k,v],i)=>`<span>${dot([0,1,3,2][i])}${v[3]}　${days.filter(d=>db.days[d]?.[k]).length} 天</span>`).join('')}</div>`:''}
 ${docs.length?section('阶段成果','archive')+paperRows(docs):''}
 ${section(pnames[period],'journal','<span class="minor">自动保存</span>')}
 <textarea rows="5" aria-label="回顾内容" maxlength="5000" placeholder="最想记住哪一刻？学会了什么？接下来想保留和放下什么？" oninput="if(this.value)db.reviews['${key}']=this.value;else delete db.reviews['${key}'];save()">${e(db.reviews[key])}</textarea>
 <div class="line"><button class="sub" onclick="report()">${icon('backup',17)}导出私人回顾</button><button class="link" onclick="report(true)">只导出数字</button></div>
 ${ms.length?section('里程碑','flag')+ms.map(m=>`<button class="logline" onclick="${m.fn}"><b>${e(m.name)}</b><span>${m.date}</span>${icon('next',17)}</button>`).join(''):''}
 ${rs.length?section('往期回顾','history')+rs.map(k=>`<details class="log"><summary>${k.slice(2)} 起 · ${pnames[k[0]]}${icon('down',17)}</summary><p>${e(db.reviews[k])}</p></details>`).join(''):''}
 ${days.length?section('日常记录','note')+days.reverse().map(d=>`<details class="log"><summary>${md(d)}　${dayName(d)}${icon('down',17)}</summary><p>${e(details(d)||'已收尾')}</p><button class="link" onclick="openDay('${d}')">查看这一天</button></details>`).join(''):''}`
}
function resources(){
 return `${section('关于 LifeFolio','book')}<div class="resources">%%RESOURCES%%
 <a href="https://github.com/foXerw/lifefolio" target="_blank" rel="noreferrer">${icon('code',18)}开源项目</a></div>`
}
function settings(){
 return head('设置')+
 `<section id="gitArea" aria-label="跨设备同步">${ghPanel()}</section>
 ${demo?'':`<button class="link" onclick="openSurface('portfolio');pagePick()">${icon('globe',16)} 用 GitHub Pages 发布作品集</button>`}
 ${section('记录与备份','lock')}
 <p>${demo?'示例空间只用于试用。离开或刷新页面后，示例更改会清空。':hosted?'记录与当前账号同步。换设备前请等待已同步，避免在两处同时修改。':'本地记录可能因清理浏览器而丢失。即使已开启同步，也建议定期保存一份独立备份。'}</p>
 <div class="line"><button class="primary" onclick="backup()">${icon('backup',17)}完整备份</button>
 ${demo?'':`<button class="sub" onclick="document.getElementById('load').click()">导入备份</button>`}
 <input hidden id="load" type="file" accept=".json" onchange="restore(this.files[0]);this.value=''">
 <button class="link" onclick="exportAll()">导出全部总结</button><button class="link" onclick="retrySync()">${hosted?'重新同步':'重新读取'}</button></div>
 <p class="hint">备份包含所有项目、草稿和记录，未加密，请妥善保管。</p>
 ${section('偏好设置','moon')}
 <div class="line"><button class="sub" onclick="switchTheme()">${document.documentElement.dataset.theme==='dark'?'切换到浅色':'切换到深色'}</button>${hosted?'<a class="link" href="/classic.html">使用旧版</a>':''}
 ${!isPersonal?`<button class="sub" onclick="db.daily=!withDaily();save();render()">${withDaily()?'收起日常工具':'启用日常工具'}</button>`:''}</div>
 ${withDaily()?`${section('日常工具','flag')}<p>调整作息或重新安排默认任务。原有记录保留在原日期。</p>
 <div class="line"><button class="sub" onclick="bedtime()">调整作息</button><input type="date" min="1901-01-01" max="2198-12-31" aria-label="计划起点" id="start" value="${db.start}"><button class="sub" onclick="resetStart()">更新起点</button></div>`:''}
 ${resources()}<div class="line">${!isPersonal?'<button class="link" onclick="goPortal()">产品首页</button><button class="link" onclick="offlineFile()">下载离线版</button>':''}<button class="link" onclick="credits()">素材许可</button></div>`
}
function retrySync(){
 if(blocked)return announce('请先导出备份，再刷新页面')
 if(dirty||busy)flush()
 else location.reload()
}
function searchAll(){
 if(!ready||showPortal)return
 drawer(false)
 const list=[...(withDaily()?[8,4,2,9,12,6,0,1,3,5]:[8,4,2,9,12,6]).map(i=>({name:title[i],fn:'navigate('+i+')'})),...projects().map((v,i)=>({name:v.name,body:v.plan+' '+v.goal,fn:'viewProject('+i+')'})),...drafts().map(v=>({name:v.name||'未命名草稿',body:v.body,fn:"readPaper('"+v.id+"')"})),
 ...(db.todos||[]).map((t,i)=>({name:t.text,body:t.body,date:t.date,fn:'editTodo('+i+')'})),
 ...(withDaily()?Array.from({length:14},(_,i)=>move(now(),i)).map(d=>({name:todayTask(d)[1],date:d,fn:`openDay('${d}')`})):[]),
 ...Object.entries(db.days).filter(([d,x])=>x.custom).map(([d,x])=>({name:x.custom,date:d,fn:`openDay('${d}')`})),
 ...eventList()]
 pop('搜索',`<input type="search" id="query" aria-label="搜索内容" placeholder="搜索项目、总结、日记或事件" autofocus><div id="matches"></div>`)
 const update=()=>{
 const s=$('#query').value.trim().toLowerCase()
 $('#matches').innerHTML=list.filter(m=>[m.name,m.body,m.date,m.label,m.extra].join(' ').toLowerCase().includes(s)).slice(0,50).map(m=>`<button type="button" class="logline" onclick="dismiss();${m.fn}"><b>${e(m.name)}</b><span>${e(m.date)}</span></button>`).join('')||'<p>没有找到相关内容。</p>'
 }
 $('#query').oninput=update;update()
}
