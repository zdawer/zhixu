'use strict'
const R=TrialReview
let reportKind='trial',trialReview,litReview,observation=null,litPick=null,expContext='',libContext='',userNotes={trial:'',refs:''}
const topNames=data=>data.top.map(id=>data.results.find(x=>x.id===id)?.name).join('、')||'先检查输入'
const numberedLinks=entries=>entries.map(x=>link(x.url,(x.author||'资料')+' '+(x.year||'')+'　'+x.title)).join('<br>')
const trialKey=()=>JSON.stringify(controls.map(([id])=>p[id]).concat(p.start))
function refreshTrial(){
 const key=trialKey()
 if(key!==expContext){observation=null;userNotes.trial='';expContext=key}
 trialReview=R.experiment(p,observation)
 const cc=trialReview.contrasts[2]
 $('simReport').innerHTML=`<div><b>${e(cc.state==='方向相反'?'不同模型对单株总量的判断相反':'比较三种生长假设')}</b><div class="sub">绿原酸总量变化　${e(cc.line)}　${trialReview.top.length?'首选 '+e(topNames(trialReview)):''}</div></div><button class="btn" data-open="trial">查看模型报告 →</button>`
}
function refreshLiterature(){
 const key=JSON.stringify([querySpecies,chosenOrgan,queryTarget])
 if(libContext!==key){litPick=null;libContext=key;userNotes.refs=''}
 litReview=R.literature(querySpecies,chosenOrgan,queryTarget,view)
 if(!litReview.results.some(x=>x.id===litPick))litPick=litReview.top[0]
 const selectedModel=litReview.results.find(x=>x.id===litPick)
 $('refReport').innerHTML=`<div><b>${litReview.group?'优先参考':'先比较通用结构'}　${e(topNames(litReview))}</b><div class="sub">已选 ${e(selectedModel?.name||'待复核')}　${e(selectedModel?.limit||'暂无匹配信息')}</div></div><button class="btn" data-open="refs">比较与选择模型 →</button>`
 if(location.hash==='#report'&&reportKind==='refs')paintReport()
}
function openReport(which){
 reportKind=which
 if(location.hash==='#report'){paintReport();window.scrollTo(0,0)}
 else location.hash='report'
}
function readerChoice(row,picked,top,disabled=false){
 return `<button class="btn choice ${row.id===picked?'chosen':''}" data-pick="${row.id}" aria-pressed="${row.id===picked}" ${disabled?'disabled':''}>${row.id===picked?'✓ 已选':'选用'}</button>`
}
function tile(k,v){return `<div><div class="sub">${e(k)}</div><strong>${e(v)}</strong></div>`}
function summaryHead(title,data,picked,sub,brief,takeaway=''){
 const chosen=data.results.find(x=>x.id===picked)
 const multi=data.top.length>1
 return `<section class="box pad reportHead"><div class="between wrap"><h2>${e(title)}</h2>${badge(sub,'amber')}</div>
 <div class="pickGrid"><div><small>${multi?'系统并列首选':'系统首选'}</small><h3>${data.top.length?e(topNames(data)):'暂停推荐'}</h3></div><div><small>读者选用</small><h3 data-pick-label>${e(chosen?.name||'尚未选用')}</h3></div>
 <div class="actionOnly"><button class="btn" id="applyTop" ${!data.top.length?'disabled':''}>${data.top.length===1?'采用首选':'选用并列首项'}</button></div></div>
 <p>${brief}</p>${takeaway}<p class="sub"><b>所选模型　</b><span data-current>${e(chosen?.difference||chosen?.why||'')}</span></p></section>`
}
function inputObservations(){
 const cell=(label,id,unit,v)=>`<label>${label}（${unit}）<input type="number" min="0" step="any" id="${id}" value="${v??''}" placeholder="留空则不比较"></label>`
 return `<section class="box pad actionOnly"><details id="observations" ${trialReview.pairs.length?'open':''} style="border:none;padding:0;margin:0"><summary>用自己的对照与处理观测重新排序</summary>
 <p class="sub">只填与当前环境、采收阶段、处理强度及单位一致的数据。每项需成对填写，至少一项。对照值须大于零。总量由两项相乘得到，不重复计分。</p>
 <form id="measureForm"><div class="measureFields">${R.metrics.slice(0,2).map(([k,n,u])=>cell('对照'+n,k+'A',u,observation?.[k]?.[0])+cell('处理'+n,k+'B',u,observation?.[k]?.[1])).join('')}</div>
 <label>观测批次或来源（可选）<input type="text" maxlength="120" id="originRef" value="${e(observation?.label)}" placeholder="填写试验批次，便于核对"></label><div id="obsError" class="warnText"></div>
 <div class="row wrap note"><button type="submit" class="primary">按观测误差排序</button><button type="button" id="clearMeasure">清除观测</button></div></form></details></section>`
}
function renderTrial(){
 const data=trialReview,measured=!!data.pairs.length, zs=data.results, pick=p.variant, n=zs.filter(z=>z.valid).length
 const best=zs.find(x=>x.valid)
 const measuredText=data.pairs.map(x=>`${x.name} ${x.control} → ${x.treated}（${R.fmt(x.delta)}）`).join('，')
 const method=measured?'对每项计算处理相对对照的变化率，将模拟与观测变化率之差取绝对值，再对已填指标求平均。平均误差越小越靠前，单位为百分点。':'每个能响应本次问题的机制计一项。所有模型均含器官分配。执行摘叶时检查能否模拟叶片不足引起的额外补偿，执行干预时再检查能否模拟成分含量的独立变化。'
 const explanation=!best?'暂时无法比较采收结果。先查看各组的排除原因，再调整条件。':
 measured?`最低平均绝对误差为 <b>${f(best.mae,3)} 个百分点</b>。这是对当前输入的匹配程度，未经过独立样本检验。`:
 data.top.length===1?`优先用<b>${e(best.name)}</b>解释本次处理。它同时覆盖${best.coverage.map(e).join('、')}。尚无同条件配对观测可判断预测精度。`:
 '按当前条件，有多个模型覆盖相同数量的相关机制。保留并列结果，避免在没有额外证据时指定唯一解释。'
 const day=zs[0].day
 const context=`${p.start==='seed'?'种子播种':'扦插苗定植'}，第 ${p.day} 天摘叶 ${p.cut}%，此后遮阴 ${p.shade}%，第 ${day} 天适采。日均温 ${p.temp} ℃，日光量 ${p.light} mol/m²/d，相对供水 ${p.water}，相对供氮 ${p.nitrogen}，光合能力 ${p.sourceScale} 倍。对照组不摘叶、不遮阴。`
 const rows=zs.map(row=>[`${e(row.name)} ${data.top.includes(row.id)?badge('首选'):''}`,row.valid?(measured?f(row.mae,3):`${row.coverage.length} / ${data.maxCoverage}`):'排除',...R.metrics.map(([k])=>row.valid?R.fmt(row.values[k].delta):'—'),readerChoice(row,pick,data.top,!row.valid)])
 const blocks=zs.map(z=>`<div class="rItem" data-row="${z.id}"><h3>${e(z.name)}</h3><p>${e(z.difference)}</p><p class="sub">${z.valid?`可回答的问题　${z.coverage.map(e).join('、')}`:`排除原因　${z.issues.map(e).join('，')}`}</p><p class="sub">可用观测　${e(z.test)}</p></div>`).join('')
 const cross=data.contrasts.filter(c=>c.state==='方向相反')
 const insight=cross.length?`<b>${cross.map(x=>x.label).join('、')}的方向会随假设改变。</b> ${cross.map(c=>{
  const sorted=zs.filter(r=>r.valid).sort((a,b)=>a.values[c.key].delta-b.values[c.key].delta)
  return `${c.label}在「${sorted[0].name}」下为 ${R.fmt(sorted[0].values[c.key].delta)}，在「${last(sorted).name}」下为 ${R.fmt(last(sorted).values[c.key].delta)}。`
 }).join('')}`:n>1?'当前可比模型没有给出相反的变化方向。请注意变化幅度及“无变化”假设的差异。':'可比较的模型不足两个，不判断一致性。'
 let how=''
 const dyn=zs.find(r=>r.id==='dynamic'),simple=zs.find(r=>r.id==='simple'),fixed=zs.find(r=>r.id==='fixed')
 if(dyn.valid&&simple.valid&&dyn.values.mg.delta*simple.values.mg.delta<0&&Math.min(Math.abs(dyn.values.mg.delta),Math.abs(simple.values.mg.delta))>=.005){
  how='在动态反馈模型中，更多碳可用于补回叶片。关闭这项额外动员与分配后，单株绿原酸总量的变化方向翻转。可先测处理后叶面积、叶干重和储备碳的恢复，再比较适采花干重。'
 }else if(dyn.valid&&fixed.valid&&Math.abs(dyn.values.cga.delta)>.005)how='两组共用同日含量时，单株总量的变化完全来自花干重。可用同日、同一质量基准的花部含量测定检验这一点。'
 const takeaway=cross.length?`<p class="warnText"><b>主要分歧　</b>${cross.map(z=>z.label+'的变化为 '+z.line).join('，')}，不同假设给出的方向相反。</p>`:''
 let balanceText='单株绿原酸总量 = 花干重 × 每克干花的绿原酸含量。'
 if(dyn.valid&&dyn.values.flower.alt>0&&dyn.values.flower.delta<-.005){
  const gain=100*(dyn.values.flower.base/dyn.values.flower.alt-1)
  if(Number.isFinite(gain)) balanceText+=`按动态反馈模型，花干重下降 ${f(-dyn.values.flower.delta,2)}% 后，含量需提高 ${f(gain,2)}% 才能维持原有总量。该模型给出的含量变化为 ${R.fmt(dyn.values.cga.delta)}。`
 }
 return summaryHead('福白菊花中绿原酸与采收量',data,pick,measured?'用户录入配对数据':'机理假设比较',explanation,takeaway)+
 `<section class="box pad"><h2>同一问题，三种解释</h2><p class="sub">${context}</p>`+
 table(['假设',measured?'平均误差（百分点）':'机制覆盖','花干重','含量','单株总量','读者选择'],rows)+
 `<p class="sub">变化率均相对于该模型自身的对照组。${method} 并列时保留全部首选。覆盖和误差均不能直接换算成预测正确的概率。</p>
 ${measured?`<p><b>读者提供的观测</b>　${e(observation.label||'未填写来源')}。${e(measuredText)}。单位依次对应花干重 g/株、含量 mg/g 干重。</p>`:''}
 </section>`+inputObservations()+
 `<section class="box pad"><h2>哪些结论可以保留？</h2><div class="tiles">${data.contrasts.map(c=>`<div><small>${c.label}</small><strong class="${c.state==='方向相反'?'warnText':'greenText'}">${c.state}</strong>${e(c.line)}</div>`).join('')}</div>
 <p>${insight}</p><p>${balanceText}</p><p>${how}</p><p class="sub">范围来自可比较模型的最小值和最大值。变化率按百分数保留两位，绝对变化小于 0.005 个百分点按零显示。此处没有估计统计区间。</p></section>
 <section class="box pad variantDetails"><h2>每个模型改变了什么？</h2>${blocks}</section>
 <section class="box pad"><h2>适采时的绝对量</h2>${table(['可比模型','情景','花干重 g/株','含量 mg/g 干重','总量 mg/株'],zs.filter(z=>z.valid).flatMap(z=>['base','alt'].map(g=>[z.name,g==='base'?'对照':'处理',...R.metrics.map(([k])=>f(z.values[k][g],3))])))}
 <p class="sub">模型检验覆盖量纲、碳收支、非负值、成分总量及控制条件。无法满足维持呼吸、缺少可比终值或摘叶早于出苗的试算均从排序中排除。</p>
 <p class="sub">证据边界　${link(dataURL,'马其华等（2025）表 4')}只支持分部位含量比较。${link('https://doi.org/10.1111/j.1469-8137.2012.04177.x','Kang 等（2012）')}提供其他菊花品种的器官分配思路。三种关系均为本原型的假设，尚未用福白菊同条件摘叶试验校准。</p></section>`
}


function renderLiterature(){
 const d=litReview,active=d.results.find(x=>x.id===litPick)
 const first=d.results[0]
 const text=first?`优先参考<b>${e(topNames(d))}</b>。最高匹配分为 ${first.score} / 7。<br>${d.top.length>1?'同分模型都保留，选择前请核对下方适用范围。':e(first.limit)}`:'当前证据未匹配已整理的模型。'
 const list=d.results.map(r=>[link(r.source.url,r.name)+(d.top.includes(r.id)?' '+badge('首选'):''),String(r.score),e(r.basis.join('，')),readerChoice(r,litPick,d.top)])
 const hits=view.records.filter(x=>x.affinity>=1&&['实测','产区资料','数据分析','模型'].includes(x.type)).slice(0,6)
 const titles=view.records.filter(x=>x.type==='在线题录'||x.type==='题录').slice(0,6)
 return summaryHead(`${querySpecies} · ${chosenOrgan} · ${queryTarget||'成分筛选'}`,d,litPick,d.group?'参考模型比较':'结构借鉴',text)+
 `<section class="box pad"><h2>参考模型的证据匹配度</h2>${table(['候选模型','匹配分','依据','读者选择'],list,'')}
 <p class="sub">按人工整理的适用范围打分。物种项只取最高一档，同种模型或菊花品种参照得 4 分，已有该作物参数示例得 2 分，通用框架得 1 分，跨物种参照得 0 分。覆盖目标器官加 2 分，模型条目明确涉及所填成分加 1 分。满分为 7 分，同分并列。用户输入的中文名或已支持的别名用于比对。</p>
 <p class="sub">这是选择研究起点的规则评分。在线题录、用户摘录和引用次数不直接加分，未经核实的模型留在待审资料中。选择模型用于报告比较，不运行论文原代码。</p></section>
 <section class="box pad"><h2>如何判断文献之间的分歧？</h2>`+
 (d.conflicts.length?d.conflicts.map(x=>`<article class="rItem"><h3>${e(x.title)}</h3><p>${e(x.detail)}</p><p class="sub">${numberedLinks(x.refs)}</p></article>`).join(''):'<p>当前没有经过核查的同条件对照结论。先对齐物种、器官、生育期、单位和处理，再判断结果是否相反。</p>')+
 `<h3 style="margin-top:14px">优先补齐的信息</h3>${lists(view.gaps)}</section>
 <section class="box pad"><h2>适用范围与限制</h2>${d.results.map(x=>`<article class="rItem" data-row="${x.id}"><h3>${link(x.source.url,x.name)}　<small>${e(x.plant)}　${e(x.source.year)}</small></h3><p>${e(x.why)}</p><p class="sub">${e(x.limit)}</p></article>`).join('')}</section>
 <section class="box pad"><h2>本次检索的证据</h2><p class="sub">${e(notice)} ${e(view.query)}　${view.records.length} 条相关记录。</p>
 ${hits.length?`<h3>已整理的相关研究</h3><p class="sourceLines">${numberedLinks(hits)}</p>`:''}
 ${titles.length?`<h3>待核实题录节选</h3><p class="sourceLines">${numberedLinks(titles)}</p>`:''}
 <p class="sub">公开资料仅摘列标题与来源，不含自行加入的摘录正文或大模型回复。</p></section>`
}
function paintReport(){
 if(location.hash==='#report')window.PlantSections.select('report',reportKind)
 const isTrial=reportKind==='trial'
 all('#reportType button').forEach(el=>{el.classList.toggle('on',el.dataset.kind===reportKind);el.setAttribute('aria-pressed',el.dataset.kind===reportKind)})
 $('reportBack').href=isTrial?'#sim':'#find'
 $('reportBack').textContent=isTrial?'返回实验设置 →':'返回文献检索 →'
 $('rationale').value=userNotes[reportKind]
 if(!trialReview||!litReview)return
 $('reportZone').innerHTML=isTrial?renderTrial():renderLiterature()
 if($('measureForm'))$('measureForm').onsubmit=ev=>{
  ev.preventDefault()
  try{
   const obs={label:$('originRef').value.trim()}
   for(const [k,name] of R.metrics.slice(0,2)){
    let x=$(k+'A'),y=$(k+'B')
    if(x.value===''&&y.value==='')continue
    if(!x.value||!y.value)throw Error(name+'需同时填写处理和对照。')
    obs[k]=[x.valueAsNumber,y.valueAsNumber]
   }
   if(!obs.cga&&!obs.flower)throw Error('请填入至少一组成对数据。')
   const comparison=R.experiment(p,obs)
   observation=obs;trialReview=comparison;refreshTrial();paintReport();toast('已更新首选，读者选用项保留')
   window.scrollTo(0,0)
  }catch(err){$('obsError').textContent=err.message}
 }
 if($('clearMeasure'))$('clearMeasure').onclick=()=>{observation=null;refreshTrial();paintReport();toast('恢复按机制覆盖排序')}
 const data=isTrial?trialReview:litReview
 function pick(id){
  if(isTrial){p.variant=id;update()}
  else{litPick=id;refreshLiterature()}
  paintReport();toast(isTrial?'已同步至生长模拟和方程检验':'已更新参考模型')
 }
 $('applyTop').onclick=()=>{if(data.top.length)pick(data.top[0])}
 all('#reportZone [data-pick]').forEach(el=>el.onclick=()=>pick(el.dataset.pick))
}
function standalone(){
 const isTrial=reportKind==='trial',title=isTrial?'福白菊花中绿原酸与采收量':querySpecies+' · '+chosenOrgan+' · '+(queryTarget||'成分筛选')
 const snapshot=$('reportZone').cloneNode(true)
 snapshot.querySelectorAll('.actionOnly').forEach(x=>x.remove())
 const current=userNotes[reportKind]
 const eventScript=`document.querySelectorAll('[data-pick]').forEach(el=>el.onclick=function(){
 document.querySelectorAll('[data-pick]').forEach(b=>{b.classList.toggle('chosen',b===el);b.textContent=b===el?'✓ 已选':'选用';b.setAttribute('aria-pressed',b===el)})
 const record=document.querySelector('[data-row="'+el.dataset.pick+'"]')
 document.querySelector('[data-pick-label]').textContent=record.querySelector('h3 a')?.textContent.replace(' ↗','')||record.querySelector('h3').textContent
 document.querySelector('[data-current]').textContent=record.querySelector('p').textContent
 });`
 let html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="referrer" content="no-referrer"><title>植序 · ${e(title)} · 模型比较报告</title>
 <style>${document.querySelector('style').textContent}body{padding:18px 0 50px}.shell{max-width:980px}.reportZone>section{overflow-wrap:anywhere}button:disabled{cursor:default} @media print{.choice{display:none!important}.choice.chosen{display:inline!important;border:none;background:none;color:#111}.noPrint{display:none!important}}</style>
 <main class="shell"><div class="heading"><div><div class="over">植序　/　${isTrial?'模拟实验':'文献对照'}　/　研究原型 1.1</div><h1>模型比较报告</h1></div><button class="btn noPrint" onclick="window.print()">打印或保存 PDF</button></div>
 <div class="stack reportZone">${snapshot.innerHTML}<section class="box pad"><h2>导出时的选用记录</h2><p>${e(title)}　·　${e($('reportZone').querySelector('[data-pick-label]').textContent)}</p>${current?`<p style="white-space:pre-wrap">${e(current)}</p>`:''}<p class="sub noPrint">可在上表改选模型后打印。改选只影响本次阅读，系统首选和导出时的记录保持不变。</p></section></div></main><script>${eventScript}</scr`+'ipt></html>'
 return html
}
$('variant').innerHTML=Object.entries(M.variants).map(([id,r])=>`<option value="${id}">${e(r.name)}</option>`).join('')
$('variant').onchange=()=>{p.variant=$('variant').value;update()}
$('downloadReport').onclick=()=>save('植序-'+(reportKind==='trial'?'福白菊实验':'文献检索')+'模型比较报告.html',standalone(),'text/html')
$('printReport').onclick=()=>window.print()
$('rationale').oninput=()=>userNotes[reportKind]=$('rationale').value
all('#reportType button').forEach(el=>el.onclick=()=>openReport(el.dataset.kind))
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-open]');if(el)openReport(el.dataset.open)})

document.addEventListener('click',e=>{
 const link=e.target.closest('#tcThread a[data-zy-plant]')
 if(!link||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
 const plant=link.dataset.zyPlant.trim()
 if(!plant||plant.length>65)return
 clearTimeout(debounce)
 $('species').value=plant
 $('organ').value='';$('target').value=''
 discover(true)
})
update();discover(true);route()
