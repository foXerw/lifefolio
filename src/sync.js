let localDB,localRevision=0,uploaded=new Map()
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
 ghInit()
 try{
  let stored
  try{stored=await offlineDB()}catch{localDB=null}
  let saved
  if(!stored)try{saved=localStorage.getItem(KEY)}catch{if(!localDB)throw Error()}
  localRevision=stored?.localRevision||0
  if(stored||saved){
    ghStoreFound=stored?true:!localDB
    db=check(stored||JSON.parse(saved))
    if(!isPersonal&&!db.projects&&!db.papers?.length)db.projects=[]
    hasWorkspace=true
  }else if(!isPersonal){
    db.projects=[]
    showPortal=true
  }else save()
  msg('本地保存')
 }catch{
 $('#main').innerHTML='<section><h2>暂时读不到记录</h2><p>请检查连接或浏览器存储权限。为保护原有记录，没有写入空数据。</p><button class="sub" onclick="location.reload()">重新读取</button></section>';return
 }
 initSurface()
 render()
}
function save(){
 if(demo)return
 ghChanged()
 hasWorkspace=true
 dirty=true;if(blocked)return
 msg('保存中…');clearTimeout(timer);timer=setTimeout(flush,hosted?420:80)
}
async function flush(){
 if(demo||busy||!dirty||blocked)return
 busy=true;dirty=false
 try{
 if(localDB){
  await new Promise((ok,no)=>{
    const tx=localDB.transaction('library','readwrite')
    const store=tx.objectStore('library'),read=store.get('data')
    read.onsuccess=()=>{
     if((read.result?.localRevision||0)!==localRevision){blocked=true;tx.abort();return}
     store.put({...db,localRevision:localRevision+1},'data')
    }
    tx.oncomplete=()=>{localRevision++;ok()};tx.onabort=()=>no(tx.error||Error())
  })
 }else localStorage.setItem(KEY,JSON.stringify(db))
 if(!dirty)msg(hosted?'已同步':'本地保存')
 alertBox('')
 }catch(err){
 dirty=true;msg('未保存');alertBox(blocked?'其他窗口或设备已更新记录。请导出当前备份，再刷新对照。':err.message==='413'?'本次内容过大，请导出备份后分批保存。':'保存失败。请在设置中导出备份，检查网络或存储空间后重试。')
 }finally{busy=false;if(!$('#alert').textContent&&dirty)flush()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
window.addEventListener('beforeunload',ev=>{if(dirty||busy){flush();ev.preventDefault();ev.returnValue=''}})

async function checkCurrentVersion(){
 const mismatch=()=>{throw Error('其他窗口或设备已保存新记录，请刷新后再同步。')}
 if(localDB){
  const data=await new Promise((resolve,reject)=>{
   const request=localDB.transaction('library').objectStore('library').get('data')
   request.onsuccess=()=>resolve(request.result)
   request.onerror=()=>reject(Error('本机记录暂时无法读取。'))
  })
  if((data?.localRevision||0)!==localRevision)mismatch()
 }else{
  const content=localStorage.getItem(KEY)
  if(content&&!vaultEqual(check(JSON.parse(content)),db))mismatch()
 }
}
