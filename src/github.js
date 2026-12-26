// This client talks only to the public GitHub REST API. No redirects, ambient cookies or token in URLs.
const ghSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s)
const ghToken=t=>typeof t==='string'&&/^github_pat_[a-zA-Z0-9_]{20,255}$/.test(t)
function ghName(text){
 const name=text.trim().replace(/^https:\/\/github\.com\//i,'').replace(/\/$/,'')
 if(!/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/[a-zA-Z0-9_.-]{1,100}$/.test(name)||['.','..'].includes(name.split('/')[1]))throw Error('仓库请填写 用户名/仓库名，例如 alex/lifefolio-data。')
 return name.toLowerCase()
}
async function ghRequest(ctx,path,body=null,missing=false,method=body?'PUT':'GET'){
 const shared=window.SuiteAuth?.valid(ctx.token)
 if(!shared&&!ghToken(ctx.token))throw Error('请使用以 github_pat_ 开头的细粒度令牌。')
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000)
 try{
  const options={method,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+ctx.token,'X-GitHub-Api-Version':'2022-11-28'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal}
  if(body){options.headers['Content-Type']='application/json';options.body=JSON.stringify(body)}
  const response=shared?await ctx.token.request(path,method,body,controller.signal):await fetch('https://api.github.com'+path,options)
  if(shared&&[401,403].includes(response.status))throw Error('请在共享账号中心重新登录并核对 LifeFolio 仓库权限。')
  if(missing&&response.status===404)return null
  if(!response.ok){
   const messages={401:'令牌无效或已过期，请更换令牌。',403:'没有读写权限，仓库受保护，或达到了请求限额。请检查 Contents 权限，发布主页时还需检查 Pages 权限。',404:'找不到仓库、分支或历史文件。请检查仓库名称和令牌的授权范围。',409:'同步期间仓库有更新。已停止写入，请重新同步。',422:'GitHub 拒绝写入。请检查分支保护、文件版本和大小，再重新同步。',429:'达到 GitHub 请求限额，请稍后再试。'}
   throw Error(messages[response.status]||'GitHub 暂时不可用（'+response.status+'）。请稍后重试。')
  }
  return response.status===204?null:await response.json()
 }catch(err){
  if(err.name==='AbortError'||err instanceof TypeError)throw Error('无法连接 GitHub 或请求超时。本机数据仍在，请联网后重新同步。')
  throw err
 }finally{clearTimeout(timeout)}
}
async function ghVerify(ctx){
 ctx.repo=ghName(ctx.repo)
 const user=await ghRequest(ctx,'/user')
 const repo=await ghRequest(ctx,'/repos/'+ctx.repo)
 if(repo.private!==true||repo.visibility!=='private'||repo.fork||repo.archived||repo.disabled)throw Error('只支持独立、可写的私有仓库。请先在 GitHub 确认仓库为 Private。')
 if(!Number.isSafeInteger(user.id)||user.id!==repo.owner?.id||repo.owner.type!=='User'||!Number.isSafeInteger(repo.id)||repo.full_name?.toLowerCase()!==ctx.repo)throw Error('仅可使用令牌所属用户本人的私有仓库。')
 if(ctx.id&&ctx.id!==repo.id)throw Error('同名仓库已更换，已停止同步。请核实后重新连接。')
 if(!repo.default_branch||ctx.branch&&ctx.branch!==repo.default_branch)throw Error('默认分支缺失或已变更。请核对仓库并重新连接。')
 ctx.id=repo.id;ctx.branch=repo.default_branch
}
const ghPath=ctx=>'/repos/'+ctx.repo+'/contents/'+vaultFile
async function ghBlob(ctx,sha){
 if(!ghSha(sha))throw Error('文件版本无效')
 const blob=await ghRequest(ctx,'/repos/'+ctx.repo+'/git/blobs/'+sha)
 if(blob.sha!==sha||blob.encoding!=='base64')throw Error('GitHub 文件读取失败')
 return blob.content
}
async function ghRead(ctx,previous=''){
 const file=previous?{sha:previous}:await ghRequest(ctx,ghPath(ctx)+'?ref='+encodeURIComponent(ctx.branch),null,true)
 if(!file)return null
 if(!ghSha(file.sha)||(!previous&&(file.type!=='file'||file.path!==vaultFile||file.submodule_git_url)))throw Error('同步路径已被占用，不会改写。')
 try{
  const content=file.encoding==='base64'&&file.content?file.content:await ghBlob(ctx,file.sha)
  const box=JSON.parse(vaultText(vaultDecode(content)))
  vaultSalt(box)
  return {box,sha:file.sha}
 }catch{throw Error('无法读取该版本的加密档案。请检查文件格式和仓库历史，没有改写文件。')}
}
async function ghDecode(ctx,remote){
 if(remote.box.salt!==vaultBase64(ctx.salt))throw Error('远程加密密钥已变更。请先备份，核实仓库后重新连接。')
 return vaultCheck(JSON.parse(await vaultOpen(ctx.key,remote.box)))
}
async function ghWrite(ctx,data,sha,guard){
 const box=await vaultSeal(ctx.key,ctx.salt,vaultBytes(JSON.stringify(data)))
 const content=vaultBase64(vaultBytes(JSON.stringify(box)))
 await ghVerify(ctx)
 await guard()
 const result=await ghRequest(ctx,ghPath(ctx),{message:'Sync encrypted LifeFolio archive',branch:ctx.branch,content,...(sha?{sha}:{})})
 if(!ghSha(result.content?.sha))throw Error('未能确认写入状态，请重新同步。')
 return result.content.sha
}
