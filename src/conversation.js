// Resolve requests for a workspace. Do not change the experiment or start a search.
(function (G) {
  'use strict'
  const modules = [
    ['studio', /^(?:自动研究|研究一种植物|植物研究工作台)$/],
    ['find', /^(?:跨物种)?(?:文献|论文)(?:检索|搜索|查询)$/],
    ['mine', /^(?:作物|植物)(?:生长)?建模$/],
    ['assembly', /^(?:(?:跨论文|多论文)(?:模型)?组装|(?:跨论文|多论文)?(?:模型组装|组装模型|方程组装))$/],
    ['choice', /^(?:[摘去]叶决策(?:工作台)?|决策工作台)$/],
    ['plan', /^(?:固定|定期)(?:采样|取样)(?:设计|方案)?$/],
    ['loop', /^(?:逐次|序贯|动态)(?:采样|取样)(?:设计|方案)?$/],
    ['design', /^(?:情景比较|情景对比|情景试验|情景实验|早期[试实]验设计)$/],
    ['sim', /^福白菊(?:的)?(?:生长(?:与碳分配|模拟)?|碳分配|实验|试验|模拟)$/],
    ['audit', /^(?:福白菊的?)?(?:方程检验|方程检查|方程验证|检验方程)$/],
    ['report', /^(?:福白菊的?|文献|模型)?(?:比较|对比)报告$/]
  ]
  const compact = input => String(input??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'')
  function resolve(text, context={}) {
    const s=compact(text).replace(/[。.!?]+$/,'')
    if(!s || s.length>180 || /[<>%]|导出|保存|下载|生成报告|不要|不用|别打开|读数|容限|允许损失|预算|误差|收益门槛|摘不摘|该不该|怎么测|测什么|为什么|来源|证明/.test(s))return null
    const body=s.replace(/^(?:请问|请|帮我|我想|我需要|我要|能否|可以|麻烦|给我|带我|到哪儿|在哪里|在哪儿|在哪|怎么|如何|找到|打开|去(?!叶)|进入|切换到|看一下|看看|查看|使用|做|用|一下|,){0,8}/,'')
      .replace(/(?:有哪些功能|有什么功能|能做什么|在哪里|在哪儿|在哪|怎么进|怎么打开|怎么找|的入口|入口|有什么|有哪些)?(?:呢|吗|吧)?$/,'')
      .replace(/的?(?:工作区|功能|模块|页面|工具|面板|界面|入口)$/,'')
    if(/^(?:文献与建模|文献建模)$/.test(body))return {ids:['studio','find','mine','assembly']}
    if(/^[实试]验与?决策$/.test(body))return {ids:['choice','plan','loop','design','sim']}
    const direct=modules.find(([,re])=>re.test(body))
    if(direct)return {ids:[direct[0]]}
    if(/^(?:查找|搜索|查|搜|检索|找|搜集|查询|检索一下|查一下)[\p{L}\d.'-]{0,65}(?:文献|论文|研究资料)(?:吧)?$/u.test(body)
      || /^(?:查找|搜索|查|搜|检索|找|搜集|查询)(?:文献|论文)[,：:][\p{L}\d.'-]{1,50}$/u.test(body))return {ids:['find']}
    const plant=body.match(/^(?:给|为|对)?(.+?)(?:进行|做)?(?:生长)?建模$/)?.[1]
    if(plant&&['植物','作物','这种植物','这个物种',...(context.names||[]),...Object.values(context.aliases||{}).flat()].some(n=>compact(n)===plant))return {ids:['mine']}
    if(/^(?:组装|组合)(?:跨论文|多篇论文的?|不同论文的?)?模型$/.test(body))return {ids:['assembly']}
    return null
  }
  // A literature query may name a crop outside the current trial catalogue.
  function subject(input,context={}){
    const raw=String(input??'').normalize('NFKC').trim().replace(/[。.!?]+$/,'')
    const plant=raw.match(/(?:查找|搜索|查|搜|检索|找|搜集|查询)(?:一下|一些|一篇)?\s*(.+?)\s*(?:相关的?|的)?(?:文献|论文|研究资料)(?:吧)?$/)?.[1]||
      raw.match(/(?:文献|论文)[:,]\s*(.+)$/)?.[1]
    if(!plant)return ''
    const name=plant.trim()
    const alias=Object.entries(context.aliases||{}).find(([,aliases])=>aliases?.some?.(a=>compact(a)===compact(name)))
    if(alias)return alias[0]
    if((context.names||[]).includes(name))return name
    if(/(的|有关|相关|文献|论文|光合|处理|因素|影响|条件|成分|目标|同类|其他|关于|一些|这个|这种|哪些|什么|资料|生长|胁迫|摘叶|一下)/.test(name))return ''
    return /^(?:\p{Script=Han}{2,9}|[A-Za-z][A-Za-z.' -]{1,64})$/u.test(name)?name:''
  }
  G.LeafEntry={resolve,subject}
})(globalThis)
// @next-script
(function(G){
'use strict'
const $=id=>document.getElementById('tc'+id),host=document.getElementById('chat')
const P=G.LeafTalkParse,V=G.LeafView,A=G.LeafTalkAI,{esc,grid,fold}=V
const api=G.LeafTalk.create({source:{db:G.weaveInput.db,trials:G.weaveInput.trials.concat(G.designExtra)},fields:G.fieldProjects,protocol:G.choiceCfg,legacy:G.talkLegacy,fieldEval:G.fieldEval})
const icons={
 film:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4Z',
 up:'M12 20V4m-7 7 7-7 7 7',down:'m6 9 6 6 6-6',plus:'M12 5v14M5 12h14',close:'m5 5 14 14M19 5 5 19',
 clip:'m20 11-8 8a5.7 5.7 0 1 1-8-8l8-8a4 4 0 0 1 5.7 5.7l-8 8a2 2 0 0 1-2.8-2.8l7-7',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',open:'M8 16 20 4M10 4h10v10M6 6H4v14h14v-2',
 plant:'M12 22V10Q6 7 12 2Q18 7 12 10M12 19Q2 19 2 9Q12 11 12 19M12 19Q22 19 22 9Q12 11 12 19M7 14l5 5 5-5',
 compare:'M4 6h11l-3-3M20 18H9l3 3M19 4v9M5 11v9M11 10v4',
 why:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M8 8a2 2 0 1 1 3 2l-1 1M10 14h.01',
 field:'M4 4h16v16H4zM4 9h16M10 9v11M4 14h16',tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
}
const svg=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'
host.querySelectorAll('[data-tico]').forEach(n=>n.innerHTML=svg(n.dataset.tico))
const navTop=document.querySelector('header')
function adjustNav(){host.style.setProperty('--tc-nav',getComputedStyle(navTop).position==='sticky'?navTop.offsetHeight+'px':'0px')}
adjustNav();new ResizeObserver(adjustNav).observe(navTop)
let s=api.make(),stack=[],log=[],busy=false,cloud=false,composing=false
const text=html=>{const b=document.createElement('div');b.innerHTML=html;return b.textContent}
const scroll=(target=null)=>{
 if(host.hidden)return
 requestAnimationFrame(()=>{
  if(target&&target.getBoundingClientRect().height>innerHeight-$('Dock').offsetHeight-75-document.querySelector('header').offsetHeight)target.scrollIntoView({block:'start'})
  else window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})
 })
}
function refresh(){
 const input=$('Input')
 input.style.height='auto';input.style.height=Math.min(154,Math.max(input.scrollHeight,log.length?35:64))+'px'
 $('Send').disabled=busy||!input.value.trim()
}
function indicator(){
 const active=!!log.length
 host.classList.toggle('chatting',active)
 $('Save').hidden=$('New').hidden=!active
 $('Name').textContent=s.r?s.name+' · '+V.stageTitle(s.p,s.level)+' · 容限 '+s.delta+(s.budget==null?'':' · 预算 '+s.budget):'实验条件'
 $('Context').title=s.r?api.describe(s):'选择植物与实验条件'
 $('Input').placeholder=cloud?'请解释刚才的计算依据…':active?(s.r?'继续追问，或说“把容限改为 5”':'继续提问，或查找其他研究工具…'):'比如，大豆在摘叶前，至少测什么才够？'
 $('Input').rows=active?1:2
 $('ModeLabel').textContent=cloud?'单次 AI 答疑':'本地计算'
 $('Mode').setAttribute('aria-pressed',String(cloud))
 $('Privacy').textContent=cloud?'下一条会发送问题、当前摘要和最近三轮文字给 OpenAI，可能计费。':'对话仅保留在本页，刷新前可保存。模拟结果仅供研究。'
 refresh()
}
function waiting(on,word){
 busy=on
 for(const key of ['Context','Save','New','Add','Mode'])$(key).disabled=on
 $('Wait').hidden=!on
 $('Wait').querySelector('span').textContent=word||''
 refresh()
}
function chat(q,html,caption='',model=''){
 const node=document.createElement('article')
 node.className='tc-turn'
 node.style.scrollMarginTop='calc(var(--tc-nav, 73px) + 65px)'
 node.innerHTML=`<div class="tc-me"><div>${esc(q)}</div></div><div class="tc-bot"><div class="tc-avatar"><span data-tico="plant">${svg('plant')}</span></div><div class="tc-reply"><div class="tc-by"><b>植序</b><span>${esc(model||'本地计算')}</span>${caption?'<details class="tc-caption"><summary>'+esc(caption.split(' · ').filter((v,i)=>[0,1,4].includes(i)||i===6&&v!=='预算 不限').join(' · '))+'</summary><small>'+esc(caption)+'</small></details>':''}</div><div class="tc-answer dc">${html}</div><div class="tc-ops"></div></div></div>`
 $('Thread').append(node)
 log.push({q,html,caption,model})
 return node
}
const action=(code,icon,t)=>`<button data-do="${code}"><span data-tico="${icon}">${svg(icon)}</span>${t}</button>`
function options(intent,node){
 $('Thread').querySelectorAll('.tc-ops').forEach(x=>x.replaceChildren())
 const ops=node?.querySelector('.tc-ops')
 if(ops&&s.r&&intent!=='unknown'&&intent!=='navigate')ops.innerHTML=action('board','open','在工作台查看')+action('report','export','报告')+action('cert','export','计算数据')
 let prompts=[]
 if(intent==='navigate')prompts=['文献与建模','实验与决策',s.r?'当前条件':'大豆最少测什么？']
 else if(intent==='unknown'||!s.r)prompts=['大豆最少测什么？','比较大豆和鹰嘴豆','怎么看田间实测？']
 else if(s.measurements)prompts=['清空读数','为什么？','查看证据']
 else if(s.kind==='field')prompts=['查看证据','为什么？','切换到机理模拟']
 else if(G.LeafResearch.isFlower(s.p))prompts=['为什么不能只测叶干重？','怎么设计对照试验？','这个损失是什么意思？','数学证明']
 else if(s.kind==='external')prompts=['为什么？',s.r.full.cost===null?'回放共同读数':'载入情景示例','查看证据']
 else if(s.r.full.cost===null)prompts=['为什么不够？','回放共同读数','允许测到收获','允许损失改为 5 个百分点']
 else prompts=['为什么？','本批摘叶前呢？','查看田间实测','比较两种作物']
 if(!G.LeafResearch.isFlower(s.p||{})&&(intent==='why'||intent==='proof'||intent==='source'))prompts=s.kind==='simulation'?['误差减半','允许损失改为 5 个百分点','比较两种作物']:['查看证据','当前条件']
 if(stack.length)prompts.push('回到上一步')
 $('Next').innerHTML=[...new Set(prompts)].map(x=>`<button data-ask="${esc(x)}">${esc(x)}</button>`).join('')
 $('Next').scrollLeft=0
}
function download(title,str,mime='text/html'){
 const el=document.createElement('a'),u=URL.createObjectURL(new Blob([str],{type:mime+';charset=utf-8'}))
 el.href=u;el.download=('植序-'+title).replace(/[\\/:*?"<>|]/g,'-')
 el.click();setTimeout(()=>URL.revokeObjectURL(u),15000)
}
function file(type){
 if(type==='all'){
  const html=log.map(x=>'<section><h3>'+esc(x.q)+'</h3><p>'+esc((x.model||'本地计算')+'　'+x.caption)+'</p>'+(x.model==='研究导航'?'<p>'+esc(text(x.html).replaceAll('↗','　'))+'</p>':x.html)+'</section>').join('')
  download('研究对话.html',V.html('研究对话',html,G.choiceStyle));return
 }
 if(!s.r)return
 if(type==='board'){G.LeafTalkBoard.push(s);return}
 if(type==='cert'){
  const r=s.r
  download(s.trial+'-L'+s.level+'-证书.json',JSON.stringify({project:s.p,claim:r.full,bound:r.bound,budget:s.budget,initial:r.initial,challenge:r.challenge,grid:r.grid},null,2),'application/json')
 }else{
  const html='<p>'+esc(api.describe(s))+'</p>'+api.responds(s,'plan')+'<h2>计算依据</h2>'+V.details(s.d,s.k)
  download(s.trial+'-L'+s.level+'-报告.html',V.html(s.p.title,html,G.choiceStyle))
 }
}
const help=()=>'<p>可以直接问“摘叶前最少测什么”，接着说“允许损失改为 5”“换成鹰嘴豆呢”或“为什么”。也可以说“查大豆文献”“打开跨论文组装”或“逐次采样在哪”。也可以指定“只看田间实测”。</p><p>上方能设置实验条件，输入框旁的回形针可导入研究数据或情景表。完整版在本机启动服务后，还可选择单次 AI 答疑。</p>'
function accept(t){
 if(s.r&&t!==s&&(t.d!==s.d||t.k!==s.k||s.budget!==t.budget||s.measurements!==t.measurements||s.lastEdit!==t.lastEdit)){
  stack.push(s);if(stack.length>12)stack.shift()
 }
 s=t
}
function execute(cmd,q){
 const intent=cmd.intent
 if(cmd.prompt||intent==='unknown')return {html:'<p>'+esc(cmd.prompt||'请补充希望测量的内容。')+'</p>',intent:'unknown'}
 if(intent==='greeting'||intent==='help')return {html:help(),intent}
 if(intent==='undo'){
  if(!stack.length)return {html:'<p>还没有可以撤销的条件变化。</p>',intent}
  s=stack.pop()
 }else if(intent==='reset'){
  accept(api.update(api.make()))
 }else if(intent==='compare'){
  const plants=cmd.species?.slice()||[],which=cmd.kind||s.kind
  if(plants.length<2){
   const all=api.names(s,which)
   if(!plants.length&&all.includes(s.name))plants.push(s.name)
   for(const name of all)if(!plants.includes(name)&&plants.length<2)plants.push(name)
  }
  if(plants.length<2)throw Error('当前项目只有一种作物。切换机理模拟或田间数据后可以比较两种作物。')
  const values=plants.map(n=>api.update(s,{...cmd,trial:cmd.species?.[0]===n?cmd.trial:undefined},n))
  accept(values[0]);return {html:api.compare(values),intent}
 }else{
  accept(api.update(s,cmd))
 }
 let html=intent==='settings'?'<p>'+esc(api.describe(s))+'</p>':api.responds(s,intent)
 if(intent==='undo')html='<p>已恢复上一步条件。</p>'+html
 if(intent==='reset')html='<p>已恢复默认实验条件。</p>'+html
 if(intent==='report'){file('report');html='<p>已生成当前试验的 HTML 报告，内含观测方案、假设和数学核验过程。完整交谈记录可用上方“保存对话”另存。</p>'+html}
 if(intent==='proof'&&/下载|导出|保存/.test(q)){file('cert');html='<p>已导出当前窗口的 JSON 核验证书。</p>'+html}
 return {html,intent}
}
async function submit(q,override=null,custom=null){
 if(busy||!q.trim())return
 if(/sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{12,}|bearer\s+\S{8,}/i.test(q)){
  q='已隐藏疑似凭据';override={intent:'unknown',prompt:'请不要在对话框填写密钥。凭据请在本机启动窗口中配置。'}
  cloud=false
 }
 const ai=cloud&&!override&&!custom
 cloud=false
 $('Input').value='';$('Next').replaceChildren()
 waiting(true,ai?'正在请求 AI 答疑…':'正在核对条件和观测方案…')
 if(!log.length){host.classList.add('chatting');$('Input').rows=1}
 scroll();await new Promise(ok=>setTimeout(ok,25))
 let msg,intent,model=''
 try{
  if(ai){
   const summary=s.r?api.describe(s)+'。'+text(api.responds(s,'plan')).slice(0,1600)+'。'+text(api.responds(s,'why')).slice(0,2600):'尚未运行试验。用户可用本地计算模式开始研究。'
   const history=log.slice(-3).map(x=>(x.q+'　'+x.caption+'　'+text(x.html)).slice(0,2100))
   const answer=await A.ask({question:q,summary,history})
   msg='<p class="tc-text">'+esc(answer.text)+'</p>';model='AI 答疑 · '+answer.model;intent='ai'
  }else if(custom){
   const next=custom()
   accept(next);msg=api.responds(s,'plan');intent='plan'
  }else{
   const ctx=api.context(s),link=!override&&G.LeafEntry.resolve(q,ctx)
   if(link){
    const plant=link.ids.length===1&&link.ids[0]==='find'?G.LeafEntry.subject(q,ctx):''
    msg=G.PlantSections.guide(link.ids,plant,/文献/.test(q))
    intent='navigate';model='研究导航'
   }else{
    const result=execute(override||P.parse(q,ctx),q)
    msg=result.html;intent=result.intent
   }
  }
 }catch(e){intent='unknown';msg='<p>'+esc(e.message)+'</p><p class="tc-note">保留上次成功的计算条件。</p>'}
 const node=chat(q,msg,s.r&&intent!=='navigate'?api.describe(s):'',model)
 options(intent,node);waiting(false);indicator()
 if(innerWidth>760&&!host.hidden)$('Input').focus({preventScroll:true})
 scroll(node)
}
function select(id,rows,value){
 const el=$(id);el.replaceChildren(...rows.map(([key,label])=>new Option(label,key)))
 if(rows.some(([k])=>k===value))el.value=value
 el.disabled=rows.length<=1
}
function presets(from){
 const kind=$('Kind').value
 if(from!=='trial')select('Plant',api.names(s,kind).map(x=>[x,x]),from==='plant'?$('Plant').value:s.name)
 const plant=$('Plant').value,rows=api.list(s,kind,plant)
 if(from!=='trial')select('Trial',rows.map(t=>[t.id,(t.title||t.id)+' · '+t.id]),s.trial)
 const row=rows.find(t=>t.id===$('Trial').value)
 const sim=kind==='simulation'
 const levels=sim?[0,1,2,3]:[...new Set([0,...(row?.items||[]).map(x=>x.level)])].sort()
 const level=kind===s.kind&&levels.includes(s.level)?s.level:levels.at(-1)
 select('Level',levels.map(i=>[i,V.stageTitle({kind},i)]),level)
 $('AmountBox').hidden=$('RiskBox').hidden=!sim
 $('Amount').disabled=!sim;$('Amount').required=sim
 if(from==='kind'&&(kind==='external'||s.kind==='external')){
  $('Delta').value=kind==='external'?row.delta:G.choiceCfg.delta;$('Hurdle').value=kind==='external'?row.hurdle:G.choiceCfg.hurdle
 }
}
$('Context').onclick=()=>{
 const kinds=['simulation','field',...(s.external?['external']:[])]
 select('Kind',kinds.map(k=>[k,api.modeName(k)]),s.kind)
 $('Delta').value=s.delta;$('Hurdle').value=s.hurdle;$('Budget').value=s.budget??'';$('Scale').value=s.scale
 $('Amount').value=G.LeafGeneration.round(s.cfg.amount*100);$('Risk').checked=s.stress
 presets('start');$('Options').showModal()
}
$('Kind').onchange=()=>presets('kind');$('Plant').onchange=()=>presets('plant');$('Trial').onchange=()=>presets('trial')
$('Editor').onsubmit=e=>{
 e.preventDefault()
 const cmd={intent:'plan',kind:$('Kind').value,species:[$('Plant').value],trial:$('Trial').value,level:+$('Level').value,delta:+$('Delta').value,hurdle:+$('Hurdle').value,budget:$('Budget').value===''?null:+$('Budget').value,scale:+$('Scale').value}
 if(cmd.kind==='simulation'){cmd.amount=G.LeafGeneration.round(+$('Amount').value/100);cmd.stress=$('Risk').checked}
 $('Options').close();submit('按选定的实验条件重新计算',cmd)
}
$('Defaults').onclick=()=>{$('Options').close();submit('恢复默认条件',{intent:'reset'})}
$('Add').onclick=()=>$('File').click()
$('File').onchange=async()=>{
 const f=$('File').files[0];if(!f)return
 $('File').value=''
 try{
  if(f.size>10000000)throw Error('请选择 10 MB 内的项目文件。')
  const raw=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
  await submit('导入项目 · '+f.name,null,()=>api.external(s,raw))
 }catch(e){submit('导入项目',{intent:'unknown',prompt:e.message})}
}
$('Mode').onclick=()=>{
 $('Cloud').disabled=!A.ready()
 $('CloudText').textContent='使用 '+A.model()+' 解释当前结果。本次问题、计算摘要和最近三轮文字将发给 OpenAI，可能产生费用。答疑不会变更条件。'
 $('ApiInfo').textContent=A.ready()?'下一条答疑结束后自动切回本地计算。':'本页使用浏览器内置计算。可从 GitHub 下载项目，在本机启动可选服务。'
 $('ModelBox').showModal()
}
for(const id of ['Local','Cloud'])$(id).onclick=()=>{cloud=id==='Cloud';$('ModelBox').close();indicator();$('Input').focus()}
host.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close())
$('New').onclick=()=>$('Confirm').showModal()
$('Save').onclick=$('Keep').onclick=()=>file('all')
$('Restart').onclick=()=>{
 $('Confirm').close();log=[];s=api.make();stack=[];cloud=false
 $('Thread').replaceChildren();$('Next').replaceChildren();$('Input').value='';indicator();window.scrollTo(0,0);$('Input').focus()
}
host.addEventListener('click',e=>{
 const a=e.target.closest('[data-ask],[data-do]')
 if(!a||busy)return
 if(a.dataset.ask){cloud=false;submit(a.dataset.ask)}
 else try{file(a.dataset.do)}catch(err){submit('打开工作台',{intent:'unknown',prompt:err.message})}
})
$('Input').oninput=refresh
$('Input').oncompositionstart=()=>{composing=true}
$('Input').oncompositionend=()=>{composing=false;refresh()}
$('Input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!composing&&e.keyCode!==229){e.preventDefault();$('Form').requestSubmit()}}
$('Form').onsubmit=e=>{e.preventDefault();submit($('Input').value.trim())}
G.fromDecision=state=>{
 if(busy)throw Error('请等待本轮回答完成。')
 cloud=false
 location.hash='chat';submit('从摘叶决策工作台继续分析',null,()=>({...state,external:state.external||s.external}))
}
window.addEventListener('hashchange',()=>{if(location.hash==='#chat'&&log.length)scroll()})
indicator()
})(window)
