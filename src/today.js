function head(text,meta='',action='',i=tab){
 return `<header class="pageHead n${i}"><div class="lead"><h1>${icon(navKeys[i],35)}${text}</h1>${meta}</div>${action}</header>`
}
function newButton(fn='editTodo()',t='新建待办'){return `<button class="primary new" aria-label="${t}" onclick="${fn}">${icon('plus',18)}<span>${t}</span></button>`}
function section(title,key,buttons=''){
 return `<div class="sectionHead"><h2 class="i${key}">${icon(key,21)}${title}</h2>${buttons}</div>`
}
function taskRow(id,text,meta,idx,checked,fn,onClick,body='',d=selected){
 const future=d>now()
 return `<div class="task ${checked?'done':''}">
 <button class="box" role="checkbox" aria-label="${e(text)}" aria-checked="${!!checked}" ${future?'disabled title="到了这一天再勾选"':''} onclick="${fn}"><span>${checked?icon('check',15):''}</span></button>
 <button class="text" onclick="${onClick||fn}" ${!onClick&&future?'disabled':''}><span>${e(text)}${body?icon('note',15):''}</span></button>
 ${meta?`<span class="when">${icon('clock',15)}${e(meta)}</span>`:''}
 ${tag(idx)}</div>`
}
function rows(d,night=false,includeHabits=true){
 const x=db.days[d]||{},[k,t,desc,min]=todayTask(d)
 let out=''
 const mainNight=task(d)[0]==='休息'
 if(night===mainNight)out+=taskRow('done',t,+min?min+' 分钟':'',keyArea(d),x.done,`mark('done','${d}')`,d===selected?'adjust()':`openDay('${d}')`,desc,d)
 for(const v of todoList(d).filter(v=>v.night===night)){
  const n=db.todos.indexOf(v)
  out+=taskRow(n,v.text,v.time,v.area,v.done,`toggleTodo(${n})`,`editTodo(${n})`,v.body,d)
 }
 if(includeHabits)for(const j of night?['contacts','sleep']:['walk','eyes']){
  const [label,info,idx]=habitInfo[j]
  let name=j==='walk'?'午饭后出去走一走':label
  if(!x.custom&&(j==='walk'&&k==='活动'||j==='eyes'&&k==='眼睛'||j==='contacts'&&k==='关系'||j==='sleep'&&k==='休息'))name={walk:'记录今天的户外活动',eyes:'记录今天的远眺休息',contacts:'和另一个人聊聊近况',sleep:'给睡眠留足时间'}[j]
  out+=taskRow(j,name,j==='walk'?'10 分钟':j==='sleep'?windDown(d):'',idx,x[j],`mark('${j}','${d}')`,'','',d)
 }
 return out
}
function schedule(d){
 return `<button class="schedule" onclick="bedtime()" aria-label="调整作息，${timing(d)} 关灯，${db.wake||'07:00'} 起床">

 <span class="slots"><span><strong>${db.wake||'07:00'}</strong>起床</span>
 <span><strong>${timing(d)}</strong>关灯</span></span></button>`
}
function journal(d){
 const x=db.days[d]||{}
 return `<section class="diary">
 ${section('随手记','pen',`<button class="light" onclick="stateForm()">${icon('bed',17)}${x.hour?e(x.hour)+' 小时':'睡眠与精力'}</button>`)}
 <textarea rows="2" aria-label="随手记" placeholder="今天有什么值得记住的小事？" maxlength="1400" oninput="record('note',this.value)">${e(x.note)}</textarea>
 </section>`
}
function home(){
 const d=selected,x=db.days[d]||{},future=d>now(),today=d===now(),after=today&&hour()<4,yesterday=d===move(now(),-1),isLate=today&&late()||yesterday&&hour()<4
 const closed=db.closed?.includes(d)
 const title=today?'今天':future&&d===move(now(),1)?'明天':yesterday?'昨天':dayName(d)
 const date=`<div class="dates">${datePicker(d,false)}<div>${ib('prev','前一天','choose(move(selected,-1))',17)}${ib('next','后一天','choose(move(selected,1))',17)}</div></div>`
 const daylight=`<section class="group">${section('白天','sunny',ib('plus','添加白天待办','editTodo()'))}${rows(d)}</section>`
 const daytime=isLate?`<details class="fold"><summary>${icon('sunny',20)}白天安排 ${icon('down',17)}</summary>${rows(d)}</details>`:daylight
 const evening=`<section class="group">${section(today?'今晚':'晚上','evening',ib('plus','添加晚上待办','editTodo(-1,true)'))}${rows(d,true)}</section>`
 const finish=future?'':`<div class="finish"><button class="light ${closed?'saved':''}" onclick="setClosed()">${icon(closed?'completed':'moon',17)}${closed?'已收尾 · 重新打开':today?'结束今天':'结束这一天'}</button>${after?`<button class="link" onclick="choose(move(now(),-1))">补记昨晚 · ${md(move(d,-1))}</button>`:''}</div>`
 return head(title,date,newButton(),0)+(!today?`<button class="link back" onclick="navigate(0)">回到今天</button>`:'')+schedule(d)+
 (closed?`<div class="closed">${icon('completed')}这一天已收尾。${finish}</div><details class="fold"><summary>查看当天安排 ${icon('down',18)}</summary>${rows(d)}${rows(d,true)}</details>`:
 isLate?evening+finish+daytime:daytime+evening)+
 (future?`<p class="hint">可以提前安排待办，到了当天再记录。</p>`:journal(d))+(!closed&&!isLate?finish:'')
}
function upcoming(){
 const days=Array.from({length:7},(_,i)=>move(selected,i+1))
 return head('即将到来','',newButton("editTodo(-1,false,move(selected,1))"))+
 periodBar(days[0],days[6],"choose(move(selected,-7))","choose(move(selected,7))")+
 days.map(d=>`<section class="upcoming"><div class="cross"><button class="link" onclick="openDay('${d}')">${md(d)}　${dayName(d)}</button>${ib('plus','添加待办',`editTodo(-1,false,'${d}')`)}</div>${rows(d,false,false)}${rows(d,true,false)}</section>`).join('')
}
function render(){
 ready=true
 document.body.classList.toggle('front',showPortal)
 document.body.classList.toggle('trying',demo)
 if(showPortal){
  const display=surface==='portfolio'||surface==='showcase'
  document.title=display?(surface==='showcase'?'示例作品集':'展示主页')+' · LifeFolio':'LifeFolio · 个人成长档案'
  $('#main').innerHTML=display?portfolio():portal()
  return
 }
 side()
 document.title='LifeFolio · '+title[tab]
 $('#main').innerHTML=[home,upcoming,projectRoadmap,life,timeline,review,settings,domain,library,draftPage,reader,projectView,templatePage][tab]()
 ghRefresh()
}
const initialFile=(!isPersonal&&typeof document.documentElement?.outerHTML==='string')?'<!doctype html>\n'+document.documentElement.outerHTML:''
function offlineFile(){if(initialFile)download('LifeFolio.html',initialFile,'text/html')}
$('#hamb').innerHTML=icon('menu',23);$('#find').innerHTML=icon('search',22);$('#hide').innerHTML=icon('close')
drawer(false)
document.addEventListener('keydown',evt=>{
 if(evt.key==='Escape'&&!$('#edit').open)drawer(false)
 if((evt.metaKey||evt.ctrlKey)&&evt.key.toLowerCase()==='k'&&ready&&!showPortal&&!$('#edit').open){evt.preventDefault();searchAll()}
})
let clockKey=now()+late()+(hour()<4)
function tick(){
 const newKey=now()+late()+(hour()<4)
 if(ready&&!showPortal&&tab===8&&newKey!==clockKey&&!$('#edit').open){clockKey=newKey;render()}
 if(ready&&tab===0&&newKey!==clockKey&&!$('#edit').open&&!document.activeElement.matches('input,textarea,select')){
 if(selected===clockKey.slice(0,10)&&!late())selected=now()
 if(hour()>=4&&!late()&&clockKey.endsWith('true')&&selected===move(now(),-1))selected=now()
 clockKey=newKey;render()
 }
}
window.addEventListener('focus',tick);setInterval(tick,30000)
openDB();
