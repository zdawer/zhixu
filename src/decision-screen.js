(function(G){
'use strict'
const $=id=>document.getElementById('dc'+id),L=G.LeafGeneration,V=G.LeafView,R=G.Robust,D=G.DecisionPipeline
const {esc,grid,fold}=V
const builtin={db:G.weaveInput.db,trials:G.weaveInput.trials.concat(G.designExtra)}
let source=builtin,external=null,cfg=G.choiceCfg,raw=null,d=null,k=0,budget=null,loaded=false,seq=0,reading='',dirty=false
const msg=x=>$('Status').textContent=x
const pick=(id,rows,selected)=>{
 const t=$(id);t.replaceChildren(...rows.map(([v,s])=>new Option(s,v)))
 if(rows.some(([v])=>v===selected))t.value=selected
 t.disabled=rows.length<=1
}
const mode=()=>$('Mode').value,name=()=>$('Species').value,id=()=>$('Trial').value
const save=(title,s,format='application/json')=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([s],{type:format+';charset=utf-8'}))
 a.href=url;a.download=('植序-'+(raw?.id||'自定义')+'-'+title).replace(/[\\/:*?"<>|]/g,'-')
 a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function restrict(disabled){for(const key of ['Cert','Report'])$(key).disabled=disabled}
function trials(which){
 const rows=mode()==='external'?[external]:mode()==='field'?G.fieldProjects.filter(x=>x.name===name()):D.group(source,name()).slice(1)
 pick('Trial',rows.map(x=>[x.id,x.title?.replace(name()+' · ','')||x.id]),which)
}
function init(plant,which){
 const sim=mode()==='simulation'
 const names=sim?source.db.plants.map(x=>x.label):mode()==='field'?[...new Set(G.fieldProjects.map(p=>p.name))]:[external.name]
 pick('Species',names.map(x=>[x,x]),plant);trials(which)
 $('Mech').hidden=$('RiskLabel').hidden=!sim
}
function number(el,empty=false){
 if(!el.value.trim()&&empty&&!el.validity.badInput)return null
 if(!el.value.trim()||!el.validity.valid||!Number.isFinite(el.valueAsNumber))throw Error('请填写有效数字并检查最小值。')
 return el.valueAsNumber
}
function config(p){
 $('Delta').value=p.delta;$('Hurdle').value=p.hurdle;$('Scale').value=1;$('Budget').value=''
 $('Risk').checked=true;$('Cfg').value=JSON.stringify(cfg,null,2)
 $('Items').innerHTML=p.items.map((x,i)=>`<label><input type="checkbox" id="dcUse${i}" checked><span>${esc(x.label)}</span><input aria-label="${esc(x.label)}成本" type="number" id="dcPrice${i}" step="1" min="1" value="${x.cost}"></label>`).join('')||'<p>无测项，检验能否直接决策。</p>'
}
function run(fresh,preferred){
 const job=++seq
 loaded=true;dirty=false;d=null;restrict(true);$('Body').replaceChildren()
 msg('正在检查决策冲突、反例和最低成本…')
 if(fresh){raw=null;$('Items').replaceChildren()}
 setTimeout(()=>{
  if(job!==seq)return
  try{
   if(fresh){
    if(mode()==='simulation'){
     if(!id())throw Error('请提供一个校准试验及另一个目标环境。')
     raw=L.grow(L.species(source,name(),id()),cfg)
    }else raw=mode()==='field'?G.fieldProjects.find(x=>x.id===id()):external
    config(raw)
   }
   if(!raw)throw Error('请先选择有效的试验或恢复默认设置。')
   const costs=raw.items.map((_,i)=>number($('Price'+i))),allowed=raw.items.flatMap((_,i)=>$('Use'+i).checked?[i]:[])
   budget=number($('Budget'),true)
   const p=L.settings(raw,{costs,allowed,hurdle:number($('Hurdle')),delta:number($('Delta')),scale:number($('Scale'))})
   d=D.run(p,mode()==='simulation'&&$('Risk').checked)
   k=preferred==null?d.stages.length-1:d.levels.indexOf(preferred)
   if(k<0)k=d.stages.length-1
   msg('');restrict(false);render()
  }catch(e){msg(e.message+' 可更换试验或在“决策条件与新物种”中调整设置。')}
 },20)
}
function entry(p,r){
 const xs=r.status==='optimal'?r.indices:p.items.map((_,i)=>i)
 if(!xs.length)return '<div class="dc-eval">'+V.answer(p,R.infer(p,[],[]))+'</div>'
 return fold('录入读数，判断摘不摘叶',`<p>${r.status==='optimal'?'可先填入已取得的选中读数。':'不能保证每次都有解，某些具体读数仍可能足够。'}未测项请留空。变化按处理相对对照的百分数填写，输入 3 表示增加 3%。籽粒占比填两组比例之差的百分点数。</p><div class="dc-edit">${xs.map(i=>`<label>${esc(p.items[i].label)} · ${esc(p.items[i].unit)}<input type="number" step="any" data-reading="${i}" placeholder="留空表示未测"></label>`).join('')}</div><div class="wv-buttons"><button class="dc-action" id="dcJudge">按读数判断</button><button id="dcDemo">${r.status==='impossible'?'回放共同读数':'载入情景示例'}</button><button id="dcClear">清空</button></div><div id="dcDecision" class="dc-eval" aria-live="polite"></div>`)
}
function bind(p,r){
 if(!$('Judge'))return
 const xs=[...document.querySelectorAll('#choice [data-reading]')]
 const clear=()=>{reading='';$('Decision').replaceChildren()}
 const judge=demo=>{
  clear()
  try{
   const ii=[],ys=[]
   for(const el of xs){const v=number(el,true);if(v===null)continue;ii.push(+el.dataset.reading);ys.push(v)}
   const result=R.infer(p,ii,ys)
   reading='<p>'+esc(demo?'示例回放，未使用用户实测。':'手动读数，未进行来源校验。')+'</p>'+V.answer(p,result)+grid(['测项','读数','单位'],ii.map((i,j)=>[p.items[i].label,ys[j],p.items[i].unit]))
   $('Decision').innerHTML=reading
  }catch(e){$('Decision').textContent=e.message}
 }
 $('Judge').onclick=()=>judge(false)
 $('Clear').onclick=()=>{xs.forEach(x=>x.value='');clear()}
 xs.forEach(x=>x.oninput=clear)
 $('Demo').onclick=()=>{
  xs.forEach((x,i)=>{x.value=r.status==='optimal'?p.scenarios[0].values[+x.dataset.reading]:r.witness.rows[i].y})
  judge(true)
 }
}
function budgetText(r){
 if(budget==null)return ''
 return '<div class="dc-eval">预算 '+budget+'　·　'+(r.cost===null?'当前的观测种类无法保证判定，提高预算也无济于事。':r.cost>budget?'预算还差 '+(r.cost-budget)+' 个成本单位，没有满足容限的预算内固定方案。':'预算内可行，余量 '+(budget-r.cost)+'。')+'</div>'
}
const held=r=>r.p.kind==='field'?V.held(r.p,G.fieldEval(r.p)):''
function render(){
 reading=''
 const r=d.stages[k],p=r.p
 $('Body').innerHTML=V.head(d,k,true)+budgetText(r.full)+(p.kind==='field'?fold('留出检验与实际决策覆盖',held(r),true):'')+entry(p,r.full)+V.details(d,k)
 for(const btn of document.querySelectorAll('#choice [data-level]'))btn.onclick=()=>{k=+btn.dataset.level;render()}
 bind(p,r.full)
}
function template(){
 return {type:'LeafDecision/1',kind:'external',id:'example',name:'新物种',title:'自定义两行动实验',treatment:'请替换处理时间和强度',unit:'百分点',actions:['不摘叶','摘叶'],delta:1,hurdle:0,note:'仅测试格式，示例为人工数据。level 0 处理前，1 至 3 为依次开放的先导指标。',items:[
 {id:'x',level:0,label:'处理前指标',unit:'g/m²',eps:1,batch:'x',bias:0,cost:2},
 {id:'y',level:1,label:'先导差异',unit:'百分点',eps:0.5,batch:'y',bias:0,cost:4}],
 scenarios:[{id:'A',initial:true,gain:4,values:[5,2]},{id:'B',initial:true,gain:-2,values:[10,-6]},{id:'C',initial:false,gain:-4,values:[5,-3]}]}
}
function use(x,plant){
 if(x?.schema==='trial-design-1')x=D.legacy(x)
 if(x?.project?.type==='LeafDecision/1')x=x.project
 if(x.type==='LeafDecision/1'){
  external=D.validate({...x,kind:'external'})
  if(!$('Mode').querySelector('option[value="external"]'))$('Mode').add(new Option('外部情景','external'))
  $('Mode').value='external'
 }else{
  if(!Array.isArray(x.db?.plants)||!x.db.plants.length||!x.db.plants.every(v=>typeof v.label==='string'&&Array.isArray(v.names))||!Array.isArray(x.trials))throw Error('未识别的 JSON 项目。')
  source=x;$('Mode').value='simulation';cfg=G.choiceCfg
 }
 init(plant);run(true)
}
$('Report').onclick=()=>{
 const r=d.stages[k]
 save('决策报告.html',V.html(r.p.title,V.head(d,k,false)+budgetText(r.full)+held(r)+reading+V.details(d,k,true),G.choiceStyle),'text/html')
}
$('Cert').onclick=()=>{const r=d.stages[k];save('窗口'+r.level+'-证书.json',JSON.stringify({project:r.p,claim:r.full,bound:r.bound,budget,initial:r.initial,challenge:r.challenge,grid:r.grid},null,2))}
$('Template').onclick=()=>save('模板.json',JSON.stringify(template(),null,2))
$('Raw').onclick=()=>{if(raw)save('初始及机制扩展情景.json',JSON.stringify(raw,null,2));else msg('请先选择可计算的试验。')}
$('Import').onclick=()=>$('Input').click()
$('Input').onchange=async()=>{
 try{
  const f=$('Input').files[0]
  if(!f)return
  if(f.size>1e7)throw Error('文件超出 10 MB。')
  use(JSON.parse((await f.text()).replace(/^\uFEFF/,'')))
 }catch(e){msg('未能导入。'+e.message)}
 finally{$('Input').value=''}
}
$('Settings').addEventListener('input',e=>{
 if(e.target.type==='file')return
 dirty=true;restrict(true);msg(e.target===$('Cfg')?'模拟配置已修改，请重新生成情景。':'当前仍显示上次结果。请按条件重算。')
})
$('Regenerate').onclick=()=>{
 try{cfg=JSON.parse($('Cfg').value);run(true)}catch(e){msg('模拟配置格式无效。'+e.message)}
}
$('Mode').onchange=()=>{init(name());run(true)}
$('Species').onchange=()=>{trials();run(true)}
$('Trial').onchange=()=>run(true)
$('Apply').onclick=()=>run(false,d?.stages[k].level)
$('Reset').onclick=()=>{cfg=G.choiceCfg;run(true)}
$('Default').onclick=()=>use(builtin)

// This code sits inside the existing decision board closure. Reuse its solved data without rerunning a different project.
G.LeafTalkBoard={
 get(){
  if(!raw||!d||dirty)throw Error('请先在摘叶决策中完成计算，再继续对话。')
  const filter={costs:raw.items.map((_,i)=>number($('Price'+i))),allowed:raw.items.flatMap((_,i)=>$('Use'+i).checked?[i]:[])}
  const r=d.stages[k],p=r.p
  const q={cfg,source,external,kind:mode(),name:name(),trial:id(),raw,d,k,budget,filter,level:r.level,delta:p.delta,hurdle:p.hurdle,scale:number($('Scale')),stress:$('Risk').checked,p,r,measurements:null,lastEdit:null}
  if(reading){
   const inputs=[...document.querySelectorAll('#choice [data-reading]')].filter(x=>x.value.trim())
   const indices=inputs.map(x=>+x.dataset.reading),values=inputs.map(x=>number(x))
   q.measurements={demo:reading.includes('示例回放'),indices,values,result:R.infer(p,indices,values)}
  }
  return q
 },
 push(q){
  if(dirty)throw Error('摘叶决策页还有未应用的修改。请先在该页完成重算，再打开这组条件。')
  ++seq;loaded=true
  cfg=q.cfg;source=q.source;external=q.external
  const old=$('Mode').querySelector('option[value="external"]')
  if(external&&!old)$('Mode').add(new Option('外部情景','external'))
  if(!external&&old)old.remove()
  $('Mode').value=q.kind;init(q.name,q.trial)
  raw=q.raw;d=q.d;k=q.k;budget=q.budget;config(raw)
  $('Budget').value=q.budget??'';$('Delta').value=q.delta;$('Hurdle').value=q.hurdle;$('Scale').value=q.scale;$('Risk').checked=q.stress
  if(q.filter)raw.items.forEach((x,i)=>{$('Use'+i).checked=q.filter.allowed.includes(i);$('Price'+i).value=q.filter.costs[i]})
  restrict(false);msg('');render()
  if(q.measurements&&$('Judge')){
   const m=q.measurements
   for(const el of document.querySelectorAll('#choice [data-reading]')){
    const j=m.indices.indexOf(+el.dataset.reading)
    if(j>=0)el.value=m.values[j]
   }
   if(m.demo)$('Demo').click()
   else $('Judge').click()
   $('Judge').closest('details').open=true
  }
  location.hash='choice'
 }
}
$('Speak').onclick=()=>{try{G.fromDecision(G.LeafTalkBoard.get())}catch(e){msg(e.message)}}


G.sendToChoice=(input,plant)=>{use(input,plant);location.hash='choice'}
function start(){if(location.hash==='#choice'&&!loaded){init();run(true)}}
window.addEventListener('hashchange',start);start()
})(window)
