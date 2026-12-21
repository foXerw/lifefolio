const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('index.html','utf8'),code=html.split('<script>')[1].split('</script>')[0]
const storage={},nodes={},query=s=>nodes[s]??={innerHTML:'',textContent:'',classList:{toggle(){}}}
const ctx=vm.createContext({document:{querySelector:query,addEventListener(){},body:query('body')},window:{addEventListener(){},scrollTo(){}},navigator:{platform:'Linux'},matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},console,assert,setTimeout,clearTimeout,setInterval(){}})
vm.runInContext(code.replace('openDB();','')+ `
 if(!isPersonal){
  assert.ok(!/fetch\\s*\\(/.test(offlineDB.toString()+flush.toString()+openDB.toString()))
  assert.equal(templates.length,8)
  assert.ok(templates.every((_,i)=>covers.includes(fromTemplate(i).cover)))
  db.projects=[]
  assert.match(library(),/从空白开始/)
  assert.equal(eventList().length,0)
  const original=db
  showDemo()
  assert.equal(projects().length,3)
  assert.equal(posted().length,6)
  assert.ok(timeline().includes('街头摄影手记'))
  putPaper({...posted()[0],name:'edited demo'})
  assert.equal(dirty,false)
  leaveDemo(true)
  assert.equal(db,original)
  assert.equal(papers().length,0)
  const item=fromTemplate(0)
  assert.throws(()=>check({...db,projects:[{...item,cover:'unknown'}]}))
  assert.throws(()=>check({...db,projects:[{...item,steps:[1]}]}))
  assert.ok(check({...db,projects:[item]}))
  delete db.projects
 }
 db.start='2026-12-21';selected=db.start
 assert.equal(where('2026-12-27')[1],0)
 assert.equal(where('2026-12-28')[1],1)
 assert.equal(where('2027-03-21')[1],12)
 assert.equal(where('2027-03-22')[0],1)
 assert.equal(where('2027-12-21')[0],2)
 assert.equal(where('2028-12-21')[0],3)
 assert.equal(where('2036-12-20')[1],9)
 assert.equal(periodInfo('2026-12-28').a,'2026-12-28')
 assert.equal(week('2027-01-01')[0],'2026-12-28')
 for(let j=0;j<4;j++){tab=j;route=j;period=j;render();assert.ok($('#main').innerHTML.length>100)}
 for(let n=0;n<3680;n++){const d=move(db.start,n);assert.ok(task(d)[1])}
 db.days[db.start]={done:true,note:'<img src=x>secret',hour:'8'}
 db.reviews['0@2026-12-21']='private'
 period=2;let answer=review()
 assert.ok(!answer.includes('<img src=x>'));assert.ok(answer.includes('private'))
 const item={id:'unique-id',name:'渲染 <b>测试</b>',pid:0,draft:true,stage:'第一周',date:db.start,body:'unpublished',link:'',next:''}
 putPaper(item)
 assert.ok(!timeline().includes('unpublished'))
 assert.ok(draftPage().includes('渲染 &lt;b&gt;'))
 putPaper({...item,draft:false,body:'publicly unsafe'})
 assert.equal(posted().length,1)
 assert.equal(drafts().length,0)
 assert.ok(timeline().includes('publicly unsafe'))
 assert.ok(!timeline().includes('<b>测试</b>'))
 scope=1;assert.ok(!timeline().includes('publicly unsafe'))
 scope=-2;year='2025';assert.ok(!timeline().includes('publicly unsafe'))
 year='';assert.equal(snapshot().delta.length,1)
 uploaded=snapshot().current;assert.equal(snapshot().delta.length,0)
 assert.throws(()=>check({...db,papers:[{...item,link:'javascript:bad',draft:false}]}))
 assert.throws(()=>check({...db,papers:[item,item]}))
 let res='';download=(name,s)=>{res=s};report(true);assert.ok(!res.includes('private')&&!res.includes('secret')&&!res.includes('publicly unsafe'))
 report();assert.ok(res.includes('secret')&&res.includes('publicly unsafe'))
 backup();assert.equal(check(JSON.parse(res)).papers.length,1)
 assert.throws(()=>check({start:'2025-02-29',days:{},reviews:{}}))
 selected='2028-02-29';assert.equal(range(1)[1],selected)
 if(!hosted){record('eyes',true);flush();assert.ok(JSON.parse(localStorage.getItem(KEY)).days[selected].eyes)}
 `,ctx)
console.log('PASS · templates, sample isolation, 10 years, legacy journal, drafts, archives, filters, input escaping and backup')
