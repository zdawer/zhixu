if(location.hostname==='127.0.0.1' && document.querySelector('meta[name=plant-session]'))document.documentElement.classList.add('has-local-proxy');
(function(G){
'use strict'
// Each original fragment identifies one page. Both the header and the dialogue use this directory.
const groups=[
 {id:'home',label:'研究对话',pages:['chat']},
 {id:'models',label:'文献与建模',pages:['studio','find','mine','assembly']},
 {id:'trials',label:'实验与决策',pages:['choice','plan','loop','design','sim']}
]
const page={
 chat:['研究对话','提问、修改实验条件、解释结果或录入读数。'],
 studio:['自动研究','从一种植物出发，检索论文、提取方程并比较模型。'],
 find:['文献检索','按植物、目标器官和成分查找文献，查看证据与参数缺口。'],
 mine:['作物建模','用本地资料或导入的论文构建生长模型，比较不同品种和环境。'],
 assembly:['跨论文组装','将不同论文的物候、光合和碳分配方程组合起来，核对单位与碳收支。'],
 choice:['摘叶决策','设定可接受的损失，寻找成本最低的观测方案并检验摘叶决策。'],
 plan:['固定采样','一次排好整个试验的测量时间与器官，再比较不同方案。'],
 loop:['逐次采样','每次测量后更新模型，决定下一次测什么。'],
 design:['情景比较','比较处理情景、分析冲突，或在不同观测方案下回放试验。'],
 sim:['福白菊实验','模拟福白菊生长、碳分配与绿原酸积累，比较摘叶与不摘叶。'],
 audit:['方程检验','检查福白菊实验的方程、参数、量纲和碳收支。'],
 report:['比较报告','查看福白菊模拟或当前文献检索的模型比较报告。']
}
const where=id=>groups.find(g=>g.pages.includes(id))
const sub=(id,more)=>id==='audit'?'sim':id==='report'?(more==='refs'?'find':'sim'):id
const link=(id)=>`<a href="#${id}" data-zy-page="${id}" title="${page[id][1]}">${page[id][0]}</a>`
const directory=()=>groups.map(g=>`<a href="#${g.pages[0]}" data-zy-group="${g.id}">${g.label}</a>`).join('')
const tabs=()=>groups.slice(1).map(g=>`<div role="navigation" aria-label="${g.label}" data-zy-tabs="${g.id}" hidden>${g.pages.map(link).join('')}</div>`).join('')
function title(id,kind){
 return id==='report'?(kind==='refs'?'文献比较报告':'福白菊比较报告'):page[id][0]
}
function setup(){
 const doc=G.document,$=id=>doc.getElementById(id)
 const settings=$('zySettings'),details=settings.querySelector('summary'),related=$('zyRelated')
 const getUse=()=>$('zyUse')
 const top=[...doc.querySelectorAll('[data-zy-group]')],strips=[...doc.querySelectorAll('[data-zy-tabs]')]
 const select=(raw,kind)=>{
  const id=Object.hasOwn(page,raw)?raw:'chat',section=sub(id,kind),g=where(section)
  settings.open=false
  if(getUse())getUse().open=false
  $('zySections').hidden=g.id==='home'
  for(const el of top){
   const active=g.id===el.dataset.zyGroup
   el.classList.toggle('active',active)
   if(active){
    el.setAttribute('aria-current',id==='chat'?'page':'location')
    el.setAttribute('href','#'+section)
   }else el.removeAttribute('aria-current')
  }
  for(const strip of strips){
   const active=strip.dataset.zyTabs===g.id
   strip.hidden=!active
   if(!active)continue
   for(const el of strip.querySelectorAll('a')){
    const current=el.dataset.zyPage===section
    if(current)el.setAttribute('aria-current',id===section?'page':'location')
    else el.removeAttribute('aria-current')
   }
  }
  const sim=section==='sim',found=section==='find'
  related.hidden=!sim&&!found
  $('zyReport').hidden=!sim&&!found||id==='report'
  $('zyReport').dataset.open=found?'refs':'trial'
  $('zyReport').textContent=found?'文献比较报告':'模型比较报告'
  $('zyAudit').hidden=!sim||id==='audit'
  $('zyBack').hidden=id!=='report'&&id!=='audit'
  $('zyBack').href='#'+section
  $('zyBack').textContent='返回'+page[section][0]
  $('zyData').hidden=!['sim','find','audit','report'].includes(id)
  doc.title='植序 · '+title(id,kind)
 }
 settings.addEventListener('click',e=>{if(e.target.closest('button'))settings.open=false})
 doc.addEventListener('click',e=>{
  if(!settings.contains(e.target))settings.open=false
  const use=getUse()
  if(use&&(!use.contains(e.target)||e.target.closest('button')))use.open=false
  const repeat=e.target.closest('#zyTop a,#zySections a,.brand')
  if(repeat?.hash===G.location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   e.preventDefault()
   if(repeat.hash==='#chat'&&$('tcThread')?.children.length)$('tcInput').focus()
   else G.scrollTo(0,0)
  }
 })
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&getUse()?.open){getUse().open=false;getUse().querySelector('summary').focus()}
  if(e.key==='Escape'&&settings.open){settings.open=false;details.focus()}})
 settings.addEventListener('focusout',e=>{if(e.relatedTarget&&!settings.contains(e.relatedTarget))settings.open=false})
 return select
}
function help(desc={}){
 return groups.map(g=>'<details class="zy-help"><summary>'+g.label+'</summary>'+g.pages.map(id=>(g.pages.length>1?'<h3>'+page[id][0]+'</h3>':'')+(desc[id]||'<p>'+page[id][1]+'</p>')).join('')+'</details>').join('')
}
function guide(ids,plant,refs){
 const useful=ids.filter(x=>Object.hasOwn(page,x))
 if(!useful.length)return ''
 const info=useful.map(id=>{
  const ref=id==='report'&&refs
  const find=id==='find'&&plant
  const say=find?'可按器官或成分继续筛选，也可以联网补充题录。':ref?'打开当前文献检索的比较报告。':page[id][1]
  const attr=id==='report'?' data-open="'+(ref?'refs':'trial')+'"':find?' data-zy-plant="'+G.LeafView.esc(plant)+'"':''
  return `<a href="#${id}"${attr}><strong>${title(id,refs?'refs':'trial')} <span aria-hidden="true">↗</span></strong><span>${say}</span></a>`
 }).join('')
 const owner=where(sub(useful[0],refs?'refs':'trial'))
 const intro=useful.length>1?'「'+owner.label+'」包括以下研究任务。':useful[0]==='find'&&plant?'点击下方入口，先查找'+G.LeafView.esc(plant)+'的本地文献。':'在「'+owner.label+'」中打开这项工具。'
 return '<p>'+intro+'</p><div class="zy-guide">'+info+'</div>'
}
const select=G.document?setup():null
G.PlantSections={groups,page,where,directory,tabs,select,help,guide}
})(globalThis)
