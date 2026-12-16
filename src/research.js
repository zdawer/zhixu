(function(G){
'use strict'
const aliases=()=>[...CropMine.lex,['木豆','pigeonpea','Cajanus cajan','pigeon pea'],['油菜','canola','Brassica napus','rapeseed'],['向日葵','sunflower','Helianthus annuus'],['甘蔗','sugarcane'],['苜蓿','alfalfa','Medicago sativa'],['珍珠粟','pearl millet'],['鹰嘴豆','chickpea','Cicer arietinum'],['豇豆','cowpea','Vigna unguiculata'],['甜菜','sugarbeet','sugar beet'],['甘薯','sweet potato','红薯'],['藜麦','quinoa','Chenopodium quinoa'],['燕麦','oat','Avena sativa'],['黑麦','rye','Secale cereale'],['绿豆','mungbean','Vigna radiata']]
function names(query){return aliases().find(ns=>ns.some(n=>n.toLowerCase()===query.trim().toLowerCase()))||[query,query]}
const days=s=>new Set(s.rows.map(r=>r.x)).size
function parseUser(s){
 if(!s.trim())return []
 const rows=s.trim().split(/\r?\n/).filter(t=>t.trim())
 if(rows.length>1200)throw Error('请将同一试验的数据限制在 1200 行以内。')
 return rows.map((s,i)=>{
  const t=s.trim().split(/\s*[,，;\t]\s*|\s+/)
  if((t.length!==2&&t.length!==3)||t.some(p=>!p||!Number.isFinite(Number(p))||Number(p)<0))throw Error('观测第 '+(i+1)+' 行有误，需要天数、地上干重两列，第三列叶面积指数可选，数值应非负。')
  return {x:+t[0],y:+t[1],...(t.length===3?{lai:+t[2]}:{})}
 })
}
function mechanism(result,q,params,borrow){
 if(!result?.options.length)return {issue:'未读到同一来源中可闭合的生长方程和品种参数。'}
 let opt,base,fails=[]
 for(const o of result.options){
  try{base=CropMine.simulate(o,params);opt=o;break}catch(err){fails.push(o.cultivar+' · '+err.message)}
 }
 if(!base)return {issue:fails.join(' / ')}
 const variations=[{t:params.t-1},{t:params.t+1},{rad:params.rad*.95},{rad:params.rad*1.05}].map(v=>({...params,...v})).filter(v=>v.t>=-50&&v.t<=60&&v.rad<=60)
 const tried=[...new Map(variations.map(v=>[JSON.stringify(v),v])).values()].filter(v=>v.t!==params.t||v.rad!==params.rad)
 const stress=tried.map(env=>{
  try{return {env,values:CropMine.simulate(opt,env).models.map(m=>m.valid?m.harvest:null)}}catch(ex){return {env,values:base.models.map(()=>null),issue:ex.message}}
 })
 const models=base.models.map((m,i)=>{
  const neighbors=stress.map(t=>t.values[i]).filter(Number.isFinite)
  return {...m,passed:neighbors.length,low:neighbors.length?Math.min(...neighbors):null,high:neighbors.length?Math.max(...neighbors):null,points:(m.rows||[]).map(r=>({x:r.day,y:r.mass}))}
 })
 const usable=models.filter(m=>m.valid).sort((a,b)=>b.passed-a.passed||b.count-a.count)
 const winner=usable[0],same=usable.filter(m=>m.passed===winner.passed&&m.count===winner.count)
 const p=opt.program
 return {kind:'mech',q,borrow,weather:params,cultivar:opt.cultivar,options:result.options.map(o=>o.cultivar),reference:p.reference,parameters:p.params,
 equations:p.all.map(({no,lhs,rhs,page,kind,raw})=>({no,lhs,rhs,page,kind,raw})),models,top:winner.id,ties:same.map(m=>m.id),stress,
 rounds:[{summary:'按文献匹配的品种顺序，取首个可运行的参数组 '+opt.cultivar+'。从同一组方程构建 '+models.length+' 种结构，其中 '+usable.length+' 种通过基准条件下的数值与范围检查。'},
 {summary:'逐项改变温度（±1 ℃）和辐射（±5%），重新计算 '+tried.length+' 组不同的有效输入。按可运行次数排序，同分时优先保留更多原文关系。失败的结构不参与基准推荐。'},
 {summary:'目前推荐 '+winner.name+'。这些检验只反映计算稳定性。补充相同条件的实测生长序列后，可单独拟合并留出检验。'}],
 warnings:[...(borrow?['借用 '+borrow+' 的整套参数和结构。数值只代表参照作物，不能推定 '+q+' 的产量。']:[]),...fails],
 scoreRule:'先比较扰动下有效计算的次数，再比较保留的原文关系数。该排序衡量结构可用性，没有用观测校准或估算预测精度。'}
}
function realSeries(q,record,source,shapes){
 const r=PlantFit.fit(record.rows,shapes)
 return {...r,kind:'fit',q,record:{...record,rows:undefined},rawRows:record.rows,source,models:r.models.map(m=>({...m,name:m.name.replace(/^时间时间/,'时间')})),ties:[r.top]}
}
function summary(doc){
 return {id:doc.id,title:doc.title,doi:doc.doi,year:doc.year,license:doc.license,url:doc.url||(doc.doi?'https://doi.org/'+doc.doi:''),loc:doc.loc,tables:doc.tables?.length,lines:doc.lines?.length}
}
function study({input,docs,publications={},observed={},files=[],example}){
 const {name:q,alias,weather,rows,borrow,label}=input,query=alias||q
 const labels=names(query)
 const local=CropMine.start(docs,query)
 const other=borrow&&!local.options.length?CropMine.start(docs,borrow):null
 const mech=mechanism(other||local,q,weather,other?borrow:'')
 const bundled=labels[1]==='pigeonpea'&&example?[example]:[]
 const records=[...files,...(publications.records||[]),...bundled]
 const ext=PlantTables.extract({species:[...new Set([...labels,...(publications.names||[]),query])],records})
 const shapes=PlantBasis.extract(ext.equations,records)
 const sources=records.map(summary),seen=new Set(sources.map(s=>s.doi||s.id))
 const refs=[]
 for(const h of local.hits){const o=summary(h.doc);if(!seen.has(o.doi||o.id)){refs.push(o);seen.add(o.doi||o.id)}}
 const byid=id=>sources.find(s=>s.id===id)
 const collect=ext.series.filter(s=>s.scope==='地上部').map(s=>({...s,url:byid(s.source)?.url,...(s.source==='UFGA8401PP'?{title:'木豆 · 76 W · 1984 年 · 灌溉组',designUrl:'https://github.com/DSSAT/dssat-csm-data/blob/develop/Pigeonpea/UFGA8401.PPX',attribution:'https://dssat.net/how-to-cite-dssat/'}:{})})).sort((a,b)=>days(b)-days(a))
 const unique=new Map()
 for(const a of [...collect,...(observed.series||[])]){const k=JSON.stringify(a.rows.map(r=>[r.x,Math.round(r.y*1e6)]));if(!unique.has(k))unique.set(k,a)}
 const series=rows.length?[{title:label||'本机录入的观测',source:'用户输入 · 未独立核实',loc:'播种后天数及地上干重',rows,unit:'g/m²'}]:[...unique.values()].sort((a,b)=>days(b)-days(a))
 const choices=[],errors=ext.series.filter(s=>s.scope!=='地上部').map(s=>s.source+' · '+s.loc+'　'+s.scope+'，不与地上部干重混用。')
 if(mech.kind)choices.push(mech)
 for(const s of series.slice(0,6)){
  try{choices.push(realSeries(q,s,byid(s.source)||{id:s.source,url:s.url,title:s.title},shapes))}catch(ex){errors.push(s.title+' · '+ex.message)}
 }
 if(rows.length&&!choices.some(x=>x.kind==='fit'))throw Error(errors.at(-1))
 const onlineIDs=new Set((publications.records||[]).map(p=>p.id))
 const involved=new Set()
 for(const u of choices.filter(c=>c.kind==='fit')){
  if(onlineIDs.has(u.record.source))involved.add(u.record.source)
  for(const m of u.models)if(m.valid&&onlineIDs.has(m.tree.source))involved.add(m.tree.source)
 }
 const screen=publications.stats?{...publications.stats,cached:!!publications.cached,usable:[...onlineIDs],inFit:[...involved]}:null
 return PaperBridge.enrich({query:q,labels,screen,shapeCount:shapes.length,input:{...input,rows:undefined},time:new Date().toISOString(),sources,refs:refs.slice(0,24),count:docs.length,hits:local.hits.length,
    choices,selected:Math.max(0,choices.findIndex(u=>u.kind==='fit')),openCount:(publications.records||[]).length,fulltext:publications.notice,search:publications.query,
    observations:observed.notice,seriesCount:series.length,evidence:{equations:ext.equations.slice(0,40),parameters:ext.parameters.slice(0,50)},
    gaps:[...errors,...(mech.issue?[mech.issue]:[]),...local.blocked.slice(0,4),...ext.gaps.filter(g=>!series.length||!g.startsWith('未发现可追溯')).slice(0,14)],
    pending:local.deferred.map(p=>({title:p.title,missing:p.vars})).slice(0,5)},publications,files)
}
G.GrowthStudy={names,study,parseUser}
})(globalThis)
// @next-script
(function (G) {
'use strict'

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c])
const num = n => Number.isFinite(n) ? n.toLocaleString('zh-CN') : '—'
const list = x => Array.isArray(x) ? x : []
const ids = x => new Set(list(x))
const link = (url, label) => {
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' && !u.username && !u.password)
      return `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
  } catch {}
  return esc(label)
}

function snapshot(a) {
  const s = a.screen
  return Boolean(s.snapshot || s.offlineOnly || a.demo ||
    /快照|留存的历史题录/.test([s.notice, a.fulltext].join(' ')))
}

function scopeText(a) {
  const s = a.screen
  if (!s) return '本机资料'
  return (snapshot(a) ? '快照 · ' : '') + num(list(s.topics).length) + ' 个主题 · ' +
    num(list(s.catalog).length) + ' 条题录 · ' + num(ids(s.bodies).size) + ' 篇全文'
}

function queryDetail(q) {
  const count = q.total == null ? '命中量未返回' : '原始命中 ' + num(q.total)
  return `<div class="nt-query">
    <div><b>${link(q.url, q.db)}</b>　${count}　保留 ${num(q.size)}
      ${q.issue ? '<span class="nt-warning">' + esc(q.issue) + '</span>' : ''}
    </div>
    <code>${esc(q.query)}</code>
  </div>`
}

function matrix(topics, catalog, bodies) {
  if (!topics.length) return '<p>本次未取得分主题检索结果。</p>'
  const dbs = ['PMC','PubMed','Crossref']
  const issues = topics.flatMap(t => list(t.queries)).filter(q => q.issue).length
  const rows = topics.map(t => {
    const papers = catalog.filter(p => list(p.topics).includes(t.id))
    const read = papers.filter(p => bodies.has(p.id)).length
    const qs = list(t.queries)
    const cells = dbs.map(db => {
      const q = qs.find(v => v.db === db)
      const issue = !q || q.issue
      const value = issue && q?.total == null ? '—' : num(q?.size)
      return `<span${issue ? ' class="nt-warning"' : ''}>${value}${issue ? ' <b>!</b>' : ''}</span>`
    }).join('')
    return `<details class="nt-row">
      <summary class="nt-grid">
        <span>${esc(t.label)}</span>${cells}
        <strong>${num(papers.length)}</strong><span class="nt-read">${num(read)}</span>
      </summary>
      <div class="nt-detail">
        <div class="nt-total">${esc(t.label)} · 去重后 ${num(papers.length)} 条，取得 ${num(read)} 篇全文</div>
        ${qs.map(queryDetail).join('')}
      </div>
    </details>`
  }).join('')
  return `<div class="nt-head">
    <h4>各库保留的题录</h4>
    ${issues ? '<span class="nt-warning">' + num(issues) + ' 项检索未完整返回</span>' : ''}
    <span>展开主题可查看原始命中量和检索式</span>
  </div>
  <div class="nt-table">
    <div class="nt-grid nt-label"><span>研究主题</span><span>PMC</span><span>PubMed</span><span>Crossref</span><span>去重</span><span class="nt-read">全文</span></div>
    ${rows}
  </div>
  <div class="nt-tip">同一论文可出现在多个数据库或主题中，行列均不可直接相加。Crossref 按题名模糊匹配，原始命中量包含未通过筛选的记录。</div>`
}

function screening(a) {
  const s = a.screen
  if (!s) return ''
  const topics = list(s.topics), catalog = list(s.catalog)
  const labels = new Map(topics.map(t => [t.id, t.label]))
  const bodies = ids(s.bodies), local = ids(s.local), rank = ids(s.rank)
  const failed = ids(s.failed), attempted = ids(s.attempted), retained = ids(s.usable)
  const executed = ids(s.executed), fit = ids(s.inFit), compared = ids(s.compared)
  const count = set => [...set].filter(id => bodies.has(id)).length
  const chosen = list(a.choices)[a.selected]
  const used = new Set()
  if(chosen?.bridge?.top)used.add(chosen.bridge.top)
  if (chosen?.kind === 'fit') {
    const curve = list(chosen.models).find(m => m.id === chosen.top)
    if (chosen.record?.source) used.add(chosen.record.source)
    if (curve?.tree?.source) used.add(curve.tree.source)
  }
  const historical = snapshot(a)
  const mode = historical ? '历史题录快照' : s.cached ? '检索缓存' : s.metadataCache ? '题录缓存' : '多库检索'
  const when = new Date(s.at)
  const date = Number.isFinite(when.getTime())
    ? when.toLocaleString('zh-CN', {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}) : ''
  const counts = [
    ['去重题录', catalog.length], ['取得全文', bodies.size],
    ['已复算方程', count(executed)], ['参与截光比较', count(compared)]
  ]
  const mark = id => {
    const states = []
    if (used.has(id)) states.push('当前曲线采用')
    if (compared.has(id)) states.push('参与光截获模型比较')
    if (executed.has(id)) states.push('已复算方程')
    if (fit.has(id)) states.push('参与时间拟合')
    if (local.has(id)) states.push('本机补充')
    if (failed.has(id)) states.push('未取到全文')
    if (!states.length) states.push(bodies.has(id)
      ? retained.has(id) ? '已保留全文资料' : '已取得全文'
      : rank.has(id) ? '待取全文' : '仅题录')
    return states.join(' · ')
  }
  const priority = id => used.has(id) ? 0 : executed.has(id) ? 1 : fit.has(id) ? 2 :
    bodies.has(id) ? 3 : local.has(id) ? 4 : failed.has(id) ? 5 : rank.has(id) ? 6 : 7
  const citations = [...catalog].sort((p,q) => priority(p.id) - priority(q.id)).map(p => {
    const meta = [p.year, p.pmcid || p.doi || p.id, list(p.dbs).join(' / '),
      list(p.topics).map(id => labels.get(id)).filter(Boolean).join('、')].filter(Boolean).join(' · ')
    return `<li><span class="nt-status${priority(p.id) < 3 ? ' nt-used' : ''}">${esc(mark(p.id))}</span>
      ${link(p.url,p.title || p.id)}<div class="nx-note">${esc(meta)}</div></li>`
  }).join('')
  const supplement = [...local].map(id => {
    const p = list(a.sources).find(r => r.id === id)
    return '<li>' + link(p?.url, p?.title || id) + ' <span class="nx-note">' + esc(id) + '</span></li>'
  }).join('')
  const lines=[...bodies].sort((v,w)=>priority(v)-priority(w)).map(id=>{
    const meta=s.disposition?.[id], p=catalog.find(v=>v.id===id)
    return '<li>'+link(p?.url,id)+'　'+esc(meta?.state||mark(id))+'<div class="nx-note">'+esc(p?.title)+' · 式子线索 '+num(meta?.eqCount)+' · 表格 '+num(meta?.grids)+'</div></li>'
  }).join('')
  const rest = [...rank].filter(id => !attempted.has(id)).length
  const note = historical ? '题录与命中量按快照日期展示。' : ''
  return `<section class="nt-view" aria-label="文献检索与筛选">
    <div class="nt-meta"><strong>${mode}</strong><span>${esc(s.source)}</span><time>${esc(date)}</time></div>
    <div class="nx-counts">${counts.map(([label,n]) => '<div>' + label + '<strong>' + num(n) + '</strong></div>').join('')}</div>
    <div class="nt-flow">${note}已请求 ${num(attempted.size)} 篇全文，${num(failed.size)} 篇未取得，另有 ${num(rest)} 篇待取。${compared.size ? '其中 ' + num(count(compared)) + ' 篇已取得的全文参与光截获模型比较。' : ''}另有 ${num(count(fit))} 篇提供时间拟合的观测或函数形状，可能与方程复算重叠。</div>
    ${local.size ? '<details class="nt-local"><summary>本机另补 ' + num(local.size) + ' 篇原文摘录，单独计数</summary><ol>' + supplement + '</ol></details>' : ''}
    ${matrix(topics,catalog,bodies)}
    ${lines?'<details class="nt-fold"><summary>已读全文逐篇核对 · '+num(bodies.size)+' 篇</summary><p>专用提取器读取结构化正文与表格。下面的线索计数只统计另行保留的片段，每篇最多 12 条文本及 3 张表。未能配对的条目仍可点开原文核对。</p><ol class="nx-citations">'+lines+'</ol></details>':''}
    ${citations ? '<details class="nt-fold"><summary>题录与使用情况 · ' + num(catalog.length) + ' 条</summary><ol class="nx-citations">' + citations + '</ol></details>' : ''}
    <details class="nt-fold"><summary>检索范围与全文筛选</summary>
      <p>${esc(s.notice || '')}</p>
      <p>从有 PMCID 的题录中筛选全文候选，优先考虑生长、干物质、光截获与氮平衡等题名线索，并兼顾各主题。共 ${num(rank.size)} 篇候选，本轮上限 ${num(s.limit)} 篇。题名筛选可能遗漏相关论文。</p>
      ${failed.size ? '<p class="nt-warning">未取得全文的编号　' + esc([...failed].join('、')) + '</p>' : ''}
    </details>
    ${a.observations ? '<div class="nt-tip">' + esc(a.observations) + '</div>' : ''}
  </section>`
}

G.TopicView = {screening, scopeText}
})(globalThis)
// @next-script
(function(G){
'use strict'
function render(a,u,{classic,esc:e,f,link,tbl,fold,plot,papers,scopeText}){
 if(!a.articles?.length)return classic(a)
 const b=u?.bridge,all=a.articles.flatMap(d=>d.cards),count=all.length
 const nested=(name,body)=>'<details><summary>'+e(name)+'</summary>'+body+'</details>'
 function spark(c){
  const data=c.points,vals=data.map(p=>p.y),lo=Math.min(...vals),hi=Math.max(...vals),start=data[0].x,end=data.at(-1).x
  if(hi===lo||start===end||!Number.isFinite(hi-lo)||!Number.isFinite(end-start))return ''
  const line=data.map(({x,y})=>(6+330*(x-start)/(end-start)).toFixed(2)+','+(76-67*(y-lo)/(hi-lo)).toFixed(2)).join(' ')
  return `<figure class="pb-mini"><figcaption>${e(c.yLabel+' · '+c.yUnit)}　${f(lo,3)} – ${f(hi,3)}</figcaption><svg viewBox="0 0 345 82" role="img" aria-label="${e(c.name)}"><path d="M6 9V76H336" stroke="#d8e4d9" fill="none"/><path d="M6 42H336" stroke="#d8e4d9" stroke-dasharray="3 6"/><polyline fill="none" stroke="#247357" stroke-width="2.7" points="${line}"/></svg><figcaption>${e(c.xLabel)}　${f(start,3)} – ${f(end,3)} ${e(c.xUnit)}</figcaption></figure>`
 }
 function card(c,group){
  const v=group||[c],rue=c.kind==='rue'
  const pars=group?tbl(['分组','k','原表数值与区间','位置'],v.map(cc=>[cc.group,cc.parameters[0].value,cc.parameters[0].raw,cc.parameters[0].loc])):
   tbl(['符号','含义','数值','单位','提取位置'],c.parameters.map(p=>[p.key,p.label,p.value,p.unit,p.loc]))
  const stages=c.kind==='partition'&&c.comparisons?'<p>按同年对照计算生殖器官干重的相对变化。阶段持续天数由原表四舍五入后的数据反推，未作为独立观测。</p>'+tbl(['年份','处理','末期生殖干重 (g/m²)','相对 CK',...c.stages.map(t=>t+' (天)')],c.comparisons.map(row=>[row.year,row.treatment,f(row.reproductive),f(row.relative)+'%',...row.days.map(v=>f(v))])):''
  const note=group?'共 '+v.length+' 组，每组分别计算。下图展示首组 '+c.group+'。同一论文中的分组不算作独立研究，未用目标试验挑选其中最优的系数。':c.summary
  const reason=c.kind==='logistic'?'该试验按'+c.xLabel+'记时，器官范围也需核对。仅复现原试验的累积过程。':group?'各组曲线均保留在复算记录中。':''
  return `<section class="pb-eq"><h4>${e(c.name)}　<small>${e(c.formulaLoc)}</small></h4><pre>${e(c.formula)}</pre><p>${e(note)}</p>${rue?'<p class="pb-rue">跨年计算 <strong>'+f(c.predicted)+' g/m²</strong>　原表观测 '+f(c.observed)+' g/m²　相对偏差 '+f(c.relative)+'%</p>':spark(c)}${pars}${stages}
   ${reason?'<p>'+e(reason)+'</p>':''}
   ${nested('原式、取值依据和适用限制','<pre>'+e([c.rawFormula,...(!group?c.parameters.map(p=>p.key+'　'+p.raw):[])].join('\n'))+'</pre><ul>'+[...c.assumptions,...c.checks].map(t=>'<li>'+e(t)+'</li>').join('')+'</ul>')}
  </section>`
 }
 function article(d){
  const multiple=d.cards.length>1&&d.cards.every(c=>c.kind==='beer-par')
  const used=b?.models.find(m=>m.id===d.id)
  const desc=used?'参与比较 · '+used.name:multiple?d.cards.length+' 组消光系数':d.cards[0].kind==='logistic'?'干物质与氮积累':d.cards[0].name
  return `<details class="pb-doc"><summary>${e(d.id===b?.top?'首选依据 · '+used.name:desc)}　<small>${e(d.id+' / '+d.origin)}</small></summary><p>${link(d.url,d.title)}<br><span class="nx-note">${e(d.doi||'未附 DOI')}</span></p>${multiple?card(d.cards[0],d.cards):d.cards.map(c=>card(c)).join('')}</details>`
 }
 const docStat=a.articles.length+' 份来源 · '+count+' 组计算'
 const first=b?.top
 const docs='<p>展开一篇可查看原式、参数出处与计算结果。同一论文的多个处理分别计算，只有匹配作物和输入变量的关系才能参加田间比较。</p>'+[...a.articles].sort((v,w)=>Number(w.id===first)-Number(v.id===first)).map(article).join('')
 if(!b)return '<div class="nx-pane nx-list">'+fold(1,'原文复算',docStat,docs,true)+'</div><p class="nx-caption">'+e(u?.kind==='fit'?'当前序列或文献缺少可配对的叶面积指数与消光系数。下方单独比较时间曲线。':'上方展示论文复算，以下独立展示本机模型或待补证据。')+'</p>'+classic(a)
 const top=b.models[0],used=b.models.filter(m=>m.k!=null)
 const reference=b.models.find(m=>m.k==null)
 const r=u.record,phase={train:'训练',validation:'验证',test:'测试'}
 const time=u.models.find(m=>m.id===u.top)
 const sentence=top.id==='time'?'线性时间对照在验证期表现最好。':('验证误差较线性时间对照低 '+f((1-top.validationRMSE/reference.validationRMSE)*100,1)+'%。')
 const banner=`<div class="nx-pane nx-summary"><div class="nx-choice"><small>${top.id==='time'?'组内首选':'截光比较 · 组内首选'}</small><h3>${e(top.name)}</h3><p>${e(sentence)}${top.k?'需同期实测叶面积指数。':''}</p><div class="nx-metric">末段测试 RMSE<b>${f(b.testRMSE)}<span>g/m²</span></b></div><div class="nx-facts"><div>验证 RMSE<strong>${f(top.validationRMSE)} g/m²</strong></div><div>测试集<strong>${b.nTest} 个日期</strong></div></div></div>${plot(b)}</div>`
 const note=`<p class="nx-caption pb-caption">${link(r.url,r.title)}　·　${u.rows.length} 个日期　·　${used.length} 篇参与截光比较（${used.filter(m=>m.origin==='在线全文').length} 篇在线，${used.filter(m=>m.origin!=='在线全文').length} 篇本机）</p><p class="pb-scope">${top.k?'首选系数取自 '+link(a.articles.find(d=>d.id===top.id)?.url,top.id)+'。':''}${b.testRMSE>top.validationRMSE*2?'末段误差超过验证期的两倍，后期表现较弱。':''}独立筛选的纯时间曲线「${e(time.name)}」末段误差为 ${f(u.testRMSE)} g/m²。${top.k?'截光模型用于有同期叶面积观测的条件重建。':''}</p>`
 const comparison='<p>'+e(b.scoreRule)+'</p>'+tbl(['候选','论文编号','训练 RMSE','验证 RMSE','测试 RMSE','来源'],b.models.map((m,i)=>[m.name,m.id==='time'?'—':m.id,f(m.trainRMSE),f(m.validationRMSE),i?'—':f(b.testRMSE),m.origin||'时间对照']),0)+
  '<p>干重与误差单位为 g/m²。按日期分为 '+b.nTrain+' 天训练、'+b.nVal+' 天验证、'+b.nTest+' 天测试。每个日期等权，重复值取算术平均。末段仅代表同一生长季，不能推断跨年表现。</p>'+
  '<p>PAR 指光合有效辐射。各文献的总太阳辐射与 PAR 分别计算截获比例，系数不混用。田间干重误差可以比较，无法据此判定哪种辐射定义更好。</p>'
 const terms=`<p>原文给出叶面积指数 LAI 与截光比例 F 的关系及消光系数 k。植序另作一个可检验的假设，单位有效截光日带来的干重增量保持不变。缺少逐日入射辐射时，以梯形积分得到有效截光天数 A。该过程忽略辐射强度的逐日变化、落叶和衰老损失。</p>
  <pre>${e(b.equation)}</pre><p>B 为地上干重。a 为首个观测日的拟合干重，b 为每有效日的干重增量，与文献按能量计的 RUE 单位不同。所有 k 沿用各自论文原值，品种与环境迁移属于假设。</p>`+
  tbl(['模型','a (g/m²)','b (g/m²/d)','k 增加 10% 时末日干重变化 (g/m²)'],b.models.map(m=>[m.name,f(m.params.a,5),f(m.params.b,5),f(m.sensitivity)]))+
  '<p>敏感性计算固定 a、b，只改变该论文的 k。实际推荐仍采用原值。'+e(r.loc)+' '+(r.designUrl?link(r.designUrl,'试验设计')+'　'+link(r.attribution,'数据引用'):'')+'</p>'+
  nested('逐日核对首选模型与观测',tbl(['天数','分组','重复','LAI','F','A（天）','实测','计算','残差'],b.rows.map((x,i)=>{const p=top.points[i];return [x.x,phase[x.split],x.n,f(x.lai,3),f(p.fraction,4),f(p.effective,3),f(x.y),f(p.y),f(p.y-x.y)]})))
 return banner+note+'<div class="nx-pane nx-list">'+fold(1,'模型比较',b.models.length+' 个候选',comparison)+fold(2,'论文方程与参数',docStat,docs)+fold(3,'建模过程与检验','数据划分 · 参数敏感性',terms)+fold(4,'检索与题录',scopeText(a),papers(a))+fold(5,'独立对照 · 纯时间曲线',time.name,classic(a))+'</div>'
}
G.PaperView={render}
})(globalThis)
// @next-script
(function(G){
'use strict'
const esc=s=>String(s??'').replace(/[<>&"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const f=(n,d=2)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('zh-CN',{maximumFractionDigits:d}):'—'
const link=(href,title)=>{try{const u=new URL(href);if(u.protocol==='https:'&&!u.username&&!u.password)return `<a target="_blank" rel="noopener noreferrer" href="${esc(u.href)}">${esc(title)} ↗</a>`}catch{}return esc(title)}
const ul=arr=>'<ul>'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
const tbl=(cols,rows,hi=-1)=>`<div class="table-wrap"><table><thead><tr>${cols.map(c=>'<th>'+esc(c)+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>'<tr'+(hi===i?' class="nx-best"':'')+'>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const fold=(n,title,stat,body,open=false)=>`<details${open?' open':''}><summary><span class="nx-k">0${n}</span>${esc(title)}<span class="nx-stat">${esc(stat)}</span></summary><div class="nx-inner">${body}</div></details>`
const list=arr=>'<ol>'+arr.map(x=>'<li>'+x+'</li>').join('')+'</ol>'
const best=u=>u.models.find(m=>m.id===u.top)
const palette=['#126044','#b88b43','#6996a6','#a2b3a1']
function plot(u){
 const field=u.kind==='fit',obs=field?u.rows:[],good=u.models.filter(m=>m.valid)
 const series=[best(u),...good.filter(m=>m.id!==u.top).slice(0,u.conditional?3:field?2:3)]
 const data=[...obs,...series.flatMap(m=>m.points)]
 const xmax=Math.max(...data.map(p=>p.x)),xmin=0,peak=Math.max(1,...data.map(p=>p.y))
 const tick=10**Math.floor(Math.log10(peak/4)),dy=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].map(n=>n*tick).find(n=>n*4>=peak)
 const W=630,H=218,x0=52,x1=612,y0=180,y1=10
 const X=x=>x0+(x-xmin)/(xmax-xmin)*(x1-x0),Y=y=>y0-y/(4*dy)*(y0-y1)
 const t=(x,y,v,a='middle')=>`<text x="${x}" y="${y}" font-size="11.5" text-anchor="${a}" fill="#77877e">${esc(v)}</text>`
 let g=''
 if(field){
   const vd=u.rows[u.nTrain].x,td=u.rows[u.nTrain+u.nVal].x
   g=`<rect x="${X(vd)}" y="${y1}" width="${x1-X(vd)}" height="170" fill="#f2f6eb"/><rect x="${X(td)}" y="${y1}" width="${x1-X(td)}" height="170" fill="#faf2e4"/>`+t((X(td)+X(vd))/2,23,'验证')+t((X(td)+x1)/2,23,'测试')
 }
 for(let i=0;i<=4;i++){
  const y=Y(i*dy)
  g+=`<path d="M${x0} ${y} H${x1}" stroke="#dfe6df" stroke-width=".9" ${i?'stroke-dasharray="3 4"':''}/>`+t(x0-10,y+4,f(i*dy,3),'end')
 }
 for(let i=0;i<=5;i++){const v=Math.round(xmax*i/5);g+=t(X(v),201,v)}
 const key=series.map((m,i)=>`<span><i style="border-color:${palette[i]}"></i>${esc(m.name)}</span>`)
 const paths=series.map((m,i)=>{
  let points=m.points
  if(field){
    if(!u.conditional){const [start,end]=m.domain
    points=Array.from({length:145},(_,j)=>{const x=j===144?end:start+(end-start)*j/144;return {x,y:PlantFit.predict(m,x)}})}
  }
  const path=points.map(({x,y})=>X(x).toFixed(2)+' '+Y(y).toFixed(2)).join(' L')
  const end=points.at(-1)
  return `<path d="M${path}" fill="none" stroke="${palette[i]}" stroke-width="${i?1.9:3.1}" stroke-linejoin="round" ${i===2?'stroke-dasharray="7 4"':i===3?'stroke-dasharray="2 5"':''}><title>${esc(m.name)}</title></path><circle cx="${X(end.x)}" cy="${Y(end.y)}" r="${i?2.6:4}" fill="${palette[i]}" stroke="#fff"/>`
 })
 g+=paths.reverse().join('')
 if(field){key.push('<span><i class="point"></i>观测</span>');g+=obs.map(r=>`<circle cx="${X(r.x)}" cy="${Y(r.y)}" r="3.5" fill="#213d32" stroke="white" stroke-width="1.2"><title>第 ${r.x} 天 · ${f(r.y)} g/m²</title></circle>`).join('')}
 return `<div class="nx-chart"><div class="nx-chart-head"><h3>${field?(u.record.scope||'地上部')+'干重':'地上干重'}随时间变化</h3><span>天　/　g/m²</span></div><div class="nx-key">${key.join('')}</div><svg role="img" aria-label="生长模型干重曲线对照" viewBox="0 0 ${W} ${H}">${g}</svg><p class="nx-caption">${u.conditional?'按观测日连线，阴影为验证段和测试段。截光曲线使用当日实测叶面积指数。':field?'显示排名靠前的 '+series.length+' 条曲线。阴影标明验证期和最终测试期。':'同一文献的结构对照，曲线表示地上干重。收获干重另按收获关系计算。'}</p></div>`
}
function summary(u){
 const m=best(u),field=u.kind==='fit',v=u.weather||{}
 const facts=field?['验证误差',f(m.validationRMSE)+' g/m²','测试集',u.nTest+' 个日期']:['模拟成熟',m.days+' 天','地上干重',f(m.mass)+' g/m²']
 const why=field?'按验证误差和复杂度选定。最后 '+u.nTest+' 个观测日仅用于测试。':(u.borrow?'参照作物为 '+u.borrow+'。':'')+'在 '+m.passed+' 组扰动下可计算，保留 '+m.count+' 条关系。未做田间校准。'
 return `<div class="nx-pane nx-summary"><div class="nx-choice"><small>${u.borrow?'借用情景':field?'推荐曲线':'推荐结构'}</small><h3>${esc(m.name)}</h3><p>${esc(why)}</p><div class="nx-metric">${field?'末段测试误差 · RMSE':'模拟收获干重'}<b>${f(field?u.testRMSE:m.harvest)}<span>g/m²</span></b></div><div class="nx-facts"><div>${facts[0]}<strong>${facts[1]}</strong></div><div>${facts[2]}<strong>${facts[3]}</strong></div></div></div>${plot(u)}</div>`
}
function comparison(u){
 const field=u.kind==='fit'
 const cols=field?['候选曲线','训练 RMSE','验证 RMSE','复杂度','总分','状态']:['候选结构','关系数','成熟天数','收获干重','扰动通过','扰动下收获范围']
 const rows=u.models.map(m=>field?[m.name,f(m.trainRMSE),f(m.validationRMSE),m.complexity,f(m.score,4),!m.valid?m.reason:m.id===u.top?'推荐':'通过']:[m.name,m.count,m.days??'—',f(m.harvest),m.passed+'/'+u.stress.length,m.valid?f(m.low)+' – '+f(m.high):m.reason])
 return '<p>'+esc(u.scoreRule)+'</p>'+tbl(cols,rows,u.models.findIndex(m=>m.id===u.top))+'<p class="nx-note">干重和误差单位均为 g/m²。'+(field?'测试数据只评估已选曲线。':'各结构共用同一篇论文和参数，不构成独立证据。')+'</p>'
}
function trace(u){
 if(u.kind==='fit'){
  const m=best(u),r=u.record
  return `<p>${link(r.url,r.title)}${r.designUrl?' · '+link(r.designUrl,'试验设计')+' · '+link(r.attribution,'引用方式'):''} · ${esc(r.loc)}。${esc(r.rawUnit?'原始单位 '+r.rawUnit+'，乘以 '+r.multiplier+' 后换算为 g/m²。':'干重单位为 g/m²。')}${esc(r.timeLabel||'')}。x 是天数，t 是标准化时间，B 为干重。</p><pre>${esc(m.equation)}\n${esc(JSON.stringify(m.params,null,2))}</pre>`+
   u.models.filter(z=>z.tree.op==='article').map(z=>'<p>'+esc(z.name+' · '+z.tree.source+' · '+z.tree.loc+'。仅迁移函数形状，将时间标准化，系数用本组训练段重估。')+'</p><pre>'+esc(z.tree.raw)+'</pre>').join('')+
   '<details><summary>其余通过检查的方程</summary>'+u.models.filter(z=>z.valid&&z.id!==m.id).map(z=>'<pre>'+esc(z.name+'　'+z.equation+'\n'+JSON.stringify(z.params))+'</pre>').join('')+'</details>'+
   '<details><summary>观测、拟合值与残差</summary>'+tbl(['天数','阶段','观测干重','预测干重','预测 − 观测'],u.rows.map((z,i)=>[z.x,({train:'训练',validation:'验证',test:'测试'})[z.split],f(z.y,4),f(m.points[i].y,4),f(m.points[i].y-z.y,4)]))+'</details>'
 }
 const r=u.reference
 return `<p>${link(r.doi?'https://doi.org/'+r.doi:'',r.paper)} · ${esc(u.cultivar)}。PDF 第 ${r.page} 页，第 ${r.line} 行。${esc(r.table)}</p><pre>${esc(r.raw)}</pre><p>${esc(r.maxVar)} = ${r.cap}，依据第 ${r.capPage} 页高密度情景设定。CO₂ 和热害乘数为 1。每日先累积有效温度，两段截光取较小值。</p>`+
  u.equations.map(q=>`<details><summary>第 ${q.page} 页 · 式 ${esc(q.no)}　${esc(q.lhs)}　${esc(q.kind)}</summary><pre>${esc(q.lhs+' = '+q.rhs+'\n'+q.raw)}</pre></details>`).join('')+
  '<details><summary>品种参数与单位依据</summary>'+tbl(['参数','取值','原文注释'],Object.entries(u.parameters).map(([k,v])=>[k,v,r.notes[k]||'原文注释待核']))+'</details>'
}
function validation(u){
 let out=list(u.rounds.map(r=>esc(r.summary)))
 if(u.kind==='fit')out+='<p>按时间顺序划分 '+u.nTrain+' 个训练日、'+u.nVal+' 个验证日和 '+u.nTest+' 个测试日。测试误差来自同一生长季的末段，跨地点、跨品种和跨年度表现还需单独检验。不要反复依据测试误差筛选方程。</p>'
 else out+='<p>各情景与基准只改变一个环境变量。表中为模拟收获干重（g/m²）。</p>'+tbl(['温度 ℃','辐射 MJ/m²',...u.models.map(m=>m.name)],u.stress.map(s=>[f(s.env.t),f(s.env.rad),...s.values.map(v=>f(v))]))
 return out+ul(u.warnings)
}
function scopeText(a){
 if(a.screen?.multi)return TopicView.scopeText(a)
 if(a.articles.length)return a.articles.length+" 篇本机资料已运行"
 const s=a.screen
 if(!s)return a.input.online?'检索未完成':'本地资料'
 return (s.topicCount==null?'主题总数未返回':'主题命中 '+f(s.topicCount,0))+' · 取得正文 '+s.bodies.length
}
function screening(a){
 if(a.screen?.multi)return TopicView.screening(a)
 const s=a.screen
 if(!s)return '<p>'+esc([a.fulltext,a.observations].filter(Boolean).join(' '))+'</p>'
 const qlabel=s.source==='NCBI PMC'?'https://pmc.ncbi.nlm.nih.gov/?term=':'https://europepmc.org/search?query='
 const linkQuery=(q,text)=>link(qlabel+encodeURIComponent(q),text)
 const selected=a.choices[a.selected],used=new Set()
 if(selected?.record?.source)used.add(selected.record.source)
 if(selected?.kind==='fit'&&best(selected)?.tree?.source)used.add(best(selected).tree.source)
 const status=id=>used.has(id)?'当前曲线采用':s.inFit.includes(id)?'参与候选建模':s.usable.includes(id)?'已提取片段或表格':s.bodies.includes(id)?'已取正文，未提取':s.failed.includes(id)?'正文未取得':s.rank.includes(id)?'尚未读取':'题名筛除'
 const title=t=>t==null?'未返回':f(t,0)
 const sub=selected?.kind==='fit'?'当前观测来自 '+esc(selected.record.title)+'。':selected?'当前机制来自 '+esc(selected.reference.paper)+'。':'暂无可推荐的模型。'
 const count=s.catalog.filter(p=>used.has(p.id)).length
 const records=s.catalog.map(p=>'<li>'+link(p.url,p.title)+'<br><span class="nx-note">'+esc([p.id,p.year,status(p.id)].filter(Boolean).join(' · '))+'</span></li>').join('')
 return `<div class="nx-counts"><div>物种命中<strong>${title(s.speciesCount)}</strong></div><div>生长主题<strong>${title(s.topicCount)}</strong></div><div>已筛题录<strong>${s.catalog.length}</strong></div><div>取得正文<strong>${s.bodies.length}</strong></div></div>
 <p>${esc(s.source)} · ${esc(new Date(s.at).toLocaleString('zh-CN'))}${s.cached?'（15 分钟内缓存）':''}。仅统计开放获取论文，按物种名在题名或摘要中匹配，再加生长主题词。${linkQuery(s.speciesQuery,'全部物种结果')}　${linkQuery(a.search,'全部主题结果')}</p>
 <p>${esc(a.fulltext)} ${sub}本轮在线论文中，${s.inFit.length} 篇提供了参与拟合的时序或函数形状，${count} 篇用于当前推荐。实测数据库和本机资料单独计数。</p>
 <details><summary>查看 ${s.catalog.length} 条题录与筛选结果</summary><p>最多合并 120 条去重题录，优先纳入物种名出现在题名且匹配核心生长词的记录。按生物量、模型、时间和目标词等题名线索排序，排除撤稿、综述与部分无关研究。${s.rank.length} 条通过题名初筛。题名筛选可能遗漏相关论文。</p><ol class="nx-citations">${records}</ol></details>
 <details><summary>核查检索式与获取范围</summary><p>物种检索</p><pre>${esc(s.speciesQuery)}</pre><p>生长主题检索</p><pre>${esc(a.search)}</pre><p>本次最多请求 ${s.limit} 篇全文。正文按结构解析，单篇最多保留 12 段候选文本与 3 张表，每表最多 50 行。该批次未覆盖数据库的全部内容。</p></details>
 <p class="nx-note">${esc(a.observations)}</p>`
}


function papers(a){
 const entries=[...a.sources,...a.refs]
 const sources=entries.map(p=>link(p.url,p.title||p.id)+'<br><span class="nx-note">'+esc([p.id,p.year,p.doi,p.tables!=null?(p.tables+' 张表'):'本机文献索引'].filter(Boolean).join(' · '))+'</span>')
 const ev=(name,rows)=>rows.length?'<details><summary>'+esc(name)+' · '+rows.length+'</summary>'+list(rows.map(z=>esc(z.source+'　'+z.loc)+'<br>'+esc(z.text)))+'</details>':''
 return screening(a)+
  '<p>本机 '+a.count+' 份资料，匹配 '+a.hits+' 份。显示去重后的外部来源与至多 24 条本机记录。提取的文本须回查原文，时间曲线对照另提取干重与时间的函数形状（本次 '+a.shapeCount+' 项），重新拟合系数。未执行论文中的代码。机制模拟与实测拟合分别排名，默认选择有效观测日期较多的单组数据。</p>'+(sources.length?'<details><summary>已保留的全文与本机来源 · '+sources.length+'</summary>'+list(sources)+'</details>':'')+ev('方程线索',a.evidence.equations)+ev('参数线索',a.evidence.parameters)+
  (a.pending.length?'<p>尚未配齐的变量</p>'+ul(a.pending.map(x=>x.title+' · '+x.missing.join('、'))):'')+
  (a.gaps.length?'<details><summary>未入模原因与缺口</summary>'+ul(a.gaps)+'</details>':'')
}
function classic(a){
 const u=a.choices[a.selected]
 if(!u)return `<div class="nx-pane nx-empty"><h3>还缺可比较的地上干重序列</h3><p>${esc(a.query)} 的现有证据无法支持模型排名。可补充同一试验至少 8 个观测日的干重，或在研究设置中指定参照作物，作独立的借用情景。</p>${ul(a.gaps.slice(0,3))}</div><div class="nx-pane nx-list">${fold(1,'文献与缺口',scopeText(a),papers(a),true)}</div>`
 const field=u.kind==='fit',v=u.weather
 const context=field?link(u.record.url,u.record.title)+'　·　'+esc('地上干重')+'　·　'+u.rows.length+' 个观测日':esc('恒定环境　'+v.t+' ℃　/　日辐射 '+v.rad+' MJ/m²　/　水分亏缺 '+v.arid+'　·　'+u.cultivar)
 return summary(u)+`<p class="nx-caption" style="margin:5px 4px 17px;overflow-wrap:anywhere">${context}</p>`+
  '<div class="nx-pane nx-list">'+fold(1,'模型比较',u.models.filter(m=>m.valid).length+' / '+u.models.length+' 个候选通过',comparison(u))+
  fold(2,'方程与参数',field?u.rows.length+' 个观测日':u.equations.length+' 条关系 · '+Object.keys(u.parameters).length+' 项参数',trace(u))+
  fold(3,'迭代与验证',field?'按时间留出测试':'环境扰动检查',validation(u))+
  (u.bridge?'':fold(4,'文献与证据',a.screen?scopeText(a):a.hits+' 份本地命中',papers(a)))+'</div>'
}
function render(a){return PaperView.render(a,a.choices[a.selected],{classic,esc,f,link,tbl,fold,plot,papers,scopeText})}
G.NxShow={render,esc,link,best,scopeText}
})(globalThis)
// @next-script
(function(){
const leaf=(x,y,angle,scale,squash=1,mirror=1)=>{
 const veins=[]
 for(let i=1;i<14;i++){
  const t=i/15,l=138*t,w=32*Math.sin(Math.PI*t)**.84
  const D=1-0.6*t
  for(const s of [-1,1]){
   const u=t+.085*D*(s<0?1.6:1.1),v=l+32*D
   veins.push(`<path d="M${3*Math.sin(3*t)} ${-l} Q${.7*s*w} ${-l-7} ${s*30*Math.sin(Math.PI*u)} ${-v}" opacity="${i%2===0?.75:.46}"/>`)
  }
 }
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale*mirror*squash} ${scale})">
 <path fill="url(#nxLeaf)" d="M0 0 C-29 -12 -47 -51 -19 -105 Q-9 -126 2 -143 C6 -117 30 -113 34 -77 Q42 -24 0 0Z"/>
 <path d="M-1 12C-1 -15 7 -71 2 -139" stroke-width="1.8"/>${veins.join('')}</g>`
}
const pod=(x,y,a,s)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
<path fill="#e1e7c4" d="M0 0Q-12 8 -11 17 Q-10 26 -15 36 Q-17 47 -12 57 Q-12 68 -5 77 L1 87L2 76Q11 69 9 58Q7 49 11 41 Q14 33 11 24Q15 10 0 0Z"/>
<path d="M0 0Q9 13 6 29 Q4 43 4 60L1 80 M0 3 Q-7 10 -8 23Q-15 59 -4 74"/>
<g fill="#d5dfb4"><ellipse cy="16" rx="7.4" ry="9"/><ellipse cx="-2" cy="38" rx="9.5" ry="11.5"/><ellipse cx="-2" cy="61" rx="8" ry="10.5"/></g></g>`
document.querySelector('.nx-art').innerHTML=`<svg viewBox="0 0 380 265" fill="none" stroke="#487c57" stroke-width=".83" stroke-linecap="round" stroke-linejoin="round">
<defs><linearGradient id="nxLeaf" x1=".05" x2=".85" y1=".6" y2=".25"><stop stop-color="#abc4a1"/><stop offset=".52" stop-color="#d6e4ca"/><stop offset="1" stop-color="#dbe7c8"/></linearGradient></defs>
<circle cx="194" cy="125" r="115" stroke-dasharray="2 5" stroke="#93ac8f"/><circle cx="194" cy="125" r="91" stroke-width=".6" stroke="#c3cfb7"/>
<g stroke-width="2"><path d="M146 270Q178 194 195 128 L217 69 M163 232 Q198 145 273 125M186 163Q163 103 99 92M198 124L170 85 M179 180Q157 144 121 157M187 161Q231 143 227 175"/></g>
${leaf(104,92,-79,.64,1.09)}${leaf(104,92,-40,.68,1.01,-1)}${leaf(111,95,-120,.56,1.01)}${leaf(216,73,-12,.49,1.1,-1)}${leaf(200,117,37,.86,.96)}${leaf(170,88,-28,.58,.94)}${leaf(268,126,64,.76,.98,-1)}${leaf(268,126,110,.7,1.09,-1)}${leaf(263,129,148,.42,.96)}
${leaf(124,156,-97,.72,1.06)}${leaf(124,156,-144,.72,.98,-1)}
${pod(223,161,-21,.85)}${pod(221,161,8,1.06)}${pod(163,163,19,.8)}
</svg>`
})()
