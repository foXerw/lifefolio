// The encrypted file is portable. Neither the access token nor the passphrase is part of a workspace.
const vaultFile='lifefolio.v1.json', vaultFormat='LifeFolio/v1', vaultMax=32*1024*1024
const vaultBytes=s=>new TextEncoder().encode(s)
const vaultText=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
function vaultBase64(bytes){
 const chunks=[]
 for(let i=0;i<bytes.length;i+=24576)chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))))
 return chunks.join('')
}
function vaultDecode(s){
 if(typeof s!=='string'||s.length>vaultMax*2)throw Error('文件编码无效或过大')
 const raw=atob(s),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}
const vaultRandom=n=>crypto.getRandomValues(new Uint8Array(n))
async function vaultKey(password,salt){
 if(!crypto.subtle)throw Error('请通过 HTTPS 或在支持 Web Crypto 的浏览器中打开离线版。')
 const material=await crypto.subtle.importKey('raw',vaultBytes(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function vaultZip(bytes,decompress=false){
 const transform=decompress?new DecompressionStream('gzip'):new CompressionStream('gzip')
 const reader=new Blob([bytes]).stream().pipeThrough(transform).getReader()
 const chunks=[]
 let size=0
 for(;;){
  const {value,done}=await reader.read()
  if(done)break
  size+=value.length
  if(size>vaultMax){await reader.cancel();throw Error('解压后的档案过大')}
  chunks.push(value)
 }
 return new Uint8Array(await new Blob(chunks).arrayBuffer())
}
async function vaultSeal(key,salt,bytes,kind='archive'){
 if(bytes.length>vaultMax)throw Error('档案超过 32 MiB，请先导出本地备份。')
 const iv=vaultRandom(12)
 const codec=kind==='archive'&&typeof CompressionStream!=='undefined'&&typeof DecompressionStream!=='undefined'&&bytes.length>1024?'gzip':'raw'
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:vaultBytes(vaultFormat+'/'+kind+'/'+codec)},key,codec==='gzip'?await vaultZip(bytes):bytes)
 return {format:vaultFormat,codec,salt:vaultBase64(salt),iv:vaultBase64(iv),ciphertext:vaultBase64(new Uint8Array(cipher))}
}
function vaultSalt(box){
 if(!box||box.format!==vaultFormat||!['gzip','raw'].includes(box.codec)||vaultDecode(box.salt).length!==16||vaultDecode(box.iv).length!==12)throw Error('档案格式不匹配，已停止同步。')
 return vaultDecode(box.salt)
}
async function vaultOpen(key,box,kind='archive'){
 vaultSalt(box)
 let data
 try{
  data=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:vaultDecode(box.iv),additionalData:vaultBytes(vaultFormat+'/'+kind+'/'+box.codec)},key,vaultDecode(box.ciphertext)))
 }catch{throw Error('同步口令不正确或文件已损坏。没有替换记录。')}
 if(box.codec==='gzip'&&typeof DecompressionStream==='undefined')throw Error('当前浏览器无法解压，请升级或使用新版浏览器。')
 if(data.length>vaultMax+65536)throw Error('文件过大')
 return vaultText(box.codec==='gzip'?await vaultZip(data,true):data)
}
function vaultData(){
 const data={...db,projects:projects(),events:events(),papers:papers()}
 delete data.localRevision
 return JSON.parse(JSON.stringify(data))
}
function vaultCheck(value){
 const data=check(value)
 if(!Array.isArray(data.papers)||!Array.isArray(data.projects)||!Array.isArray(data.events))throw Error('档案不完整')
 return data
}
async function vaultRestore(box,password){
 const key=await vaultKey(password,vaultSalt(box))
 return vaultCheck(JSON.parse(await vaultOpen(key,box)))
}
// Ignore object property order and D1's article ordering when comparing devices.
function vaultCanonical(value){
 if(Array.isArray(value))return value.map(vaultCanonical)
 if(!value||typeof value!=='object')return value
 return Object.fromEntries(Object.keys(value).sort().map(k=>[k,vaultCanonical(value[k])]))
}
const vaultEqual=(a,b)=>JSON.stringify(vaultCanonical(a))===JSON.stringify(vaultCanonical(b))
const vaultOrder=data=>({...data,papers:[...data.papers].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)})
async function vaultDigest(data){
 return vaultBase64(new Uint8Array(await crypto.subtle.digest('SHA-256',vaultBytes(JSON.stringify(vaultCanonical(vaultOrder(data)))))))
}
// An article is atomic. Positional project IDs make a concurrent change to both project lists ambiguous.
function vaultMerge(base,local,remote){
 const byId=rows=>Object.fromEntries(rows.map(p=>[p.id,p]))
 const normal=data=>({...data,papers:byId(data.papers)})
 function merge(a,b,c,path){
  if(vaultEqual(b,c)||vaultEqual(a,c))return b
  if(vaultEqual(a,b))return c
  if(['','papers','days','reviews'].includes(path)&&[a,b,c].every(x=>x&&typeof x==='object'&&!Array.isArray(x))){
   const pairs=[]
   for(const key of new Set([...Object.keys(a),...Object.keys(b),...Object.keys(c)])){
    const [x,y,z]=[a,b,c].map(v=>Object.hasOwn(v,key)?v[key]:undefined)
    const value=merge(x,y,z,path?path+'.'+key:key)
    if(value!==undefined)pairs.push([key,value])
   }
   return Object.fromEntries(pairs)
  }
  throw Error('双方修改了相同的记录')
 }
 try{
  const out=merge(normal(base),normal(local),normal(remote),'')
  out.papers=Object.values(out.papers)
  return vaultCheck(out)
 }catch{return null}
}
function vaultSummary(data){
 const draft=data.papers.filter(p=>p.draft).length
 return data.projects.length+' 个项目 · '+(data.papers.length-draft)+' 篇总结 · '+draft+' 篇草稿 · '+(data.events.length+Object.keys(data.days).length+Object.keys(data.reviews).length)+' 条其他记录'
}
