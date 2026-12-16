(function(){
'use strict'
const C=CropMine
let base,loading,extra=[],query,res,opt,run,weather,pick,metric='mass',observed=null,statement='',draft=true
const digits=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'—'
const safe=s=>/^[=+@-]/.test(s)?"'"+s:s
const titleOf=d=>d.doi&&/^10\.\d+\//.test(d.doi)?link('https://doi.org/'+d.doi,d.title):e(d.title)
const defaultMessage='请先选择物种，在本机检索后再运行。'
async function getPapers(){
 if(!loading)loading=(async()=>{
  const bin=Uint8Array.from(atob(PaperPack),c=>c.charCodeAt(0))
  const stream=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))
  base=await new Response(stream).json()
  $('mineOptions').innerHTML=C.lex.map(([name,en])=>`<option value="${name}">${en}</option>`).join('')
 })()
 return loading
}
function docs(){
 let coll=new Map(($('onlyImported').checked?[]:base).map(d=>[d.id,d]))
 for(const d of extra)coll.set(d.id,d)
 return [...coll.values()]
}
function dirty(msg='输入已修改，点击「检索并建模」更新。'){
 draft=true;$('varName').disabled=true;$('deskLatin').textContent='';$('mineBody').innerHTML='';$('mineBar').hidden=true;window.clearCloud?.('models');$('cloudModels').disabled=true;$('mineDesign').disabled=true;$('mineReport').disabled=true;$('mineStatus').textContent=msg
}
function inputs(){
 const s=$('mineDaily').value.trim()
 if(!s)return {t:$('mineT').valueAsNumber,rad:$('mineRad').valueAsNumber,arid:$('mineArid').valueAsNumber}
 const days=s.split(/\r?\n/).map((x,i)=>{
  const z=x.trim().split(/[,，\t]/)
  if(z.length!==3||z.some(v=>!v.trim()||!Number.isFinite(+v)))throw Error('天气数据第 '+(i+1)+' 行需要三个数值')
  return {t:+z[0],rad:+z[1],arid:+z[2]}
 })
 if(days.length>3000)throw Error('请把输入限制在一个生长季内')
 return {days}
}
function checkNote(g){
 const {positive,total,symbols,matches,scanned}=g.audit
 const n=matches.filter(m=>m.symbols.length===symbols.length).length
 return `<p>${total&&positive?'<b>结构核验通过。</b> 各分子均为正项，展开相加后与公共分母完全相同。输入在定义域内时，这组分配比例之和为 1。':'尚未确认这些分式是否构成完整的归一化分配。'}</p>`+
 (scanned&&symbols.length?`<p class="sub">反查 ${scanned} 份资料的符号索引，${matches.length} 份出现部分或全部系数符号，${n} 份出现全部 ${symbols.length} 个符号。符号相同不能证明物理含义一致，未从其他文章直接代入。</p>`:'')
}
function searchPanel(){
 const seen=new Set()
 const list=res.hits.filter(h=>{const k=(h.doc.doi||h.doc.title).toLowerCase();if(seen.has(k))return false;seen.add(k);return true}).slice(0,8)
 const rows=list.map(h=>[titleOf(h.doc),h.crops.length?badge('可读参数行 '+h.crops.length):h.named?'作物名见题名':'正文或参考文献提及',e((h.doc.hits?.[res.species]||[]).slice(0,8).join('、')||'—')])
 return `<section class="box pad"><h2>检索记录与证据缺口</h2><p>${e(query)}　·　${e(res.species)}　·　${res.hits.length} 份文献有词项或表格命中。先排含本作物参数行的来源，再按题名、建模关键词和词频排序。页码从 PDF 第 1 页起算。${list.length?'下表按 DOI 或题名去重后显示前 '+list.length+' 份。':''}</p>
 ${list.length?table(['题录与来源','检索依据','命中页节选'],rows,''):''}
 ${res.blocked.length?`<div class="warnText">${res.blocked.map(e).join('<br>')}</div>`:''}
 ${res.deferred.map(g=>`<article class="mineGap"><h3>${titleOf(g)}　${badge('分式已提取，参数未配齐','amber')}</h3>${checkNote(g)}
 <p>${g.eq.length} 个分配式具有相同分母。本次没有匹配到完整的发育变量和系数，未纳入数值排名。需核实 ${g.vars.map(e).join('、')} 的定义、取值与适用品种。</p>${g.eq.map(q=>`<div class="mineEq"><span>第 ${q.page} 页 · 式 ${e(q.no)}</span><code>${e(q.lhs)} = ${e(q.rhs)}</code></div>`).join('')}</article>`).join('')}
 <p class="sub">自动检索范围是所选本地文献包的词频索引与排版片段。题录命中不表示已验证模型。数值引擎仅接收可解析的作物品种表及匹配的日步长方程。扫描图像、排版不清、关键表格缺失时需要补充材料。</p></section>`
}
function summary(){
 const program=opt.program,ref=program.reference,live=run.models.filter(z=>z.valid),best=live.find(z=>run.top.includes(z.id)),chosen=live.find(z=>z.id===pick)
 const w=weather.days?`使用 ${weather.days.length} 天逐日天气，达到成熟即停止。`:`每天 ${weather.t} ℃，辐射 ${weather.rad} MJ/m²，水分亏缺指数 ${weather.arid}。`
 const data=observed!=null
 const text=data?`按与指定收获干重 ${digits(observed)} g/m² 的绝对偏差排序。最小偏差 ${digits(best.error)} g/m²。只有一个观测值，不能判断跨年份的预测精度。`:`优先保留从原文读到的生长、衰老和温度响应。按保留的可执行关系数排序，分段截光两条分支分别计数。无同条件实测，本次推荐用于机理研究。`
 const card=(label,value,detail)=>`<div><small>${label}</small><strong>${e(value)}</strong><span>${e(detail)}</span></div>`
 const row=(a)=>[`${e(a.name)} ${run.top.includes(a.id)?badge('首选'):''}`,a.valid?(data?digits(a.error):a.count+' / '+program.all.length):'排除',a.days||'—',digits(a.mass),digits(a.harvest),`<button class="choice ${pick===a.id?'chosen':''}" data-mpick="${a.id}" aria-pressed="${pick===a.id}" ${!a.valid?'disabled':''}>${pick===a.id?'✓ 已选':'选用'}</button>`]
 const simple=run.models.find(a=>a.valid&&a.removed.length===1&&a.removed[0]===program.roles.late.lhs)
 const full=run.models.find(a=>!a.removed.length&&a.valid)
 const delta=full&&simple?simple.harvest-full.harvest:null
 const diff=delta!=null?`保持品种参数与环境不变，去掉衰老分支后，收获干重${Math.abs(delta)<0.005?'在显示精度内不变':(delta>0?'增加 ':'减少 ')+digits(Math.abs(delta))+' g/m²'}。`:''
 return `<section class="box pad reportHead">
 <div class="between wrap"><h2>${e(res.cn)} · ${e(opt.cultivar)}　从播种到生理成熟</h2>${badge('情景模拟 · 非田间实测','amber')}</div>
 <p class="sub">${e(w)} 采用日步长，从零积温和零地上干重开始。按品种独立构建和推荐。</p>
 <div class="mineCards">${card(run.top.length>1?'系统并列首选':'系统首选',live.filter(x=>run.top.includes(x.id)).map(x=>x.name).join(' / '),data?'按收获量误差排序':'按原文机制覆盖排序')}${card('读者选用',chosen.name,'第 '+chosen.days+' 天达到成熟阈值')}${card('所选收获干重 · g/m²',digits(chosen.harvest),'地上干重 '+digits(chosen.mass)+' g/m²')}</div>
 <p>${e(text)}</p><p><b>分歧来自哪里　</b>${e(diff)}各模型的收获干重为 ${digits(run.min)} 至 ${digits(run.max)} g/m²。这个范围只表示模型之间的差异。</p>
 <p class="sub">来源　${titleOf({...ref,title:ref.paper})}　·　PDF 第 ${ref.page} 页，该页文本第 ${ref.line} 行。</p></section>
 <section class="box pad"><div class="between wrap"><h2>相同条件下的候选模型</h2><small>收获量与地上干重均采用干物质口径</small></div>
 ${table(['模型结构',data?'绝对误差 g/m²':'保留关系','成熟日','地上干重 g/m²','收获干重 g/m²','读者选择'],run.models.map(row))}
 <p><b>${e(chosen.name)}　</b>${e(chosen.why)}${chosen.cutover?` 第 ${chosen.cutover} 天起衰老曲线成为截光限制。`:''}</p>
 <p class="sub">每组均用同一品种与同一条天气序列。改变截光或温度响应不会更改积温递推，因而同品种的成熟日一致。对照结构由程序删减原文机制得到，并非四篇独立发表的模型。</p>
 <details class="actionOnly" ${data?'open':''}><summary>填入当前品种的同条件实测收获干重，按偏差重新推荐</summary><form class="row wrap" id="mineObserved"><label>收获干重 · g/m²<input type="number" min="0.000001" step="any" id="mineObs" value="${observed??''}" required></label><button type="submit">按偏差排序</button><button type="button" id="mineClear">清除观测</button></form></details></section>`
}
function trace(){
 const {params,reference:r,all}=opt.program
 const used=new Set([...all.flatMap(q=>q.vars),r.limit,r.crit].map(MineMath.key))
 const isUsed=k=>used.has(MineMath.key(k))
 const topic=k=>k===r.crit?'边界检查':isUsed(k)?'进入模型':'已提取，未启用'
 const rows=Object.keys(params).map(k=>[e(k),e(params[k]),topic(k),e((r.notes[k]||'').split(':').slice(1).join(':'))])
 const foot=`<div class="mineGap"><b>如何核对</b><p>${e(r.zip)}　/　${e(r.file)}　·　文献 ID ${e(r.id)}<br>${e(r.table)}　·　PDF 第 ${r.page} 页，文本第 ${r.line} 行</p><pre>${e(r.raw)}</pre><p>冠层最大截光比例 ${e(r.maxVar)} 从 PDF 第 ${r.capPage} 页正文读得 ${digits(r.cap)}，按高密度情景使用。方程转写为 “${e(r.capQuote)}”。</p></div>`
 return `<section class="box pad mineTrace"><h2>方程提取与组合</h2><p>从 PDF 排版恢复分段条件、跨行分式、指数与递推关系。逐个对照原文后可在 JSON 中复核运算树。选用模型停用的关系已标记。</p>
 ${all.map(q=>`<details class="formula"><summary>第 ${q.page} 页 · 式 ${e(q.no)}　${e(q.kind)}　${e(q.lhs)}　${run.models.find(m=>m.id===pick).removed.includes(q.lhs)?badge('本组停用','amber'):''}</summary><code>${e(q.lhs)} = ${e(q.rhs)}</code><pre>${e(q.raw)}</pre></details>`).join('')}
 <h3 style="margin-top:18px">本次组合的假设和检查范围</h3>
 <p>优先采用原文两段截光曲线的较小值，作为生长期与衰老期的切换规则。使用当天累计积温计算截光。对照组可把截光改成固定上限，或把生物量温度修正设为 1。CO₂ 与热胁迫乘数固定为中性值 1，水分亏缺指数由外部给出。未模拟高温导致的提前衰老、土壤动态、春化和光周期。</p>
 <p>计算检查包括变量能否配齐、积温及干物质递推、有限值、响应系数范围和收获量上界。本流程没有检验整株碳守恒，也没有执行形式证明。结果不能直接推断根茎叶碳分配、摘叶恢复、籽粒含油率等额外指标。</p>
 <p class="sub">下一步验证可用同品种的独立逐日气象、成熟日期、冠层截光、地上干重与实际收获干重。分别留出年份或地点，比较误差后再决定是否增加复杂度。</p></section>
 <section class="box pad mineParams"><h2>品种参数与原始表格行</h2>${foot}${table(['原符号','原值','用途','原表定义与单位'],rows,'')}</section>`
}
function comparison(){
 if(res.options.length<2)return ''
 let rows=res.options.map(o=>{
  try{const series=C.simulate(o,weather);return [e(o.cultivar),...series.models.map(x=>digits(x.harvest))]}
  catch{return [e(o.cultivar),...run.models.map(()=> '—')]}
 })
 return `<section class="box pad"><h2>分开看品种差异和结构差异</h2><p class="sub">横向比较同一品种的不同结构，纵向比较同一结构在不同品种下的收获干重（g/m²）。不跨品种沿用观测值。</p>${table(['品种',...run.models.map(x=>x.name)],rows)}</section>`
}
function chart(){
 return `<section class="box pad mineChart"><div class="between wrap"><h2>逐日轨迹</h2><div class="seg actionOnly">${[['mass','地上干重'],['light','截光比例'],['rate','日增量'],['tt','积温']].map(([k,name])=>`<button data-curve="${k}" class="${metric===k?'on':''}">${name}</button>`).join('')}</div></div>${MinePlot.draw(run.models.filter(m=>m.valid),metric,pick)}</section>`
}

let panelKey='main'
function leafPattern(){
 const blade=(x,y,angle,scale)=>{
  let veins=''
  for(let i=1;i<=9;i++){
   const t=i/11,l=89*t,w=21*Math.sin(Math.PI*t)
   veins+=`<path d="M0 ${-l} Q${w*.7} ${-l-5} ${w} ${-l-14} M0 ${-l} Q${-w*.8} ${-l-7} ${-w} ${-l-15}"/>`
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="M0 0C-43-39 -15-86 0-113C22-82 34-36 0 0ZM0 0V-113"/>${veins}</g>`
 }
 return `<svg class="fern" viewBox="0 0 200 242" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".95"><path d="M206 246Q116 165 123 76M135 161Q118 134 75 133M142 187Q145 151 167 140M168 210Q139 180 106 190"/>${blade(123,93,15,.9)}${blade(123,112,-46,.9)}${blade(127,136,50,1)}${blade(84,134,-45,.84)}${blade(84,134,-91,.82)}${blade(166,143,30,.8)}${blade(109,189,-65,.8)}${blade(109,189,-105,.7)}</svg>`
}
function studio(){
 const root=$('mineBody'),charts=root.querySelector('.mineChart'),selected=run.models.find(m=>m.id===pick)
 const live=run.models.filter(m=>m.valid)
 const recommended=live.filter(m=>run.top.includes(m.id)).map(m=>m.name).join(' / ')
 const first=run.top.includes(pick)
 const nodes=[...root.children],cover=root.querySelector('.reportHead')
 const other=nodes.filter(x=>!x.matches('.mineTrail,.reportHead,.mineChart'))
 const form=other[0],compare=other.length===7?other[1]:null
 const param=root.querySelector('.mineParams'),source=param.nextElementSibling
 const cols=other.filter(x=>x!==form&&x!==compare&&x!==source&&x!==source.nextElementSibling)
 form.dataset.pane='main'
 if(compare)compare.dataset.pane='main'
 source.nextElementSibling.dataset.pane='main'
 for(const el of cols)el.dataset.pane='formula'
 source.dataset.pane='papers'
 root.querySelector('.mineTrail').dataset.pane='papers'
 const reason=cover.querySelectorAll(':scope > p')[1]?.textContent
 let about=document.createElement('div')
 about.className='cropSpot actionOnly'
 about.innerHTML=`${leafPattern()}<div class="eyeline"><i></i>${first?(run.top.length>1?'并列推荐':'推荐模型'):'当前选用'}</div>
 <h2>${e(selected.name)}</h2><p>${first?(observed!=null?'按实测收获量的偏差排序':'按原文机制覆盖程度推荐'):'系统推荐 '+e(recommended)}</p>
 <div class="headlineYield"><div>模拟收获干重</div><b>${digits(selected.harvest)}</b><span>g/m²</span></div>
 <div class="deskSplit"><div>成熟日<b>${selected.days} <small>天</small></b></div><div>地上干重<b>${digits(selected.mass)} <small>g/m²</small></b></div></div>
 <div class="deskFoot"><span>${e(opt.cultivar)}　·　情景模拟</span><button data-more="formula">查看依据 ↗</button></div>`
 root.insertBefore(about,root.firstChild)
 const tabs=document.createElement('div')
 tabs.className='deskTabs actionOnly'
 tabs.innerHTML=[['main','模型对照'],['formula','方程与参数'],['papers','文献证据']].map(([id,s])=>`<button data-section="${id}">${s}</button>`).join('')+`<small>${opt.program.all.length} 条计算关系　 /　 ${Object.keys(opt.program.params).length} 项参数</small>`
 root.insertBefore(tabs,about.nextSibling)
 const method=document.createElement('div')
 method.className='box pad actionOnly';method.dataset.pane='formula'
 method.innerHTML='<h2>推荐依据</h2><p>'+e(reason)+'</p>'+cover.querySelector('p.sub:last-child').outerHTML
 root.insertBefore(method,cols[0])
 let note=document.createElement('div')
 note.className='resultNote actionOnly'
 const diff=cover.querySelectorAll(':scope > p')[2].textContent.replace('分歧来自哪里','').trim()
 note.textContent=diff
 form.insertBefore(note,form.querySelector('details'))
 const set=(val,jump=false)=>{
  panelKey=val
  for(const el of root.querySelectorAll('[data-pane]'))el.classList.toggle('paneHidden',el.dataset.pane!==val)
  for(const el of tabs.querySelectorAll('button')){
   el.classList.toggle('current',el.dataset.section===val);el.setAttribute('aria-pressed',el.dataset.section===val)
  }
  if(jump)tabs.scrollIntoView({block:'start',behavior:'smooth'})
 }
 tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.section))
 about.querySelector('button').onclick=()=>set('formula',true);set(panelKey)
 const legend=document.createElement('div')
 legend.className='curveKeys actionOnly'
 const svg=charts.querySelector('svg.mp-graph')
 const colors=live.map(x=>svg.querySelector('[data-series="'+x.id+'"]')?.getAttribute('fill')||'#106851')
 legend.innerHTML=live.map((x,i)=>`<button data-key="${x.id}" style="--key:${colors[i]}" aria-pressed="${x.id===pick}"><i></i>${e(x.name)}</button>`).join('')
 charts.append(legend);legend.querySelectorAll('button').forEach(b=>b.onclick=()=>{pick=b.dataset.key;compose()})
 const tip=document.createElement('div')
 tip.className='deskTip actionOnly';tip.hidden=true;charts.append(tip)
 const cursor=document.createElementNS('http://www.w3.org/2000/svg','path')
 cursor.setAttribute('stroke','#8b9c96');cursor.setAttribute('stroke-dasharray','3 4');cursor.setAttribute('class','actionOnly')
 svg.append(cursor)
 const hide=()=>{tip.hidden=true;cursor.removeAttribute('d')}
 svg.onpointerleave=hide
 svg.onpointermove=ev=>{
  const point=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse())
  const lo=+svg.dataset.x0,hi=+svg.dataset.x1
  const day=Math.round(lo+(point.x-91)/555*(hi-lo))
  if(!Number.isFinite(day)||day<1||day>selected.days||point.y>248||point.y<25)return hide()
  const cx=91+555*(day-lo)/(hi-lo)
  cursor.setAttribute('d','M'+cx+' 47V239')
  tip.innerHTML=`<b>第 ${day} 天</b>`+live.map((m,i)=>`<div><i style="background:${colors[i]}"></i>${e(m.name)} <strong>${digits(m.rows[day-1][metric]*(metric==='light'?100:1))}${metric==='light'?'%':''}</strong></div>`).join('')
  const rect=charts.getBoundingClientRect(),x=ev.clientX-rect.left
  tip.hidden=false;tip.style.left=Math.max(10,Math.min(rect.width-tip.offsetWidth-8,x>rect.width/2?x-tip.offsetWidth-18:x+15))+'px'
  tip.style.top=Math.max(52,Math.min(rect.height-tip.offsetHeight-20,ev.clientY-rect.top-43))+'px'
 }
 $('deskLatin').textContent=res.cn+(res.species!==normLocal(res.cn)?'   /   '+(C.lex.find(a=>a[0]===res.cn)?.[2]||res.species):'')
 function normLocal(x){return String(x).toLowerCase()}
}


function compose(){window.clearCloud?.("models");
 const step=(n,label)=>`<div><strong>${n}</strong> ${label}</div>`
 const trail=`<div class="mineTrail">${step(docs().length,'文献记录')}${step(res.hits.length,'词项命中')}${step(opt.program.all.length,'执行关系')}${step(Object.keys(opt.program.params).length,'表格参数')}${step(run.models.length,'候选模型')}</div>`
 const variants=`<section class="box pad"><h2>各候选保留了什么</h2>${run.models.map(m=>`<p><b>${e(m.name)}　</b>${e(m.why)} ${m.valid?'':e(m.reason)} ${m.removed.length?'停用 '+m.removed.map(e).join('、')+'。':''}</p>`).join('')}<p class="sub">同一原文的结构对照只用于检验各假设对结论的影响。多个变体的投票不能代替独立验证。</p></section>`
 $('mineBody').innerHTML=trail+summary()+chart()+comparison()+variants+trace()+searchPanel()+`<section class="box pad"><h2>我的判断依据</h2><textarea class="actionOnly" id="mineNote" maxlength="2000" placeholder="记录为什么采用这个模型，或希望复核哪些假设。"></textarea><p id="mineMemo" style="white-space:pre-wrap"></p></section>`
 studio();$('mineNote').value=statement;$('mineMemo').textContent=statement
 $('mineNote').oninput=()=>{statement=$('mineNote').value;$('mineMemo').textContent=statement}
 all('[data-mpick]').forEach(b=>b.onclick=()=>{pick=b.dataset.mpick;compose()})
 all('[data-curve]').forEach(b=>b.onclick=()=>{const y=scrollY;metric=b.dataset.curve;compose();window.scrollTo(0,y)})
 $('mineObserved').onsubmit=ev=>{ev.preventDefault();observed=$('mineObs').valueAsNumber;compute(true);toast('已按误差排序，保留读者选择')}
 $('mineClear').onclick=()=>{observed=null;compute(true)}
}
function compute(keep=false){
 window.clearCloud?.('models');$('cloudModels').disabled=true;$('mineDesign').disabled=true;$('mineReport').disabled=true
 try{
  opt=res.options[+$('varName').value]
  run=C.simulate(opt,weather,observed)
  if(!keep||!run.models.some(x=>x.valid&&x.id===pick))pick=run.top[0]
  compose();draft=false;window.clearCloud?.('models');$('cloudModels').disabled=false;$('mineDesign').disabled=false;$('mineReport').disabled=false
 }catch(ex){draft=true;$('mineBody').innerHTML=`<p class="box pad warn">${e(ex.message)}</p>`+searchPanel()}
}
async function go(){
 dirty('正在检索、恢复方程并检查变量…');$('mineRun').disabled=true
 try{
  await getPapers()
  const before=query=== $('cropName').value.trim()?opt?.id:''
  query=$('cropName').value.trim()
  if(!query)throw Error('请输入作物名')
  weather=inputs()
  const corpus=docs()
  res=C.start(corpus,query)
  $('mineStatus').textContent=`在 ${corpus.length} 份本地资料中匹配到 ${res.options.length} 组可运行的品种参数`
  observed=null;statement='';panelKey='main'
  if(!res.options.length){
   $('mineBody').innerHTML=`<section class="box pad"><h2>${e(query)} · 本次停在文献核对</h2><p>当前资料缺少可自动配对的品种参数行、发育阈值或生长方程。未借用其他物种的参数。可补充有作物及品种列的完整参数表和配套方程，也可用英文作物名重试。</p></section>`+searchPanel()
   return
  }
  $('mineBar').hidden=false
  $('varName').innerHTML=res.options.map((o,i)=>`<option value="${i}">${e(o.cultivar)}</option>`).join('')
  $('varName').disabled=false
  $('varName').value=String(Math.max(0,res.options.findIndex(v=>v.id===before)))
  compute()
 }catch(ex){dirty('检索终止');$('mineBody').innerHTML=`<div class="box pad warn">${e(ex.message)}</div>`}
 finally{$('mineRun').disabled=false}
}
function snapshot(){
 const {all,reference,params}=opt.program
 return {schema:'plant-mine-1',scope:'作物日步长情景模拟，非田间预测',query,species:res.species,cultivar:opt.cultivar,docCount:docs().length,hitCount:res.hits.length,sources:res.hits.map(h=>({id:h.doc.id,title:h.doc.title,file:h.doc.file,doi:h.doc.doi,hasParameterRows:h.crops.length})),deferred:res.deferred,reference,params,equations:all,assumptions:'积温日末值，生长与衰老截光取小值。CO₂与热害乘数为1。每个品种单独比较。',...run,method:observed!=null?'按单个实测收获干重的绝对误差排序':'按原文关系覆盖排序',pick,statement}
}
function report(){
 const box=$('mineBody').cloneNode(true)
 box.querySelectorAll('.actionOnly,button:not(.chosen),textarea').forEach(n=>n.remove())
 box.querySelectorAll('details').forEach(n=>n.open=true)
 box.querySelectorAll('button.chosen').forEach(n=>n.replaceWith('已选'))
 if(!statement)box.querySelector('#mineMemo').parentNode.remove()
 let name=e(res.cn+' · '+opt.cultivar)
 return `<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} · 生长模型比较报告</title><style>${document.querySelector('style').textContent}.shell{max-width:1030px}body{padding-bottom:22px}.mineTrace details pre{display:none}.mineTrace .formula summary{cursor:default}.mineTrace details{break-inside:avoid}.mineTrace code{margin:3px 0}.mineTrace details{margin-top:9px;padding-top:7px} @media print{.mineTrace,.mineParams{break-before:page}}</style><main id="mine" class="shell"><div class="heading"><div><div class="over">植序　 /　 本地论文重建　 /　 研究原型 1.2</div><h1>${name} 生长模型比较报告</h1></div><button onclick="window.print()">打印或保存 PDF</button></div><div class="stack">${box.innerHTML}</div></main></html>`
}
$('mineReport').onclick=()=>{if(!draft)save('植序-'+query+'-'+opt.cultivar+'-研究报告.html',report(),'text/html')}
$('mineCSV').onclick=()=>{if(!draft)csv('植序-'+query+'-逐日模型比较',[['物种','品种','模型','性质','日序','日均温度℃','辐射MJ每平方米每天','水分亏缺指数','积温℃d','截光比例','日增重g每平方米','地上干重g每平方米','收获干重g每平方米'],...run.models.filter(x=>x.valid).flatMap(m=>m.rows.map(d=>[safe(query),safe(opt.cultivar),m.name,'情景模拟',d.day,d.t,d.rad,d.arid,d.tt,d.light,d.rate,d.mass,d.day===m.days?m.harvest:'']))])}
$('mineJSON').onclick=()=>{if(!draft)json('植序-'+query+'-提取与计算记录',snapshot())}
$('minePrint').onclick=()=>{if(!draft){let els=all('#mineBody details.formula:not([open])');els.forEach(x=>x.open=true);window.print();els.forEach(x=>x.open=false)}}
$('mineForm').onsubmit=ev=>{ev.preventDefault();go()}
$('mineForm').oninput=ev=>{if(ev.target.id!=='varName')dirty()}
$('mineDaily').oninput=()=>dirty();$('onlyImported').onchange=()=>go()
$('varName').onchange=()=>{observed=null;statement='';compute()}
$('mineImport').onclick=()=>$('mineFiles').click()
$('mineFiles').onchange=async ev=>{
 try{
  let incoming=[]
  for(const f of ev.target.files){
   if(f.size>60000000)throw Error('请分批导入，每个文件不超过 60 MB')
   const s=await f.text()
   if(/\.txt$/i.test(f.name)){
    const parts=s.replace(/\r/g,'').split('\f')
    const terms=Object.create(null)
    for(const w of s.toLowerCase().match(/[a-z]{3,}/g)||[])terms[w]=(terms[w]||0)+1
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
    incoming.push({id:[...new Uint8Array(hash)].slice(0,8).map(v=>v.toString(16).padStart(2,'0')).join(''),title:f.name,file:f.name,zip:'已导入文本',terms,hits:{},clips:Object.fromEntries(parts.map((p,i)=>[i+1,p]))})
   }else{
    const arr=JSON.parse(s)
    if(!Array.isArray(arr)||!arr.length||arr.some(d=>!d||!d.clips||typeof d.id!=='string'||typeof d.title!=='string'||Object.values(d.clips).some(x=>typeof x!=='string')))throw Error('请选择 prepare-papers.py 导出的 JSON 文献包')
    incoming.push(...arr)
   }
  }
  extra.push(...incoming);$('importInfo').textContent='本次已导入 '+extra.length+' 份资料，按文献 ID 去重。'
  await go()
 }catch(ex){$('importInfo').textContent=ex.message}
 finally{ev.target.value=''}
}
for(const name of ['大豆','小麦','玉米','番茄','水稻','马铃薯']){
 const b=document.createElement('button');b.className='tag';b.textContent=name;b.onclick=()=>{$('cropName').value=name;go()};$('mineExamples').append(b)
}
$('toMine').onclick=()=>{$('cropName').value=$('species').value.trim();dirty(defaultMessage);location.hash='mine'}
window.nxDocs=async()=>{await getPapers();return docs()};window.nxDeep=async(q,w,cv)=>{$("cropName").value=q;$("mineT").value=w.t;$("mineRad").value=w.rad;$("mineArid").value=w.arid;$("mineDaily").value="";await go();const idx=res?.options?.findIndex(o=>o.cultivar===cv);if(idx>=0&&String(idx)!==$("varName").value){$("varName").value=String(idx);compute()}location.hash="mine"};window.litSource=()=>draft||!opt?null:{opt,weather,query,run,ref:snapshot()};window.startMine=()=>{if(draft&&!$('mineRun').disabled)go()}
$('mineBody').after($('mineBar'))
$('mineForm').addEventListener('submit',()=>{$('mineForm').closest('.mine-input').querySelector('details').open=false})
$('cropName').onfocus=()=>$('cropName').select()
window.mineDownload=()=>{
 if(draft)return toast('请先检索与建模')
 const options=[['mineReport','完整研究报告','HTML · 结论、图表、原文关系与证据'],['mineCSV','逐日模拟数据','CSV · 保留各模型的完整轨迹'],['mineJSON','计算与证据记录','JSON · 原文位置、参数、运算树及模拟值'],['minePrint','打印或保存 PDF','展开全部方程与参数']]
 modal('导出本次研究',options.map(([id,n,t])=>'<button class="exportBtn" data-minefile="'+id+'">'+n+'<small>'+t+'</small></button>').join(''))
 all('[data-minefile]').forEach(b=>b.onclick=()=>{$('modal').close();$(b.dataset.minefile).click()})
}
if(location.hash==='#mine')startMine()
})()
