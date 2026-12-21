title.push('项目模板')
navKeys.push('grid')
const withDaily=()=>isPersonal||(db.daily??(Object.keys(db.days).length>0||Object.keys(db.reviews).length>0||db.todos?.length))
function side(){
 const link=i=>`<button class="n${i}" ${tab===i?'aria-current="page"':''} onclick="navigate(${i})">${icon(navKeys[i],19)}<span>${title[i]}</span>${i===9&&drafts().length?'<small>'+drafts().length+'</small>':''}</button>`
 $('#links').innerHTML=`<button class="search" onclick="searchAll()">${icon('search',18)}搜索<kbd>${navigator.platform.includes('Mac')?'⌘':'Ctrl'} K</kbd></button>
 <nav aria-label="档案"><button onclick="openSurface('portfolio')">${icon('house',19)}<span>展示主页</span></button>${[8,4,2,9,12].map(link).join('')}</nav>
 <div class="areas"><div class="cross"><h3>进行中的项目</h3>${ib('plus','创建项目','drawer(false);projectEdit()',16)}</div>${projects().map((v,i)=>v.archived?'':`<button ${tab===11&&i===project?'aria-current="page"':''} onclick="viewProject(${i})">${coverHTML(mediaName(v,i),'thumb')}<span>${e(v.name)}</span></button>`).join('')||'<button onclick="navigate(12)">浏览模板</button>'}</div>
 ${withDaily()?`<details class="extras" ${[0,1,3,5,7].includes(tab)?'open':''}><summary>${icon('today',19)}日常工具${icon('down',15)}</summary>${[0,1,3,5].map(link).join('')}</details>`:''}`
 $('#prefs').innerHTML=icon('settings',19)+'设置'
 $('#tabs').innerHTML=`<button onclick="openSurface('portfolio')">${icon('house',20)}<span>主页</span></button>`+[8,4,2,9].map(link).join('')
 $('#context').innerHTML=demo?`<div class="tryBar">${icon('play',17)}<b>示例空间</b><span>试用更改不会保存</span><button onclick="leaveDemo()">退出示例</button><button onclick="leaveDemo(true)">${hasWorkspace?'回到我的档案':'创建我的档案'} ${icon('next',14)}</button></div>`:
 `<div class="topBar"><button onclick="navigate(8)">${icon('library',16)}${hosted?'私人档案':'我的档案'}</button> ${icon('next',13)} <span>${title[tab]}</span><button onclick="navigate(6)">${icon('lock',15)}<span id="gitStatus">${hosted?'仅自己可见':'保存在当前浏览器'}</span><i></i>设置与备份</button></div>`
}
