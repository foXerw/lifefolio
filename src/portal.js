Object.assign(lineArt,{
 github:'<path fill="currentColor" stroke="none" d="M12 .9a11.35 11.35 0 0 0-3.59 22.12c.57.09.78-.25.78-.55v-2.11c-3.17.69-3.84-1.34-3.84-1.34-.51-1.31-1.26-1.66-1.26-1.66-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.67 1.24 3.32.95.11-.74.4-1.25.72-1.53-2.53-.28-5.19-1.26-5.19-5.62 0-1.24.44-2.26 1.17-3.05-.12-.29-.5-1.44.11-3.01 0 0 .96-.31 3.12 1.16a10.86 10.86 0 0 1 5.67 0c2.17-1.47 3.12-1.16 3.12-1.16.62 1.57.23 2.72.12 3.01.73.79 1.17 1.81 1.17 3.05 0 4.37-2.67 5.33-5.21 5.61.41.36.78 1.05.78 2.11v3.12c0 .3.21.65.78.54A11.35 11.35 0 0 0 12 .9Z"/>',
 play:'<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z" fill="currentColor" stroke="none"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
 rows:'<path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/>',
 photo:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 18 4-4 3 2 5-6 5 6"/>',
 camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><circle cx="12" cy="13" r="4"/><path d="m7 6 2-3h6l2 3"/>',
 brush:'<path d="M9 13 19 3q3-2 2 2L12 16M9 13c-6-1-3 6-7 8 4 1 11-1 10-5Z"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
 link:'<path d="M11 7l2.5-2.5a4.5 4.5 0 0 1 6.4 6.4L17 14M7 10l-3 3a4.5 4.5 0 0 0 6.4 6.4L13 17m-5-1 8-8"/>',
 trail:'<path d="m2 18 6-11 4 7 4-10 6 14zM4 21h16"/>',
 restoreBox:'<path d="M4 20h16V10h-5l-3 3-3-3H4ZM4 10l2-6h12l2 6"/>'
})
const markSet=%%MARKS%%
const covers=['cottage','japan','bike','camera','guitars','art','studio','blue','board','speech','friends','code','work','seed','pen','target','run','guitar','coffee','cup','street','lake','sea','train']
const coverNames=covers.map(k=>markSet[k].match(/<title>(.*?)<\/title>/)[1])
const mediaName=(p,i)=>covers.includes(p?.cover)?p.cover:(['blue','board','speech','friends'][i]||covers[Math.abs(i)%covers.length])
const coverHTML=(n,cls='')=>{
 const key=covers.includes(n)?n:'cottage'
 return `<span role="img" aria-label="${coverNames[covers.indexOf(key)]}" class="pic m-${key} ${cls}">${markSet[key]}</span>`
}
const landscape=`%%LANDSCAPE%%`
const templates=[
 ['旅行见闻','走进一座陌生的城市，记下沿途的发现。','japan','globe','把一次旅行写成属于自己的小城指南。','出发前，选一条想走的街和一家想去的小店。\n旅途中，留下一张照片、一句话和一个意外。\n回来后，整理路线，写下还想再去的理由。',['出发之前','路上的发现','旅行手记']],
 ['运动挑战','从第一次出发，到完成自己的运动目标。','bike','pulse','选一项喜欢的运动，完成一次新的挑战。','选一条轻松的路线，按舒服的节奏试一次。\n尝试一个小变化，留意休息和体感。\n回看出发时的目标，选出适合自己的节奏。',['初次尝试','节奏调整','挑战回顾']],
 ['创作与兴趣','把灵感、练习和完成的作品放在一起。','art','brush','从一个小想法做到第一件完整的作品。','收集三份喜欢的参考，写下想试的部分。\n完成一个小样，留一份初稿。\n做完后对照初稿，写下最满意的一处改动。',['灵感采集','第一版','作品完成']],
 ['阅读与学习','从书页走进实践，留下真正用上的知识。','studio','book','把一本书或一门课里的想法用到生活中。','选一个现在最想回答的问题。\n带着问题阅读，合上书用自己的话解释。\n试用一次，记录什么地方和书里说得不同。',['提出问题','学习笔记','实际应用']],
 ['摄影计划','围绕一个主题，整理一组有故事的照片。','camera','camera','拍摄并挑选一组有共同主题的照片。','确定一个主题和想表达的情绪。\n试拍两次，改变光线或视角。\n选出有联系的作品，给它们排序并写说明。',['选题','试拍','选片与成册']],
 ['独立开发','从一个真实问题开始，留住每次迭代。','code','code','做出能用的小工具，交给一个真实用户试用。','明确谁在什么场景遇到问题。\n用最小功能做一次验证，留下复现步骤。\n请人试用一次，根据反馈修改。',['问题与假设','原型验证','发布与反馈']],
 ['音乐练习','记下从第一小节到完整演奏的过程。','guitars','music','完整演奏一首自己喜欢的曲子。','选一首曲子，找出最想学会的部分。\n放慢速度分段练习，录下最容易卡住的一段。\n连起来弹一遍，和第一次录音比较。',['选曲','分段练习','完整演奏']],
 ['职业成长','整理有代表性的经历、决策和反馈。','work','folder','把一次完整经历整理成自己能讲清的案例。','记录背景、约束和自己负责的范围。\n对比曾经考虑过的选择，写清取舍。\n用结果检验当时的判断，移除保密信息。',['项目背景','决策过程','成果回顾']]
]
let demo=false,originalDB=null,showPortal=false,expandedTemplates=false,mode='grid',hasWorkspace=false
const storageNote='默认保存在当前浏览器。清理数据或换设备前，请确认同步完成或导出备份。'
const previewDocs=[
 [0,0,'拍下小巷里的一束光','原本想拍几条热闹的街，最后留下的却是天刚亮时，小店门口那一束斜进来的光。','下次试试下雨天的倒影。',3],
 [1,1,'第一次连续骑完三十公里','出发时刻意放慢了速度。回程还有余力绕去河边，终于有时间看看沿途的景色。','给新路线标出补水的地方。',15],
 [2,2,'终于弹完了整首曲子','录音里还有两处停顿，但从头到尾听下来的时候，我知道这首曲子已经属于我了。','和朋友试着合奏。',39],
 [0,1,'同一个路口的两种光线','再一次走过上周的路口。阴天的颜色很淡，反而让一把橘色的伞变成了画面的主角。','再去一次，把镜头放低。',62],
 [2,1,'把最难的八小节放慢','跟着节拍器，只弹换和弦的两个位置。比从头重复十遍更有用。','试着连起前后两段。',122],
 [1,0,'从家门口出发','第一次骑到河边，只走了十公里。在回程路上发现了一个新的早餐铺。','下次约朋友一起。',190]
]
const fromTemplate=i=>{const [name,,cover,,goal,plan,steps]=templates[i];return {name,goal,cover,plan,steps:[...steps],archived:false}}
function demoData(){
 const ps=[4,1,6].map(fromTemplate)
 ps[0].name='街头摄影手记';ps[0].cover='camera';ps[1].name='周末骑行计划';ps[2].name='第一首指弹曲'
 const articles=previewDocs.map(([pid,k,name,body,next,ago],i)=>({name,body,next,link:'',date:move(now(),-ago),stage:ps[pid].steps[k],pid,updated:Date.now()-ago*86400000,draft:false,id:'example-'+i}))
 return {start:move(now(),-220),projects:ps,days:{},reviews:{},events:[],papers:articles}
}
function showDemo(){
 if(isPersonal||demo||busy||dirty||ghRunning)return announce('请等待保存完成')
 originalDB=db;db=demoData();demo=true;showPortal=false;clearSurface();msg('临时示例');navigate(8)
}
function leaveDemo(start=false){
 if(demo){db=originalDB;originalDB=null;demo=false;msg('本地保存')}
 if(start)begin();else goPortal()
}
function begin(){
 if(demo)return leaveDemo(true)
 showPortal=false;clearSurface();navigate(8)
}
function goPortal(){
 if(demo)return leaveDemo()
 if(isPersonal)return leaveSurface()
 openSurface('home')
}
function brandAction(){if(isPersonal)openSurface('portfolio');else goPortal()}
function pickTemplate(i){
 const initial=showPortal
 if(initial)begin()
 projectEdit(-1,i)
}
function templateCards(ids){
 return ids.map(i=>{const [name,detail,pic]=templates[i];return `<button class="template" onclick="pickTemplate(${i})">
 ${coverHTML(pic)}<span class="templateCopy"><b>${name}</b><span>${detail}</span></span></button>`}).join('')
}
function toggleTemplates(){
 expandedTemplates=!expandedTemplates
 $('#moreTemplates').innerHTML=expandedTemplates?templateCards([4,5,6,7]):''
 $('#templateSwitch').innerHTML=(expandedTemplates?'收起模板':'全部 8 个模板')+icon('down',16)
 $('#templateSwitch').setAttribute('aria-expanded',expandedTemplates)
}
function portal(){
 const go=hasWorkspace?'进入我的档案':'开始使用'
 const git='https://github.com/foXerw/lifefolio'
 return `<div class="welcome">
 <header class="marketing"><div class="siteWidth"><button class="wordmark" onclick="window.scrollTo(0,0)">%%LOGO%%LifeFolio</button>
 <nav><a href="#showcase">作品展示</a><a href="#templates">项目模板</a><a href="#how">使用方法</a><a href="#questions">常见问题</a></nav>
 <div class="rightNav"><a class="mobileExhibit" href="#showcase">作品展示</a><a href="${git}" target="_blank" rel="noreferrer" aria-label="GitHub 开源仓库">${icon('github',20)}<span>GitHub</span></a><button class="inkBtn" onclick="begin()">${go}</button></div></div></header>
 <div class="siteWidth">
 <section class="hero"><div class="heroWords"><div class="eyebrow">${sunMark()} 开源个人成长档案</div>
 <h1>把走过的路，<br>写成自己的<span>作品集<svg viewBox="0 0 205 15" fill="none" aria-hidden="true"><path d="M3 11Q81-5 202 7M14 13Q95 2 178 10" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg></span></h1>
 <p>为想做的事建个项目，写下每个阶段的收获。<br class="wideOnly">沿时间线回看成长，把作品整理成个人主页。</p>
 <div class="heroActions"><button class="coralBtn" onclick="begin()">${icon(hasWorkspace?'library':'plus',19)}${hasWorkspace?'进入我的档案':'创建我的档案'}</button>
 <button class="sampleBtn" onclick="showDemo()">${icon('play',20)}体验示例</button></div>
 <div class="privacy">${icon('lock',15)}无需注册<span>·</span>默认本地保存，可选 GitHub 同步</div></div>
 ${landscape}</section>
 <section id="templates"><div class="cross"><h2>从一个项目开始</h2><button id="templateSwitch" aria-expanded="${expandedTemplates}" onclick="toggleTemplates()">${expandedTemplates?'收起模板':'全部 8 个模板'}${icon('down',16)}</button></div>
 <div class="sampleGrid">${templateCards([0,1,2,3])}</div><div class="sampleGrid" id="moreTemplates">${expandedTemplates?templateCards([4,5,6,7]):''}</div>
 </section>
 <section id="how"><div><h2>一段经历，怎样留下来？</h2>
 <div class="howItems">${[['folder','给项目一个方向','用模板起步，也可以从空白写起。目标、图标和阶段由你来定。'],['pen','有收获时，写一篇总结','几句话或一篇长文都可以，还能附上作品链接。不必每天打卡。'],['history','沿着时间线重读','按项目或年份回看，挑选愿意分享的文章，导出一份独立的作品集网页。']].map(([k,t,s])=>`<div>${icon(k,22)}<div><h3>${t}</h3><p>${s}</p></div></div>`).join('')}</div>
 </div><button class="demoSheet" onclick="showDemo()"><span class="microTitle">${icon('history',21)}人生时间线 <em>示例</em></span>
 ${previewDocs.slice(0,3).map(([p,k,t,,,ago],i)=>`<span class="mini">${coverHTML(['camera','bike','guitars'][p])}<span><small>${md(move(now(),-ago))}　·　${['街头摄影手记','周末骑行计划','第一首指弹曲'][p]}</small><b>${t}</b></span></span>`).join('')}</button></section>
 <section id="questions"><h2>常见问题</h2><div>
 ${[['怎么把作品集展示给朋友？','进入「展示主页」点击「发布到 GitHub」，逐项勾选、预览，再发布到专用公开仓库的 GitHub Pages。新文章默认私密。也可以导出 HTML 文件发给朋友。复制预览网址不会分享你的记录。'],['其他人能看到我的档案吗？','普通访问者看不到你的记录。默认只在本机保存。选择 GitHub 同步后，浏览器会把加密档案写入你指定的私有仓库。共用设备上的同一浏览器资料可以读取本地内容。'],['怎样换手机或电脑？','在设置中连接个人 GitHub 私有仓库，另一台设备填写同一仓库与同步口令即可取回档案。也可导出完整 JSON 备份，换设备后导入。导入会替换该设备的原有记录，请先保存副本。备份未加密。'],['需要联网或安装吗？','在线版直接打开即可。要长期离线使用，可以下载独立网页，在浏览器里打开。在线版和离线版的存储分开，可以通过 GitHub 同步或导入备份迁移。'],['怎样找回写过的文章？','同一浏览器再次访问会直接打开档案。清除浏览器数据或关闭无痕窗口可能造成记录丢失，建议定期导出完整备份。']].map(([q,a])=>`<details><summary>${q}${icon('plus',19)}</summary><p>${a}</p></details>`).join('')}
 </div></section>
 <footer><button class="wordmark" onclick="window.scrollTo(0,0)">%%LOGO%%LifeFolio</button><nav>
 <a href="${git}" target="_blank" rel="noreferrer">GitHub</a><button id="standalone" onclick="offlineFile()">下载离线版</button><button onclick="credits()">素材许可</button></nav></footer>
 </div></div>`
}
function sunMark(){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.7" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/></svg>'}
function credits(){
 pop('素材许可',`<div class="credits"><p>LifeFolio 图标和插画采用 MIT 许可。标题使用 Noto Serif CJK 字体子集。</p><pre>%%CREDITS%%</pre></div>`)
}
