let localDB,uploaded=new Map()
function offlineDB(){
 return new Promise((resolve,reject)=>{
 const idb=indexedDB.open('lifefolio-v1-'+KEY,1)
 idb.onupgradeneeded=()=>idb.result.createObjectStore('library')
 idb.onerror=()=>reject(idb.error)
 idb.onsuccess=()=>{localDB=idb.result;const get=localDB.transaction('library').objectStore('library').get('data')
 get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error)}
 })
}
function snapshot(){
 const meta={...db};delete meta.papers
 const current=new Map(),delta=[]
 for(const v of papers()){
  const s=JSON.stringify(v)
  if(uploaded.get(v.id)!==s)delta.push(v)
  current.set(v.id,s)
 }
 uploaded.forEach((_,id)=>{if(!current.has(id))delta.push({id,removed:true})})
 return {meta,current,delta}
}
async function openDB(){
 try{
 if(hosted){
  const r=await fetch('/api/journal',{cache:'no-store'});if(!r.ok)throw Error()
  const result=await r.json();rev=result.rev
  if(result.data){
   db=result.data;db.papers=[]
   let after=''
   do{
    const q=await fetch('/api/folios?rev='+rev+'&after='+encodeURIComponent(after),{cache:'no-store'})
    if(!q.ok)throw Error()
    const chunk=await q.json()
    db.papers.push(...chunk.items);after=chunk.next
   }while(after)
   check(db);uploaded=snapshot().current
  }
  msg('已同步')
 }else{
  let stored
  try{stored=await offlineDB()}catch{localDB=null}
  const saved=stored?null:localStorage.getItem(KEY)
  if(stored||saved)db=check(stored||JSON.parse(saved))
  else save()
  msg('本地保存')
 }
 }catch{
 $('#main').innerHTML='<section><h2>暂时读不到记录</h2><p>请检查连接或浏览器存储权限。为保护原有记录，没有写入空数据。</p><button class="sub" onclick="location.reload()">重新读取</button></section>';return
 }
 render()
}
function save(){
 dirty=true;if(blocked)return
 msg('保存中…');clearTimeout(timer);timer=setTimeout(flush,hosted?420:80)
}
async function flush(){
 if(busy||!dirty||blocked)return
 busy=true;dirty=false
 try{
 if(hosted){
  const {meta,current,delta}=snapshot()
  const r=await fetch('/api/journal',{method:'PUT',headers:{'Content-Type':'application/json','X-Foxtrail':'1'},body:JSON.stringify({rev,data:meta,delta})})
  if(r.status===409){blocked=true;throw Error()}
  if(!r.ok)throw Error(r.status)
  rev=(await r.json()).rev;uploaded=current
 }else if(localDB){
  await new Promise((ok,no)=>{
    const tx=localDB.transaction('library','readwrite')
    tx.objectStore('library').put(db,'data')
    tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error)
  })
 }else localStorage.setItem(KEY,JSON.stringify(db))
 if(!dirty)msg(hosted?'已同步':'本地保存')
 alertBox('')
 }catch(err){
 dirty=true;msg('未保存');alertBox(blocked?'另一设备已更新。请导出当前备份，再刷新对照。':err.message==='413'?'本次内容过大，请导出备份后分批保存。':'保存失败。请在设置中导出备份，检查网络或存储空间后重试。')
 }finally{busy=false;if(!$('#alert').textContent&&dirty)flush()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
window.addEventListener('beforeunload',ev=>{if(dirty||busy){flush();ev.preventDefault();ev.returnValue=''}})
