const title=['今天','即将到来','成长路线','生活习惯','人生时间线','回顾','设置','我的领域']
const navKeys=['star','calendar','mountain','heart','history','journal','settings','folder']
const rnames=['前 13 周','第一年','第二年','十年'],sets=['weeks','months','quarters','years'],pnames=['周回顾','月回顾','年回顾','计划年']
const domains=['健康与作息','动手实践','英语与表达','兴趣与关系']
const habitInfo={walk:['户外走一走','午饭后，按舒服的速度散步。',0,'户外活动'],eyes:['工作间隙，抬头远眺','离开屏幕，看远处，放松双眼。',0,'远眺休息'],contacts:['和朋友聊几句','发句问候，或和身边的人聊一聊。',3,'与人交流'],sleep:['放下手机，准备休息','睡前半小时把手机放远，给自己留出放松的时间。',0,'睡前准备']}
let area=0,filter=0,year='',limit=24,ready=false
const md=d=>(+d.slice(5,7))+'月'+(+d.slice(8))+'日',full=d=>d.slice(0,4)+'年'+md(d),timeOK=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
const todoList=d=>(db.todos||[]).filter(t=>t.date===d)
function events(){return db.events||[]}
function validateNew(x){
 const fail=()=>{throw Error('数据错误')}
 for(const k of ['todos','closed','events'])if(x[k]!==undefined&&!Array.isArray(x[k]))fail()
 for(const t of x.todos||[])if(!valid(t.date)||typeof t.done!=='boolean'||typeof t.night!=='boolean'||t.time&&!timeOK(t.time))fail()
 for(const m of x.events||[])if(!valid(m.date)&&!(typeof m.date==='string'&&/^(19|20|21)\d\d$/.test(m.date)))fail()
 for(const t of [...x.events||[],...x.todos||[]])if(typeof t.text!=='string'||!Number.isInteger(t.area)||!domains[t.area]||t.body&&typeof t.body!=='string')fail()
 if((x.closed||[]).some(v=>!valid(v))||x.bed&&!timeOK(x.bed)||x.wake&&!timeOK(x.wake))fail()
}
const hour=()=>new Date().getHours(),late=()=>hour()>=23||hour()<4
function windDown(d){
 const b=timing(d),m=(+b.slice(0,2)*60+ +b.slice(3)+1440-30)%1440
 return two(Math.floor(m/60))+':'+two(m%60)
}
function keyArea(d){
 const s=task(d)[0]
 return ['动手','思考','工作','技术'].includes(s)?1:['表达','英语'].includes(s)?2:['回顾','关系','兴趣'].includes(s)?3:0
}
function msg(s){
 const label=s.replace('私人空间 · ','').replace('保存在此浏览器','本地保存')
 $('#sync').innerHTML=icon(hosted?'cloud':'local',17)+e(label)
}
function switchTheme(){
 const root=document.documentElement
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
 try{localStorage.setItem('foxtrail.theme',root.dataset.theme)}catch{}
 render()
}
function drawer(on){
 document.body.classList.toggle('drawer',on)
 $('#rail').inert=!on&&matchMedia('(max-width:760px)').matches
 $('#content').inert=on
 if(on)$('#hide').focus()
}
window.addEventListener('resize',()=>{if(!matchMedia('(max-width:760px)').matches)drawer(false);else if(!document.body.classList.contains('drawer'))$('#rail').inert=true})
function navigate(n){
 if(!ready)return
 drawer(false);tab=n;selected=now()
 if(n===2)route=Math.max(0,where(selected)[0])
 if(n===8)showOld=false
 if(n===4){filter=0;scope=-2;year='';limit=24}
 if(n===5)period=0
 render();window.scrollTo(0,0)
}
function choose(d){if(valid(d)){selected=d;render()}}
function openDay(d){tab=0;choose(d);drawer(false);window.scrollTo(0,0)}
function editDay(d,k,v){
 let x=db.days[d]||={}
 if(v)x[k]=v;else delete x[k]
 if(!Object.keys(x).length)delete db.days[d]
 save()
}
function record(k,v){editDay(selected,k,v)}
function mark(k,d=selected){
 if(d>now())return
 const checked=!db.days[d]?.[k]
 editDay(d,k,checked)
 render()
}
function toggleTodo(i){
 let t=db.todos[i];if(t.date>now())return
 t.done=!t.done;save();render()
}
function setClosed(){
 const was=db.closed?.includes(selected)
 db.closed=was?db.closed.filter(d=>d!==selected):[...db.closed||[],selected]
 save();render();announce(was?'已重新打开这一天':'已收尾，未完成的事保留在原日期')
}
function openReview(p,d){
 selected=d;period=p;tab=5;render();window.scrollTo(0,0)
}
function areaPage(i){area=i;navigate(7)}
function segmented(arr,val,fn){
 return `<div class="segments">${arr.map((x,i)=>`<button aria-pressed="${i===val}" onclick="${fn}(${i})">${x}</button>`).join('')}</div>`
}
function dot(i){return '<i aria-hidden="true" class="dot a'+i+'"></i>'}
function tag(i){return `<span class="tag">${dot(i)}${domains[i]}</span>`}
function datePicker(d=selected,showYear=true){
 return `<label class="pick">${showYear||d.slice(0,4)!==now().slice(0,4)?full(d):md(d)}<span>星期${names[day(d).getDay()]}</span>${icon('down',15)}<input type="date" aria-label="切换日期" min="1901-01-01" max="2198-12-31" value="${d}" onchange="choose(this.value)" onclick="if(this.showPicker){try{this.showPicker();event.preventDefault()}catch{}}"></label>`
}
function pop(title,content,submit,label='保存',more=''){
 const dlg=$('#edit')
 dlg.innerHTML=`<form id="modal"><div class="cross"><h2 id="dialogtitle">${title}</h2>${ib('close','关闭',"document.querySelector('dialog').close()")}</div>${content}${submit?`<div class="actions">${more}<span></span><button type="button" class="sub" onclick="dismiss()">取消</button><button type="submit" class="primary">${label}</button></div>`:''}</form>`
 $('#modal').onsubmit=ev=>{ev.preventDefault();if(submit&&submit(Object.fromEntries(new FormData(ev.currentTarget)))!==false){dismiss();save();render()}}
 dlg.showModal()
}
function dismiss(){$('#edit').close()}
function textBox(t,placeholder){return `<input name="text" placeholder="${placeholder}" value="${e(t)}" maxlength="180" pattern=".*\\S.*" required autofocus>`}
function dateField(d){return `<label>日期<input type="date" name="date" value="${d}" min="1901-01-01" max="2198-12-31" required></label>`}
function options(idx){return `<label>所属领域<select name="area">${domains.map((v,i)=>`<option ${i===idx?'selected':''} value="${i}">${v}</option>`).join('')}</select></label>`}
function removeEntry(type,i){
 if(!confirm('删除这条记录吗？'))return
 if(type==='events')db.events=events()
 db[type].splice(i,1);dismiss();save();render()
}
const del=(type,i)=>i<0?'':`<button type="button" class="delete" onclick="removeEntry('${type}',${i})">删除</button>`
function editTodo(i=-1,night=false,d=selected,a=tab===7?area:0,text=''){
 const v=i<0?{date:d,night,area:a,text}:db.todos[i]
 pop(i<0?'新建待办':'编辑待办',`<label>待办事项${textBox(v.text,'准备做什么？')}</label><label>备注<textarea name="body" rows="2" placeholder="可选" maxlength="1000">${e(v.body)}</textarea></label>
 <div class="duo">${dateField(v.date)}${options(v.area)}</div>
 <div class="duo"><label>分组<select name="night"><option value="0">白天</option><option value="1" ${v.night?'selected':''}>晚上</option></select></label><label>时间（可选）<input type="time" name="time" value="${v.time||''}"></label></div>`,f=>{
 const item={...f,area:+f.area,text:f.text.trim(),night:f.night==='1',done:f.date<=now()&&!!v.done}
 if(i<0)(db.todos||=[]).push(item);else db.todos[i]=item
 if(tab===0||tab===1||tab===2||tab===4){selected=f.date;tab=0}
 announce(i<0?'已添加待办':'已更新待办')
 },i<0?'添加':'保存',del('todos',i))
}
function editMoment(i=-1,d=now(),a=tab===7?area:0){
 const v=i<0?{date:d,area:a}:events()[i],yr=v.date.length===4
 pop(i<0?'记录人生事件':'编辑人生事件',`<label>值得记住的事${textBox(v.text,'例如，第一次焊好自己的电路板')}</label>
 <label>这段经历<textarea name="body" rows="4" maxlength="4000" placeholder="当时发生了什么？">${e(v.body)}</textarea></label>
 <div class="duo">${yr?`<label>年份<input type="number" min="1900" max="2199" name="date" value="${v.date}" required></label>`:dateField(v.date)}${options(v.area)}</div>`,f=>{
 db.events=events()
 const obj={...f,text:f.text.trim(),area:+f.area}
 if(i<0)db.events.push(obj);else db.events[i]=obj
 if(tab!==7)tab=4
 year='';filter=0;limit=24
 announce('已存入时间线')
 },'保存',del('events',i))
}
function adjust(){
 const s=task(selected)
 pop('当天重点',`<p>${e(s[2])}</p><label>今天想完成什么？${textBox(todayTask(selected)[1],'自定重点')}</label>
 <button class="link" type="button" onclick="this.form.elements.text.value=task(selected)[1]">恢复原安排</button>`,f=>{
 let v=f.text.trim();if(v!==todayTask(selected)[1]){
 if(db.days[selected]?.done&&!confirm('调整重点会取消完成标记，继续吗？'))return false
 record('done',false);record('custom',v===s[1]?'':v)}
 })
}
function bedtime(){
 pop('作息安排',`<p>默认关灯目标每四天提前 15 分钟，从 01:15 逐步调整到 00:30。自定时间将每天生效。</p><div class="duo"><label>关灯<input type="time" name="bed" value="${timing(selected)}" required></label><label>起床<input name="wake" type="time" value="${db.wake||'08:30'}" required></label></div><button type="button" class="link" onclick="delete db.bed;delete db.wake;dismiss();save();render()">恢复渐进作息</button>`,f=>{db.bed=f.bed;db.wake=f.wake})
}
function stateForm(d=selected){
 const x=db.days[d]||{}
 pop('睡眠与精力',`<p>${full(d)} · ${dayName(d)}</p><label>昨晚睡了多久（小时）<input name="hour" type="number" min="0" max="24" step="any" inputmode="decimal" value="${e(x.hour)}" placeholder="例如 7.5"></label><label>白天的精力<input name="energy" maxlength="40" value="${e(x.energy)}" placeholder="今天感觉怎么样？"></label>`,f=>{editDay(d,'hour',f.hour);editDay(d,'energy',f.energy.trim())})
}
