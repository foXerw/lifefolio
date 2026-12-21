'use strict';
const plan=%%PLAN%%;
const hosted=%%CLOUD%%, isPersonal=%%PRIVATE%%;

const $=s=>document.querySelector(s),e=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const two=v=>String(v).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate()),now=()=>iso(new Date()),day=d=>new Date(d+'T12:00:00'),move=(d,n)=>{let t=day(d);t.setDate(t.getDate()+n);return iso(t)},diff=(a,b)=>Math.round((day(a)-day(b))/86400000);
const names=['日','一','二','三','四','五','六'],fmt=d=>d.slice(5).replace('-','.'),dayName=d=>'周'+names[day(d).getDay()],valid=d=>typeof d==='string'&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(d)&&iso(day(d))===d;
const KEY='foxtrail.open.1';
let db={start:move(now(),-((day(now()).getDay()+6)%7)),days:{},reviews:{}},selected=now(),tab=8,route=0,period=0,timer,rev=0,busy=false,dirty=false,blocked=false,mem=false,toastTimer;
function announce(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2500)}
function alertBox(s){$('#alert').textContent=s}
function check(x){
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
 if(!obj(x)||!valid(x.start)||!obj(x.days)||!obj(x.reviews))throw Error('无效备份');
 for(const [d,item] of Object.entries(x.days)){
  if(!valid(d)||!obj(item))throw Error('日期不正确');
  for(const k in item){if(!['custom','note','done','light','walk','eyes','sleep','hour','energy','contacts'].includes(k))throw Error('不支持的字段');
   if(['custom','note','hour','energy'].includes(k)?typeof item[k]!=='string':typeof item[k]!=='boolean')throw Error('记录类型错误')}
 }
 for(const [k,v] of Object.entries(x.reviews))if(!/^[0-3]@\d{4}-\d\d-\d\d$/.test(k)||typeof v!=='string')throw Error('回顾无效');
 if(x.localRevision!==undefined&&(!Number.isSafeInteger(x.localRevision)||x.localRevision<0))throw Error('无效版本')
 delete x.localRevision
 validateNew(x);validateFolio(x);validatePublication(x);return x
}
function offset(n){const t=day(db.start),a=t.getDate();t.setDate(1);t.setMonth(t.getMonth()+n);t.setDate(Math.min(a,new Date(t.getFullYear(),t.getMonth()+1,0).getDate()));return iso(t)}
function month(d){let m=(+d.slice(0,4)- +db.start.slice(0,4))*12+ +d.slice(5,7)- +db.start.slice(5,7);return m-(offset(m)>d?1:0)}
function where(d){
 let n=diff(d,db.start),m=month(d),w=Math.floor(n/7),y=Math.floor(m/12);
 if(n<0)return [-1,0,['出发之前','做一件让明天容易些的事。','休息。']];
 if(w<13)return [0,w,plan.weeks[w]];
 if(m<12)return [1,m,plan.months[m]];
 if(m<24)return [2,Math.floor((m-12)/3),plan.quarters[Math.floor((m-12)/3)]];
 return [3,y,plan.years[y]||['新的十年','回看上一段路，写下新的方向。','照顾好自己。']]
}
function timing(d){
 if(db.bed)return db.bed;
 return '23:00'
}
function task(d){
 const n=diff(d,db.start);if(n>=0&&n<7)return plan.first[n];
 const [r,i,z]=where(d),dow=day(d).getDay(),tech=r===0?z[2]:z[1],life=r===0?z[3]:z[2];
 return [
 ['回顾','留下一件值得记住的事','写一句话回看本周。有余力再安排下周的一小步。','10'],
 ['活动','午饭后走一小段','以能正常说话的速度走，不舒服就停。','10'],
 ['思考','给周末留一个问题',r===0?z[1]:'从「'+z[0]+'」中选一个可以亲手验证的问题。','5'],
 ['关系','和一个人有点联系',life,'10'],
 ['表达','把一句话说清楚','午休时用自己的话讲一次本周见闻。有余力再用简单英语讲一遍。','5'],
 ['休息','今天不安排进修','给喜欢的事留点时间，到约好的时间就停。','0'],
 ['动手',r===0?z[0]:'完成一个小步骤',tech,r===0&&i===6?'0':'60']
 ][dow]
}
function todayTask(d){const t=task(d),x=db.days[d]||{};return x.custom?['自定',x.custom,'','']:t}
function week(d){const a=move(d,-((day(d).getDay()+6)%7));return [a,move(a,6)]}
function range(k){
 let y=selected.slice(0,4),m=selected.slice(0,7),i=Math.floor(month(selected)/12);
 if(k===0)return week(selected);
 if(k===1)return [m+'-01',iso(new Date(+y,+m.slice(-2),0))];
 if(k===2)return [y+'-01-01',y+'-12-31'];
 return [offset(i*12),move(offset(i*12+12),-1)]
}
const habits={walk:'走动或锻炼了',eyes:'给眼睛留了远眺和眨眼的间隙',sleep:'给睡眠留了时间',contacts:'和人聊过或一起做了件事'};
function entries(a,b){return [...new Set([...Object.keys(db.days).filter(d=>Object.entries(db.days[d]).some(([k,v])=>k!=='custom'&&v)),...(db.todos||[]).filter(t=>t.done).map(t=>t.date),...(db.closed||[])])].sort().filter(d=>d>=a&&d<=b)}
function download(name,s,type='text/plain'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([s],{type:type+';charset=utf-8'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function details(d){let x=db.days[d]||{};return [...todoList(d).filter(t=>t.done).map(t=>'完成了「'+t.text+'」'),x.done?'完成了「'+todayTask(d)[1]+'」':'',...Object.entries(habits).filter(([k])=>x[k]).map(([,v])=>v),x.hour?'睡眠约 '+x.hour+' 小时':'',x.energy,x.note].filter(Boolean).join(' · ')}
function nested(a,b){return Object.keys(db.reviews).filter(k=>k!==period+'@'+a&&k.slice(2)>=a&&k.slice(2)<=b&&db.reviews[k]&&(period===3||+k[0]<period)).sort((s,t)=>s.slice(2).localeCompare(t.slice(2)))}
function report(redact=false){
 const [a,b]=range(period),days=entries(a,b),n=days.filter(d=>db.days[d]?.done).length;
 let s=`# LifeFolio · ${a} 至 ${b}\n\n有记录的日子 ${days.length} 天，完成的主任务 ${n} 项。\n`;
 if(!redact){
 s+='\n## 我的回顾\n\n'+(db.reviews[period+'@'+a]||'这段时间最想记住什么？下次想保留和放下什么？')+'\n\n';
 for(let k of nested(a,b))s+='### '+k.slice(2)+' 起的'+['周','月','年','计划年'][k[0]]+'回顾\n\n'+db.reviews[k]+'\n\n';
 s+='## 归档总结\n\n'+posted().filter(p=>p.date>=a&&p.date<=b).map(markdown).join('\n')+'\n';
 s+='## 人生事件\n\n'+events().filter(v=>v.date>=a&&v.date<=b).map(v=>'- '+v.date+'　'+v.text+' '+(v.body||'')).join('\n')+'\n\n';
 s+='## 日常记录\n\n'+days.map(d=>'- '+d+'　'+details(d)).join('\n');
 }
 download((redact?'summary-':'private-')+a+'_'+b+'.md',s,'text/markdown')
}
function backup(){download('lifefolio-private-'+now()+'.json',JSON.stringify({...db,projects:projects(),events:events()},null,2),'application/json')}
function applyRestore(next){
 if(demo||ghRunning||busy||dirty||blocked){announce('请先完成当前保存或同步');return false}
 if(hosted&&vaultBytes(JSON.stringify(next)).length>16000000){announce('备份过大，请用通用版打开');return false}
 if(!confirm('将用备份替换当前全部记录。'+(ghLink?'会断开此设备的 GitHub 连接，仓库文件保持不变。':'')+'建议先导出当前备份。继续吗？'))return false
 if(ghLink){localStorage.removeItem(ghSlot);ghLink=null;ghLock()}
 pageReset();db=next;save();render();announce('已读取备份');return true
}
async function restore(file){
 if(!file||demo||ghRunning)return
 try{
  const next=JSON.parse(await file.text())
  if(next?.format===vaultFormat)return ghRecover(next)
  applyRestore(check(next))
 }catch{announce('无法读取，请检查备份文件和大小')}
}
function resetStart(){
 let d=$('#start').value;if(!valid(d))return announce('请选择有效日期');
 if(d!==db.start&&confirm('更改起始日会重新排列默认任务。已勾选的任务保留原名，所有记录保留原日期。继续吗？')){
 for(const [k,x] of Object.entries(db.days))if(x.done&&!x.custom)x.custom=task(k)[1];
 db.start=d;save();render();announce('起点已更新')
 }
}
