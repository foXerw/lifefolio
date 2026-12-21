const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
for(const path of ['index.html']){
 const html=fs.readFileSync(path,'utf8'),code=html.split('<script>')[1].split('</script>')[0]
 const storage={},nodes={},query=s=>nodes[s]??={innerHTML:'',textContent:''}
 const ctx=vm.createContext({document:{querySelector:query},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},console,assert,setTimeout,clearTimeout})
 vm.runInContext(code.replace('openDB();','')+`
 db.start='2026-12-21'; selected='2026-12-21';nowForTest();
 function nowForTest(){
 assert.equal(where('2026-12-27')[1],0);assert.equal(where('2026-12-28')[1],1);
 assert.equal(where('2027-03-21')[1],12);assert.equal(where('2027-03-22')[0],1);
 assert.equal(where('2027-12-21')[0],2);assert.equal(where('2028-12-21')[0],3);
 assert.equal(where('2036-12-20')[1],9);
 assert.equal(week('2027-01-01')[0],'2026-12-28');
 for(let j=0;j<4;j++){tab=j;route=j;period=j;render();assert.ok($('#main').innerHTML.length>100)}
 for(let n=0;n<3680;n++){let d=move(db.start,n);assert.equal(task(d).length,4);assert.ok(task(d)[1])}
 db.days['2026-12-21']={done:true,note:'<img src=x>secret',hour:'8'}
 db.reviews['0@2026-12-21']='private'
 period=2;let answer=review();assert.ok(!answer.includes('<img src=x>'));assert.ok(answer.includes('private'))
 let res='';download=(name,s)=>{res=s};report(true);assert.ok(!res.includes('private')&&!res.includes('secret'));report();assert.ok(res.includes('secret'))
 assert.equal(check(JSON.parse(JSON.stringify(db))).start,'2026-12-21')
 assert.throws(()=>check({start:'2025-02-29',days:{},reviews:{}}))
 selected='2028-02-29';assert.equal(range(1)[1],selected)
 if(!hosted){record('eyes',true);assert.ok(JSON.parse(localStorage.getItem(KEY)).days[selected].eyes)}
 }`,ctx)
 console.log('PASS',path,'dates / 10 years / summaries / escaping / backup')
}
