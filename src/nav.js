function side(){
 const link=i=>`<button class="n${i}" ${tab===i?'aria-current="page"':''} onclick="navigate(${i})">${icon(navKeys[i],20)}<span>${title[i]}</span>${i===9&&drafts().length?'<small>'+drafts().length+'</small>':''}</button>`
 $('#links').innerHTML=`<button class="search" onclick="searchAll()">${icon('search',18)}搜索<kbd>${navigator.platform.includes('Mac')?'⌘':'Ctrl'} K</kbd></button>
 <nav aria-label="档案">${[8,4,2,9].map(link).join('')}</nav>
 <div class="areas"><div class="cross"><h3>我的项目</h3>${ib('plus','创建项目','projectEdit()',16)}</div>${projects().map((v,i)=>v.archived?'':`<button ${tab===11&&i===project?'aria-current="page"':''} onclick="viewProject(${i})"><i class="orbit a${i%4}"></i><span>${e(v.name)}</span></button>`).join('')}</div>
 <details class="extras" ${[0,1,3,5,7].includes(tab)?'open':''}><summary>${icon('today',19)}日常工具${icon('down',15)}</summary>${[0,1,3,5].map(link).join('')}</details>`
 $('#prefs').innerHTML=icon('settings',19)+'设置'
 $('#tabs').innerHTML=[8,4,2,9].map(link).join('')
}
