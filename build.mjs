import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs'
const file=f=>read('src/'+f,'utf8')
const asset=(name,mime)=>'data:'+mime+';base64,'+read('src/media/'+name).toString('base64')
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\\','\\\\').replaceAll(String.fromCharCode(96),'&#96;').replaceAll('$','&#36;')
function compile(){
 const icon=file('logo.svg').trim()
 const marks=Object.fromEntries(readdirSync('src/marks').filter(f=>f.endsWith('.svg')).sort().map(f=>[f.slice(0,-4),file('marks/'+f).trim()]))
 const font='@font-face{font-family:FolioSerif;font-weight:700;src:url('+asset('folio.woff','font/woff')+') format("woff");font-display:swap}'
 const css=font+file('design.css')+file('mobile.css')+file('studio.css')+file('gitPanel.css')+file('portal.css')+file('identity.css')+file('portfolio.css')+file('pagesPanel.css')
 const files=['store','sync','icons','model','folio','pages','portal','studio','vault','github','gitSync','gitPanel','portfolio','pagesApi','pagesLaunch','pagesPanel','nav','today']
 const app=files.map(f=>file(f+'.js')).join('\n')
 const vars={MANUAL:'',LOGO:icon,FAVICON:'data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64'),CSS:css,PLAN:file('plan.json'),SEEDS:file('seeds.json'),PRIVATE:'false',CLOUD:'false',MARKS:JSON.stringify(marks),LANDSCAPE:file('landscape.svg').trim(),PORTSTYLE:JSON.stringify(file('portfolio.css')),CREDITS:safe(file('media/Noto-OFL.txt')),RESOURCES:''}
 const fill=s=>s.replace(/%%([A-Z]+)%%/g,(_,k)=>vars[k])
 vars.APP=fill(app)
 new Function(vars.APP)
 return fill(file('shell.html'))
}

write('index.html',compile())
