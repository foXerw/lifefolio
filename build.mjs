import {readFileSync as read,writeFileSync as write} from 'node:fs'
const file=f=>read('src/'+f,'utf8')
function compile(){
 const icon=file('logo.svg')
 const css=file('design.css')+file('mobile.css')
 const files=['store','sync','icons','model','folio','pages','nav','today']
 const app=files.map(f=>file(f+'.js')).join('\n')
 const vars={MANUAL:'',LOGO:icon,FAVICON:'data:image/svg+xml;base64,'+Buffer.from(icon).toString('base64'),CSS:css,PLAN:file('plan.json'),SEEDS:file('seeds.json'),PRIVATE:'false',CLOUD:'false',SCENE:file('mountains.svg'),RESOURCES:''}
 const fill=s=>s.replace(/%%([A-Z]+)%%/g,(_,k)=>vars[k])
 vars.APP=fill(app)
 new Function(vars.APP)
 return fill(file('shell.html'))
}

write('index.html',compile())
