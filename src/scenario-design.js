/* Finite-scenario, two-action, fixed-design minimax regret. Offline, no dependencies. */
(function(G){
'use strict'
const ensure=(ok,msg)=>{if(!ok)throw new Error(msg)}
const bounded=x=>Number.isFinite(x)&&Math.abs(x)<Number.MAX_VALUE/32
const positiveOrZero=x=>bounded(x)&&x>=0
const indices=(n,m)=>Array.from({length:n},(_,j)=>j).filter(j=>(m>>>j)&1)
const first=m=>31-Math.clz32(m&-m)
const within=(a,b)=>a<=b+32*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b))

function normalize(input){
 ensure(input&&typeof input==='object','缺少试验设置。')
 const {tests,scenarios,r=0,k=0,t=0}=input
 ensure(Array.isArray(tests)&&tests.length<=14,'最多支持 14 项候选观测。')
 ensure(Array.isArray(scenarios)&&scenarios.length>=1&&scenarios.length<=24,'需要 1 至 24 个候选情景。')
 ensure(positiveOrZero(r),'可容忍损失须为非负有限数。')
 for(const x of [k,t])ensure(Number.isSafeInteger(x)&&x>=0&&x<=14,'丢样和异常上限须为 0 至 14 的整数。')
 const n=tests.length,N=1<<n,ids=new Set(),bounds=new Map(),cost=new Float64Array(N),bits=new Uint8Array(N)
 const details=Array.from(tests,(z,j)=>{
  ensure(z&&typeof z==='object','第 '+(j+1)+' 项观测无效。')
  const {id,eta,beta=0,group=''}=z
  ensure(typeof id==='string'&&id.trim()&&!ids.has(id),'观测编号须为不重复的非空字符串。')
  ids.add(id)
  ensure(positiveOrZero(z.cost)&&positiveOrZero(eta)&&positiveOrZero(beta),'第 '+(j+1)+' 项的成本及误差上界须为非负有限数。')
  ensure(typeof group==='string'&&group===group.trim()&&(!beta||group),'共同偏移须有明确的批次分组，独立误差请将偏移界设为零。')
  ensure(!bounds.has(group)||bounds.get(group)===beta,'同一批次的偏移上界必须一致。')
  bounds.set(group,beta)
  return {id,cost:z.cost,eta,beta,group}
 })
 ids.clear()
 for(const h of scenarios){
  ensure(h&&typeof h.id==='string'&&h.id.trim()&&!ids.has(h.id),'情景编号须为不重复的非空字符串。')
  ids.add(h.id)
  ensure(bounded(h.g)&&Array.isArray(h.mu)&&h.mu.length===n&&Array.from(h.mu).every(bounded),'情景收益和预测须为有限数，顺序及数量须与观测列一致。')
 }
 for(let m=1;m<N;m++){
  const prev=m&(m-1)
  cost[m]=cost[prev]+details[first(m)].cost
  bits[m]=bits[prev]+1
 }
 const budget=input.budget??cost[N-1]
 ensure(Number.isFinite(budget)&&budget>=0,'预算须为非负有限数。')
 return {tests:details,hs:scenarios,r,k,t,n,N,budget,bits,cost,d:new Uint8Array(N),bad:new Uint16Array(N)}
}
function checkMask(s,m){
 ensure(Number.isInteger(m)&&m>=0&&m<s.N,'观测组合的编号超出当前列范围。')
}

/* Each selected test allows an interval of biases. Intervals in the same group
   admit a common value iff they intersect pairwise. Invalid intervals must be
   discarded. On keeping vertex u we must discard all neighbours of u.
   d[m] is the smallest number of deletions, bad[m] an attaining set.
   No grid over nuisance biases, no search over measurement values. */
function distance(s,centers,mult,mask){
 const {n,tests,d,bad,bits}=s
 const lo=[],hi=[],edges=new Uint16Array(n)
 let invalid=0
 for(let a=0;a<n;a++){
  const z=tests[a],radius=mult*z.eta,bound=mult*z.beta
  lo[a]=Math.max(-bound,centers[a]-radius)
  hi[a]=Math.min(bound,centers[a]+radius)
  // Closed intervals. Guard roundoff at a shared endpoint in measured units.
  if(lo[a]>hi[a]+1e-10){invalid|=1<<a;continue}
  for(let b=0;b<a;b++){
   if(tests[b].group!==z.group || (invalid>>b)&1)continue
   if(lo[a]>hi[b]+1e-10||lo[b]>hi[a]+1e-10){
    edges[a]|=1<<b; edges[b]|=1<<a
   }
  }
 }
 for(let m=1;m<=mask;m++){
  const a=first(m),prev=m&(m-1),adj=prev&edges[a]
  if((invalid>>a)&1 || (adj && 1+d[prev]<bits[adj]+d[prev^adj])){
   bad[m]=bad[prev]|(1<<a);d[m]=1+d[prev]
  }else{
   const rest=prev^adj
   bad[m]=bad[rest]|adj;d[m]=d[rest]+bits[adj]
  }
 }
 const ranges=new Map(),offsets=Object.create(null)
 for(const j of indices(n,mask)){
  const {group,beta}=tests[j]
  if(!group)continue
  if(!ranges.has(group))ranges.set(group,[-mult*beta,mult*beta])
  if(bad[mask]&(1<<j))continue
  const range=ranges.get(group)
  range[0]=Math.max(range[0],lo[j]);range[1]=Math.min(range[1],hi[j])
 }
 for(const [group,[a,b]] of ranges){
  const bound=mult*tests.find(z=>z.group===group).beta
  offsets[group]=Math.max(-bound,Math.min(bound,a<=0&&b>=0?0:(a+b)/2))
 }
 return {distance:d[mask],mismatch:indices(n,bad[mask]),offsets}
}

function evaluate(s,mask,scores){
 const {hs,k,t,r,n,tests}=s,allowance=k+2*t,pairs=[]
 for(let i=0;i<hs.length;i++)if(hs[i].g>0)
 for(let j=0;j<hs.length;j++)if(hs[j].g<0){
  const a=hs[i],b=hs[j],w=Math.min(a.g,-b.g)
  // d = mu_i - mu_j, v = b_j - b_i. A clean pair has |d-v| <= 2 eta.
  const info=distance(s,a.mu.map((x,l)=>x-b.mu[l]),2,mask)
  const ambiguous=info.distance<=allowance
  const entry={i,j,w,risky:w>r,ambiguous,...info,same:null,missing:[],outliersI:[],outliersJ:[]}
  if(ambiguous){
   // Partition differing coordinates into known erasures and two sets of
   // unexplained outliers. Under the two explanations biases are -v/2, v/2.
   entry.missing=info.mismatch.slice(0,k)
   entry.outliersI=info.mismatch.slice(k,k+t)
   entry.outliersJ=info.mismatch.slice(k+t)
   entry.same=Array.from({length:n},(_,l)=>{
    if(!(mask&(1<<l))||entry.missing.includes(l))return null
    const shift=(info.offsets[tests[l].group]||0)/2
    if(entry.outliersI.includes(l))return b.mu[l]+shift
    if(entry.outliersJ.includes(l))return a.mu[l]-shift
    return (a.mu[l]+b.mu[l])/2
   })
  }
  pairs.push(entry)
  if(scores)for(let m=0;m<=mask;m++)if(s.d[m]<=allowance&&scores[m]<w)scores[m]=w
 }
 return pairs.sort((a,b)=>b.w-a.w||a.i-b.i||a.j-b.j)
}
function solve(input){
 const s=normalize(input),{N,r,budget}=s,scores=new Float64Array(N)
 const pairs=evaluate(s,N-1,scores),blocked=pairs.filter(p=>p.risky&&p.ambiguous)
 const plans=Array.from(scores,(R,mask)=>({mask,R,cost:s.cost[mask],count:s.bits[mask],ok:R<=r}))
 // Compare equal decimal costs within a few rounding units. Prefer lower
 // residual risk, then fewer draws and finally the lowest mask.
 const rank=(a,b)=>a.R-b.R||a.count-b.count||a.mask-b.mask
 const sorted=plans.slice().sort((a,b)=>a.cost-b.cost||rank(a,b))
 const frontier=[],ties=[]
 let count=0,best=null,min=null
 for(let first=0;first<N;){
  let next=first+1
  while(next<N&&within(sorted[next].cost,sorted[first].cost))next++
  let leader=sorted[first]
  for(let j=first;j<next;j++){
   const v=sorted[j]
   if(rank(v,leader)<0)leader=v
   if(v.ok){
    count++
    if(!min)ties.push(v)
   }
   if(within(v.cost,budget)&&(!best||v.R<best.R||(v.R===best.R&&within(v.cost,best.cost)&&rank(v,best)<0)))best=v
  }
  if(!min&&leader.ok)min=leader
  if(!frontier.length||leader.R<frontier[frontier.length-1].R)frontier.push(leader)
  first=next
 }
 ties.sort(rank)
 return {plans,min,ties,best,frontier,full:plans[N-1],pairs,blocked,count,risky:pairs.filter(x=>x.risky).length,budget,r}
}
function conflicts(input,mask){
 const s=normalize(input)
 checkMask(s,mask)
 return evaluate(s,mask,null).filter(p=>p.ambiguous)
}
function observe(input,mask,values){
 const s=normalize(input)
 checkMask(s,mask)
 ensure(Array.isArray(values)&&values.length===s.n,'观测记录须与候选观测列一一对应，缺测填 null。')
 const missing=[],compatible=[],fits=[]
 let recorded=mask
 for(const j of indices(s.n,mask)){
  if(values[j]===null){missing.push(j);recorded^=1<<j}
  else ensure(bounded(values[j]),'第 '+(j+1)+' 项记录须为有限数或 null。')
 }
 const reject=status=>({status,compatible,action:null,R:null,ok:false,loss0:null,loss1:null,missing:missing.length,missingIndices:missing,fits})
 if(missing.length>s.k)return reject('missing')
 let loss0=0,loss1=0
 for(let i=0;i<s.hs.length;i++){
  const a=s.hs[i],z=distance(s,a.mu.map((u,j)=>recorded&(1<<j)?values[j]-u:0),1,recorded)
  fits.push({i,...z})
  if(z.distance>s.t)continue
  compatible.push(i)
  loss0=Math.max(loss0,a.g);loss1=Math.max(loss1,-a.g)
 }
 if(!compatible.length)return reject('empty')
 const R=Math.min(loss0,loss1)
 return {status:'ok',compatible,action:loss0<=loss1?0:1,R,ok:R<=s.r,loss0,loss1,missing:missing.length,missingIndices:missing,fits}
}
const api=Object.freeze({solve,conflicts,observe})
G.TrialSolver=api
if(typeof module==='object'&&module&&module.exports)module.exports=api
})(globalThis)
// @next-script
/* Candidate sets and blocked validation, independent of the interface. */
(function(G){
'use strict'
const pct=(x,y)=>{if(!Number.isFinite(x)||!Number.isFinite(y)||y<=0)throw Error('相对变化要求对照为正，且两组均有有效值。');return (x/y-1)*100}
function flower(settings={},scales=null,goal='mg'){
 const M=G.PlantModel,p={...M.defaults,...settings}
 if(!['mg','flower','cga'].includes(goal))throw Error('请选择终点。')
 if(!scales)scales=[p.sourceScale]
 const list=[],axes=[['动态反馈','dynamic'],['关闭叶反馈','simple']],maps=['动态浓度','共用浓度']
 let days,harvest,init,tests,maxError=0
 for(const alpha of scales) for(const [i,[name,variant]] of axes.entries()){
  const sim=(arm)=>M.run({...p,variant,sourceScale:alpha,...(arm?{}:{cut:0,shade:0})})
  const a=sim(false),b=sim(true)
  const bad=[...a.checks,...b.checks].filter(c=>c.status==='fail')
  if(bad.length)throw Error(bad[0].detail)
  if(a.summary.unfunded>1e-9||b.summary.unfunded>1e-9) throw Error('有模型无法支付维持呼吸，已暂停判别。请重新设定光合能力、辐射或水氮。')
  maxError=Math.max(maxError,a.summary.maxError,b.summary.maxError)
  const h=a.rows.at(-1),q=b.rows.at(-1)
  if(h.stage!=='适采'||q.stage!=='适采'||h.day!==q.day||p.day>=h.day||p.day<1)throw Error('处理日须早于适采日，且两组均达到适采。请调整处理日期或温度。')
  if(!days){
   harvest=h.day
   days=[1,2,7,14,20,28,35].map(d=>p.day+d).filter(d=>d<harvest&&a.rows[d].leaf>0)
   init=p.start==='seed'?'播种':'定植'
   tests=days.map(d=>({id:'L'+d,label:'第 '+d+' 天叶干重',day:d,cost:1,beta:2,eta:0.7,group:'叶重差'}))
   tests.push({id:'Q'+harvest,label:'第 '+harvest+' 天'+({mg:'绿原酸总量',flower:'花干重',cga:'绿原酸浓度'})[goal],day:harvest,cost:4,eta:.4,beta:0,group:''})
  }
  const leaf=days.map(d=>pct(b.rows[d].leaf,a.rows[d].leaf))
  for(const [j,map] of maps.entries()){
   // Independent endpoint hypothesis. No new C fluxes enter the growth model.
   const c=j?h.cga:q.cga, W=q.flower, Q=W*c, base=h[goal]
   const result={mg:Q,cga:c,flower:W}[goal],delta=pct(result,base)
   const code=String.fromCharCode(65+i*2+j),suffix=scales.length===1?'':' · '+Number(alpha.toFixed(4))
   list.push({id:code+suffix,label:code+'  '+name+' / '+map+suffix,code,alpha,axes:[name,map],delta,g:delta,mu:[...leaf,delta],control:base,treated:result,w:W,c,mg:Q,synthetic:!!(i&&j)})
  }
 }
 const goalLabel=({mg:'单株花中绿原酸总量',flower:'单株花干重',cga:'花中绿原酸浓度'})[goal]
 const act=[p.cut?'摘叶 '+p.cut+'%':'',p.shade?'遮阴 '+p.shade+'%':''].filter(Boolean).join('、')||'无处理'
 return {title:'福白菊 · '+goalLabel,context:init+'后第 '+p.day+' 天'+act+'，对照无处理。第 '+harvest+' 天适采。',unit:({mg:'mg/株',flower:'g/株',cga:'mg/g 干重'})[goal],actions:['维持对照',act],notes:[
  '两组共用 '+p.temp+' ℃、日光量 '+p.light+' mol/m²、相对水氮 '+p.water+' / '+p.nitrogen+'。相对光合能力取 '+scales.join('、')+'。最大碳收支残差 '+maxError.toExponential(2)+' g C/株。',
  'A、B、C 来自植序的生长与浓度假设。D 由两个开关自动补齐，使用 C 的花干重与本模型对照浓度，不改变生长碳流。D 仅用于挑战原结论，可由研究者排除。',
  '总量 = 花干重 × 浓度。叶干重变化共用一个有界偏移，终点误差独立。跨日偏移为待验证假设。破坏性取样应另留独立植株。',
  '本批处理完成后才有观测，只能为后续类似批次提供参考。成本、误差、日期和参数均为示例。'
 ],tests,scenarios:list,settings:p,goal,harvest,kind:'flower',source:'未校准机制模拟'}
}
// A scalar paired measurement is expressed as a percentage change from its own control.
function prepare(data,opts={}){
 const {tests,scenarios}=data, n=tests.length
 if(!Array.isArray(tests)||n>14||!n||!Array.isArray(scenarios)||!scenarios.length||scenarios.length>24)throw Error('需要 1–14 个观测和 1–24 个情景。')
 const tau=opts.tau??0, active=tests.map((t,i)=>i).filter(i=>!opts.tests||opts.tests[i].on)
 const hs=scenarios.filter((z,i)=>!opts.include||opts.include[i])
 if(!hs.length)throw Error('请至少保留一个情景。')
 const sam=active.map(i=>{let t=opts.tests?.[i]||tests[i];return {id:t.id,label:t.label,cost:t.cost,eta:t.eta,beta:t.beta,group:t.group}})
 return {tests:sam,scenarios:hs.map(z=>({id:z.id,label:z.label,g:(z.delta??z.g)-tau,mu:active.map(i=>z.mu[i])})),r:opts.r??.1,k:opts.k??0,t:opts.t??0,budget:opts.budget??1000}
}
function clean(obj){
 if(!obj||!Array.isArray(obj.scenarios)||!Array.isArray(obj.tests))throw Error('需要 tests、scenarios 两组数据。')
 const trim=(s,len=80)=>{if(typeof s!=='string'||!s.trim()||s.length>len||/[\x00-\x1f]/.test(s))throw Error('名称或编号无效。');return s.trim()}
 const safeID=s=>{s=trim(s);if(['__proto__','prototype','constructor'].includes(s))throw Error('请更换编号。');return s}
 const tests=obj.tests.map(t=>({id:safeID(t.id),label:trim(t.label),cost:t.cost,eta:t.eta,beta:t.beta??0,group:t.group?trim(t.group):''}))
 const scenarios=obj.scenarios.map(z=>({id:safeID(z.id),label:trim(z.label),delta:z.delta??z.g,g:z.delta??z.g,mu:z.mu}))
 if(scenarios.some(z=>!Array.isArray(z.mu)||z.mu.length!==tests.length||[z.delta,...z.mu].some(x=>!Number.isFinite(x)||Math.abs(x)>1e8)))throw Error('需要有效数值，每行情景须包含与观测列等长的 mu 向量。')
 if([tests,scenarios].some(arr=>new Set(arr.map(x=>x.id)).size<arr.length))throw Error('观测与情景各自的编号必须唯一。')
 const data={title:trim(obj.title||'导入的对照试验'),context:trim(obj.context||'用户提供的处理与对照相对变化',350),source:'本机导入 · 待核对',kind:'import',tests,scenarios,actions:Array.isArray(obj.actions)&&obj.actions.length===2?obj.actions.map(x=>trim(x)):['对照','处理'],notes:[...new Set(['数值均来自导入文件。请确认所有情景的观测顺序及单位相同，收益为相对对照的百分数。',...(Array.isArray(obj.notes)?obj.notes.slice(0,6).map(s=>trim(s,560)):[])])]}
 G.TrialSolver.solve(prepare(data))
 return data
}
G.TrialData={pct,flower,prepare,clean}
})(globalThis)
// @next-script
globalThis.SoyTrial={
  "title": "Growth Rate, Dry Matter Accumulation, and Partitioning in Soybean (Glycine max L.) in Response to Defoliation under High-Rainfall Conditions",
  "doi": "10.3390/plants10081497",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/",
  "sourceXML": "https://pmc-oa-opendata.s3.amazonaws.com/PMC8401435.1/PMC8401435.1.xml",
  "sourceSHA256": "05bc9fb843707b3da2378dd26c68525e8d781d341712a0b75f7a544b969d8bef",
  "license": "https://creativecommons.org/licenses/by/4.0/",
  "authors": "Raza, Gul, Yang, Ahmed & Yang (2021)",
  "site": "四川雅安",
  "cultivar": "南豆12（Nandou-12）",
  "notes": [
    "2017–2019 年四川雅安高降雨条件，南豆 12 在初荚期 R3 从冠层上部去叶，随机完全区组，每处理三次重复。",
    "R4 为盛荚期，R5 为始粒期。表 1、2、3、5 报告处理均值和标准误，未提供小区级原始值。",
    "百分数均相对同年不去叶对照。处理后的观测只用于回顾性分析。三年同地，不能据此确定跨地区效应。"
  ],
  "yieldUnit": "kg/ha",
  "yieldLabel": "籽粒产量",
  "yieldURL": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t005",
  "measures": [
    {
      "id": "spad4",
      "label": "R4 叶绿度",
      "unit": "SPAD",
      "stage": "R4",
      "source": "表1",
      "table": 1,
      "col": 2,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t001"
    },
    {
      "id": "veg4",
      "label": "R4 茎叶干重",
      "unit": "g/m²",
      "stage": "R4",
      "source": "表3",
      "table": 3,
      "col": 3,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t003"
    },
    {
      "id": "rep4",
      "label": "R4 荚粒干重",
      "unit": "g/m²",
      "stage": "R4",
      "source": "表3",
      "table": 3,
      "col": 4,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t003"
    },
    {
      "id": "spad5",
      "label": "R5 叶绿度",
      "unit": "SPAD",
      "stage": "R5",
      "source": "表1",
      "table": 1,
      "col": 3,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t001"
    },
    {
      "id": "par5",
      "label": "R5 透光率",
      "unit": "%",
      "stage": "R5",
      "source": "表2",
      "table": 2,
      "col": 1,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t002"
    },
    {
      "id": "pn5",
      "label": "R5 光合速率",
      "unit": "μmol CO₂/(m²·s)",
      "stage": "R5",
      "source": "表2",
      "table": 2,
      "col": 2,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t002"
    },
    {
      "id": "veg5",
      "label": "R5 茎叶干重",
      "unit": "g/m²",
      "stage": "R5",
      "source": "表3",
      "table": 3,
      "col": 5,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t003"
    },
    {
      "id": "rep5",
      "label": "R5 荚粒干重",
      "unit": "g/m²",
      "stage": "R5",
      "source": "表3",
      "table": 3,
      "col": 6,
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8401435/#plants-10-01497-t003"
    }
  ],
  "rows": [
    {
      "year": 2017,
      "arm": 0,
      "values": {
        "spad4": 35.4,
        "veg4": 323.2,
        "rep4": 53.2,
        "spad5": 42.2,
        "par5": 6.7,
        "pn5": 11.8,
        "veg5": 401.8,
        "rep5": 116.7
      },
      "se": {
        "spad4": 1.0,
        "veg4": 9.0,
        "rep4": 1.0,
        "spad5": 1.8,
        "par5": 0.6,
        "pn5": 0.6,
        "veg5": 4.8,
        "rep5": 7.9
      },
      "yield": 2069.0,
      "yieldSE": 130.3
    },
    {
      "year": 2017,
      "arm": 15,
      "values": {
        "spad4": 32.1,
        "veg4": 289.3,
        "rep4": 71.7,
        "spad5": 38.1,
        "par5": 9.4,
        "pn5": 13.6,
        "veg5": 379.5,
        "rep5": 149.5
      },
      "se": {
        "spad4": 1.6,
        "veg4": 7.3,
        "rep4": 5.2,
        "spad5": 3.0,
        "par5": 0.7,
        "pn5": 0.8,
        "veg5": 9.7,
        "rep5": 4.9
      },
      "yield": 2243.9,
      "yieldSE": 100.2
    },
    {
      "year": 2017,
      "arm": 30,
      "values": {
        "spad4": 30.2,
        "veg4": 233.4,
        "rep4": 41.6,
        "spad5": 33.7,
        "par5": 13.3,
        "pn5": 15.5,
        "veg5": 302.4,
        "rep5": 85.1
      },
      "se": {
        "spad4": 1.5,
        "veg4": 4.7,
        "rep4": 1.9,
        "spad5": 0.8,
        "par5": 1.2,
        "pn5": 0.4,
        "veg5": 9.2,
        "rep5": 2.0
      },
      "yield": 1743.6,
      "yieldSE": 95.4
    },
    {
      "year": 2017,
      "arm": 45,
      "values": {
        "spad4": 26.6,
        "veg4": 179.9,
        "rep4": 34.7,
        "spad5": 28.5,
        "par5": 15.7,
        "pn5": 17.1,
        "veg5": 236.0,
        "rep5": 64.9
      },
      "se": {
        "spad4": 1.6,
        "veg4": 9.9,
        "rep4": 1.6,
        "spad5": 1.2,
        "par5": 1.0,
        "pn5": 0.2,
        "veg5": 10.0,
        "rep5": 5.6
      },
      "yield": 1396.7,
      "yieldSE": 97.6
    },
    {
      "year": 2018,
      "arm": 0,
      "values": {
        "spad4": 38.6,
        "veg4": 347.9,
        "rep4": 80.6,
        "spad5": 43.8,
        "par5": 10.6,
        "pn5": 12.3,
        "veg5": 431.8,
        "rep5": 133.5
      },
      "se": {
        "spad4": 2.5,
        "veg4": 3.0,
        "rep4": 1.6,
        "spad5": 2.2,
        "par5": 0.8,
        "pn5": 0.9,
        "veg5": 8.3,
        "rep5": 1.8
      },
      "yield": 2273.2,
      "yieldSE": 98.3
    },
    {
      "year": 2018,
      "arm": 15,
      "values": {
        "spad4": 36.2,
        "veg4": 318.7,
        "rep4": 91.8,
        "spad5": 42.0,
        "par5": 13.8,
        "pn5": 15.7,
        "veg5": 396.7,
        "rep5": 165.0
      },
      "se": {
        "spad4": 1.1,
        "veg4": 1.9,
        "rep4": 1.1,
        "spad5": 2.8,
        "par5": 1.2,
        "pn5": 0.6,
        "veg5": 6.0,
        "rep5": 4.9
      },
      "yield": 2460.5,
      "yieldSE": 118.5
    },
    {
      "year": 2018,
      "arm": 30,
      "values": {
        "spad4": 30.9,
        "veg4": 250.4,
        "rep4": 66.0,
        "spad5": 34.6,
        "par5": 19.2,
        "pn5": 17.4,
        "veg5": 322.7,
        "rep5": 103.8
      },
      "se": {
        "spad4": 2.2,
        "veg4": 5.6,
        "rep4": 3.6,
        "spad5": 1.1,
        "par5": 0.9,
        "pn5": 0.4,
        "veg5": 8.0,
        "rep5": 3.4
      },
      "yield": 1897.3,
      "yieldSE": 103.9
    },
    {
      "year": 2018,
      "arm": 45,
      "values": {
        "spad4": 28.5,
        "veg4": 207.7,
        "rep4": 50.8,
        "spad5": 32.1,
        "par5": 23.3,
        "pn5": 19.9,
        "veg5": 274.9,
        "rep5": 69.8
      },
      "se": {
        "spad4": 1.2,
        "veg4": 4.7,
        "rep4": 1.7,
        "spad5": 1.5,
        "par5": 2.4,
        "pn5": 0.5,
        "veg5": 9.4,
        "rep5": 2.9
      },
      "yield": 1584.8,
      "yieldSE": 72.6
    },
    {
      "year": 2019,
      "arm": 0,
      "values": {
        "spad4": 33.2,
        "veg4": 350.1,
        "rep4": 51.9,
        "spad5": 36.8,
        "par5": 7.3,
        "pn5": 10.3,
        "veg5": 463.3,
        "rep5": 92.8
      },
      "se": {
        "spad4": 1.6,
        "veg4": 6.1,
        "rep4": 1.5,
        "spad5": 1.7,
        "par5": 0.6,
        "pn5": 0.1,
        "veg5": 8.6,
        "rep5": 4.9
      },
      "yield": 2018.5,
      "yieldSE": 55.7
    },
    {
      "year": 2019,
      "arm": 15,
      "values": {
        "spad4": 31.9,
        "veg4": 303.6,
        "rep4": 68.5,
        "spad5": 34.2,
        "par5": 11.7,
        "pn5": 15.8,
        "veg5": 412.4,
        "rep5": 135.0
      },
      "se": {
        "spad4": 1.2,
        "veg4": 4.5,
        "rep4": 4.4,
        "spad5": 2.3,
        "par5": 1.0,
        "pn5": 0.2,
        "veg5": 8.2,
        "rep5": 3.5
      },
      "yield": 2250.4,
      "yieldSE": 72.9
    },
    {
      "year": 2019,
      "arm": 30,
      "values": {
        "spad4": 29.1,
        "veg4": 259.3,
        "rep4": 44.8,
        "spad5": 31.4,
        "par5": 16.3,
        "pn5": 15.5,
        "veg5": 340.0,
        "rep5": 94.9
      },
      "se": {
        "spad4": 1.6,
        "veg4": 5.2,
        "rep4": 2.1,
        "spad5": 1.5,
        "par5": 0.8,
        "pn5": 0.2,
        "veg5": 3.9,
        "rep5": 3.0
      },
      "yield": 1534.7,
      "yieldSE": 93.4
    },
    {
      "year": 2019,
      "arm": 45,
      "values": {
        "spad4": 27.4,
        "veg4": 209.9,
        "rep4": 34.6,
        "spad5": 28.1,
        "par5": 21.0,
        "pn5": 18.7,
        "veg5": 295.6,
        "rep5": 53.8
      },
      "se": {
        "spad4": 1.1,
        "veg4": 7.1,
        "rep4": 2.8,
        "spad5": 1.6,
        "par5": 1.0,
        "pn5": 0.0,
        "veg5": 2.4,
        "rep5": 3.7
      },
      "yield": 1302.7,
      "yieldSE": 64.2
    }
  ]
};
// @next-script
(function(G){
'use strict'
const raw=G.SoyTrial, pct=G.TrialData.pct
const years=[...new Set(raw.rows.map(t=>t.year))]
function trial(arm=15){
 const scenarios=years.map(year=>{
  const [a,b]=[0,arm].map(z=>raw.rows.find(x=>x.year===year&&x.arm===z))
  if(!a||!b||arm===0)throw Error('该强度缺少处理或对照数据。')
  const delta=pct(b.yield,a.yield)
  return {id:String(year),label:year+' 年 · 处理均值',delta,g:delta,control:a.yield,treated:b.yield,mu:raw.measures.map(t=>pct(b.values[t.id],a.values[t.id]))}
 })
 return {title:'大豆 · 南豆 12 籽粒产量',source:'公开田间试验 · 年度均值',context:'雅安，2017–2019 年。比较初荚期上层去叶 '+arm+'% 与不去叶。',kind:'field',arm,unit:raw.yieldUnit,actions:['不去叶','去叶 '+arm+'%'],notes:[...raw.notes,'Raza 等（2021），Plants 10, 1497，CC BY 4.0。按同年对照换算，未用标准误替代硬误差界。每项成本 1、误差上限 4 个百分点为演示假设。','每个年份仅视为一个可能情景。年份差异不能证明具体生理机制，也未估计总体显著性。收益门槛为 9 时只测试门槛敏感性。'],doi:raw.doi,url:raw.url,tests:raw.measures.map(t=>({id:t.id,label:t.label,cost:1,beta:0,eta:4,group:''})),scenarios}
}
function folds(data,opt){
 if(opt.include.some(v=>!v))return []
 return data.scenarios.map((h,i)=>{
  const q=G.TrialData.prepare(data,{...opt,include:data.scenarios.map((_,j)=>i!==j)})
  const v=G.TrialSolver.solve(q),p=v.min&&v.min.cost<=opt.budget?v.min:v.best
  const vals=h.mu.filter((_,j)=>opt.tests[j].on)
  const result=G.TrialSolver.observe(q,p.mask,vals)
  const act=result.ok?result.action:null,g=h.delta-opt.tau
  const realized=act==null?null:Math.max(0,g)-act*g
  const alternatives=(v.min&&v.min.cost<=opt.budget?v.ties:[p]).map(plan=>{
    const res=G.TrialSolver.observe(q,plan.mask,vals)
    const value=res.ok?Math.max(0,g)-res.action*g:null
    return {mask:plan.mask,action:res.ok?res.action:null,cost:plan.cost,selected:q.tests.filter((t,j)=>plan.mask&1<<j).map(t=>t.label),loss:value,status:value==null?'暂停':value>opt.r?'超限':'达标'}
   })
  return {year:h.id,alternatives,train:q.scenarios.map(h=>h.id),chosen:q.tests.filter((t,j)=>p.mask&1<<j).map(t=>t.label),cost:p.cost,guarantee:p.R,status:result.status,act,g,realized,over:realized==null?null:realized>opt.r}
 })
}
G.FieldData={trial,folds}
})(globalThis)
// @next-script
/* Reuse an extracted and bound daily program for a pair of environmental scenarios.
 * No species or plant-specific formula is embedded here. Dates and uncertainty bounds
 * describe a proposed measurement design, not a second publication or field trial.
 */
(function (G) {
'use strict'
const defaults=Object.freeze({deltaT:2,radPct:5,spread:0})
let packed
function engine(){
 if(!G.CropMine||typeof G.CropMine.simulate!=='function')throw Error('未加载文献构模引擎。')
 return G.CropMine
}
async function builtin(){
 if(!packed)packed=(async()=>{
  if(!G.PaperPack)throw Error('内置文献包未加载，请在作物建模页选择模型。')
  const compressed=Uint8Array.from(atob(G.PaperPack),c=>c.charCodeAt(0))
  return new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 })().catch(err=>{packed=null; throw err})
 return packed
}
// A custom corpus replaces the built-in corpus. A missing cultivar never falls back.
async function load(query,{docs,cultivar,optionId,weather={t:23,rad:16,arid:0}}={}){
 if(typeof query!=='string'||!query.trim())throw Error('请指定作物名。')
 const C=engine(),corpus=docs===undefined?await builtin():docs
 if(!Array.isArray(corpus))throw Error('文献包应为论文数组。')
 const q=query.trim(),res=C.start(corpus,q)
 const opts=res.options.filter(o=>(optionId==null||o.id===optionId)&&(cultivar==null||o.cultivar.toLowerCase()===String(cultivar).trim().toLowerCase()))
 if(!opts.length)throw Error(q+' 未匹配可运行的品种方程与参数。请先在作物建模页核对资料。'+(res.blocked[0]||''))
 if(opts.length>1&&cultivar!=null&&optionId==null)throw Error('同一品种有多个可用来源，请指定 optionId。')
 const opt=opts[0],run=C.simulate(opt,weather)
 return {query:q,opt,weather,run,hitCount:res.hits.length,docCount:corpus.length,
  options:res.options.map(o=>({id:o.id,cultivar:o.cultivar,reference:o.program.reference}))}
}
function bound(x,min,max,desc){
 if(!Number.isFinite(x)||x<min||x>max)throw Error(desc+'须在 '+min+' 至 '+max+' 之间。')
 return x
}
const signed=x=>(x>0?'+':'')+x
function pct(t,c){
 if(!(Number.isFinite(t)&&t>=0&&Number.isFinite(c)&&c>0))throw Error('对照干重须为正数，处理干重须为有效非负数。')
 const value=100*(t/c-1)
 if(!Number.isFinite(value)||Math.abs(value)>1e8)throw Error('相对变化超出可用范围，请检查对照量级。')
 return value
}
function datesOf(pairs){
 // All records in a column must represent the same day after sowing in both arms.
 const last=Math.min(...pairs.flatMap(p=>[p.a.days,p.b.days]))
 const ok=[]
 for(let d=1;d<last;d++)if(pairs.every(({a,b})=>a.rows[d-1].mass>0&&b.rows[d-1].mass>=0))ok.push(d)
 if(ok.length<=7)return ok
 return Array.from({length:7},(_,i)=>ok[Math.round((i+1)*(ok.length+1)/8)-1])
}
function build(src,opts={}){
 const C=engine(),{query,opt,weather,run}=src||{}
 if(!opt?.program?.all||!weather||!query)throw Error('请先在作物建模页运行并选择可用的文献模型。')
 const {deltaT,radPct,spread}={...defaults,...opts}
 bound(deltaT,-30,30,'日均温变化（℃）')
 bound(radPct,-100,300,'辐射变化（%）')
 bound(spread,0,20,'积温阈值变化幅度（%）')
 const p=opt.program,ref=p.reference,key=ref.limit,base=p.params[key]
 if(!Number.isFinite(base)||base<=0)throw Error('原文成熟阈值未能配齐。')
 // CropMine builds the active list by identity. Refuse broken program snapshots
 // rather than treating de-serialized equations as different inactive objects.
 if(!Object.values(p.roles).every(eq=>p.all.includes(eq)))throw Error('方程关联已失效，请从原文重新建模。')
 const adjust=w=>({t:w.t+deltaT,rad:w.rad*(1+radPct/100),arid:w.arid})
 const treatment=weather.days?{days:weather.days.map(adjust)}:adjust(weather)
 const modes=spread?[0,-spread,spread]:[0],pairs=[]
 for(const change of modes){
  // Keep exact integral boundaries integral. E.g. 2700 × 1.1 would produce
  // 2970.0000000000005 and spuriously defer maturity by a whole day.
  const value=base+base*change/100, suffix=spread?' · '+key+' '+(change?signed(change)+'%':'原值'):''
  const variant={...opt,program:{...p,params:{...p.params,[key]:value}}}
  let A,B
  try{A=C.simulate(variant,weather)}catch(ex){throw Error('对照'+suffix+'无法模拟。'+ex.message)}
  try{B=C.simulate(variant,treatment)}catch(ex){throw Error('处理'+suffix+'无法模拟。'+ex.message)}
  for(const a of A.models){
   const b=B.models.find(v=>v.id===a.id)
   if(!a.valid||!b?.valid)throw Error('模型 '+a.id+suffix+' 未能完成成对计算。'+(a.reason||b?.reason||'请核查输入。'))
   if(change===0&&run){
    const prior=run.models.find(m=>m.id===a.id)
    if(!prior?.valid||prior.days!==a.days||prior.harvest!==a.harvest)throw Error('当前对照与作物建模页不一致，请重新运行后再调用。')
   }
   if(!(a.harvest>0))throw Error(a.id+suffix+' 对照收获量为零，无法计算相对变化。')
   pairs.push({a,b,value,change,suffix})
  }
 }
 if(!pairs.length||pairs.length>24)throw Error('可用情景数量须为 1 至 24。')
 const dates=datesOf(pairs),tests=dates.map(d=>({id:'B'+d,label:'第 '+d+' 天地上干重',day:d,cost:1,eta:0.7,beta:2,group:'地上干重差'}))
 tests.push({id:'Y',label:'各组成熟时收获干重',cost:4,eta:0.4,beta:0,group:''})
 const scenarios=pairs.map(({a,b,value,change,suffix})=>{
  const delta=pct(b.harvest,a.harvest)
  const controlMu=[...dates.map(d=>a.rows[d-1].mass),a.harvest]
  const treatedMu=[...dates.map(d=>b.rows[d-1].mass),b.harvest]
  const mu=treatedMu.map((v,i)=>pct(v,controlMu[i]))
  return {id:a.id+suffix,label:a.id+' '+a.name+suffix,code:a.id,
   control:a.harvest,treated:b.harvest,delta,g:delta,mu,controlMu,treatedMu,
   days:[a.days,b.days],variation:change,maturity:value,removed:a.removed.slice(),why:a.why,
   active:p.all.filter(eq=>!a.removed.includes(eq.lhs)).map(eq=>eq.lhs)}
 })
 const act=[deltaT?'日均温 '+signed(deltaT)+' ℃':'',radPct?'日辐射 '+signed(radPct)+'%':''].filter(Boolean).join('、')||'环境保持不变'
 const climate=weather.days?'采用 '+weather.days.length+' 天逐日气象':'日均温 '+weather.t+' ℃、日辐射 '+weather.rad+' MJ/m²、水分亏缺指数 '+weather.arid
 const title=query+' · '+opt.cultivar+' · 收获干重'
 const context='对照'+climate+'。处理自播种日起'+act+'，水分亏缺指数不变。按各自成熟日比较收获干重。'
 const notes=[
  ref.paper+' · PDF 第 '+ref.page+' 页第 '+ref.line+' 行'+(ref.doi?' · DOI '+ref.doi:'')+'。同一文献模型及其结构删减对照，每种结构分别计算两组。',
  (spread?'原值与上下各 '+spread+'% 的假设值，覆盖同一品种参数敏感性。':'只使用原文值。')+'成熟积温阈值 '+key+' 原值为 '+base+' ℃·d。各情景按整日达到阈值，接近零的差异可能受取整影响。',
  '两组在同一播后日比较地上干重。仅保留均未成熟且所有对照干重为正的日期，等间隔选取至多七次。对照干重很小时须核查实际测量精度。跨日偏移、误差与成本均是假设。破坏性采样需独立重复。',
  (deltaT&&radPct?'同时改变温度与辐射，不能归因于其中单项。':'')+'CO₂ 和热胁迫乘数固定为 1。此处未建模去叶、器官分配或品质。只作后续相似批次的环境对比，不作田间推荐。'
 ]
 return {title,context,unit:'g/m²',kind:'lit',source:'文献重建 · 情景模拟',actions:['维持对照',act],notes,
  query,cultivar:opt.cultivar,reference:ref,params:{...p.params},equations:p.all,settings:{deltaT,radPct,spread,weather},dates,tests,scenarios}
}
G.LitTrial=Object.freeze({build,load,defaults})
})(globalThis)
// @next-script
/* Data in, reproducible inference and static HTML out. */
(function(G){
'use strict'
const S=G.TrialSolver,D=G.TrialData
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const num=(x,n=3)=>Number.isFinite(x)?Number(x.toFixed(n)).toString().replace('-','−'):'—'
const sign=(x,n=3)=>(x>1e-9?'+':'')+num(x,n)
const tb=(headers,rows)=>'<div class="l-table"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const pill=x=>'<span class="l-kicker">'+esc(x)+'</span>'
const labels=(q,mask)=>q.tests.filter((_,j)=>mask&(1<<j)).map(t=>t.label)
const planName=(q,plan)=>!plan?'无可行组合':!plan.mask?'无需增加观测':labels(q,plan.mask).join(' ＋ ')
const planLine=(q,p)=>esc(planName(q,p))
const okCost=(sol,opt)=>sol.min&&sol.min.cost<=opt.budget+1e-9
const variance=a=>{const avg=a.reduce((s,v)=>s+v,0)/a.length;return a.reduce((s,x)=>s+(x-avg)**2,0)/a.length}
const maskOf=(q,fn)=>q.tests.reduce((s,v,i)=>fn(v,i)?s|1<<i:s,0)
function initialize(data,defaults={}){
 return {tests:data.tests.map(t=>({...t,on:true})),include:data.scenarios.map(()=>true),r:.1,tau:0,budget:Math.max(4,...data.tests.map(t=>t.cost)),k:0,t:0,...defaults}
}
function analyze(data,opt,manual){
 const q=D.prepare(data,opt),sol=S.solve(q),afford=okCost(sol,opt)
 const plan=afford?(sol.ties.find(x=>x.mask===manual)??sol.min):sol.best
 const conflicts=S.conflicts(q,plan.mask)
 const allowed=opt.include.filter(x=>x).length
 let challenge=null
 if(allowed!==data.scenarios.length){
  const qc=D.prepare(data,{...opt,include:null}),v=S.conflicts(qc,plan.mask),R=Math.max(0,...v.map(x=>x.w))
  challenge={q:qc,R,worst:v.sort((a,b)=>b.w-a.w)[0],bad:R>q.r+1e-9}
 }
 const before=sol.plans[0],unit=' 个百分点'
 const direct=sol.plans[maskOf(q,(t,i)=>t.id===data.tests.at(-1).id&&['lit','flower'].includes(data.kind))]
 let basis=sol.blocked.slice().sort((a,b)=>b.w-a.w)[0]||conflicts.slice().sort((a,b)=>b.w-a.w)[0]
 const z={data,opt,q,sol,plan,conflicts,afford,before,challenge,basis}
 const limit=plan.cost,rank=q.tests.map((v,j)=>({j,v:variance(q.scenarios.map(s=>s.mu[j]))})).sort((a,b)=>b.v-a.v)
 let m=0
 for(const {j} of rank)if(sol.plans[m|1<<j].cost<=limit+1e-9)m|=1<<j
 z.ranking=sol.plans[m]
 z.early=sol.plans[maskOf(q,t=>!['lit','flower'].includes(data.kind)||t.id!==data.tests.at(-1).id)]
 z.direct=direct
 const msg=!sol.min?'现有观测无法达标':!afford?'预算不足，先看可达方案':!plan.mask?'当前无需增加观测':planLine(q,plan)
 let why=!sol.min?'即使选用全部 '+q.tests.length+' 项，仍有 '+sol.blocked.length+' 对解释会让选错的损失超限。':!afford?'最低达标成本为 '+num(sol.min.cost)+'，超过当前预算 '+num(opt.budget)+'。下方显示预算内损失最小的组合。':!plan.mask?'不测时最大损失已在容忍范围内。这个结论只适用于已保留的情景。':'在 '+sol.plans.length.toLocaleString('zh-CN')+' 种组合里，'+sol.count+' 种达到损失标准，最低成本下有 '+sol.ties.length+' 种。'
 if(!plan.mask&&afford){
   const v=S.observe(q,0,q.tests.map(()=>null))
   why=(v.loss0===v.loss1?'两种行动的最坏损失相同。':'当前支持“'+esc(data.actions[v.action])+'”。')+'不测也满足损失标准，仅限已保留情景。'
 }
 z.head=msg;z.why=why
 return z
}
function headline(z,staticMode=false){
 const {data,q,sol,plan,afford,before,challenge}=z
 const flag=!sol.min?'无法保证':!afford?'未达目标':'符合目标'
 const ties=sol.ties.length>1&&afford?(staticMode?'<p>并列方案包括 '+sol.ties.slice(0,10).map(v=>planLine(q,v)).join('、')+(sol.ties.length>10?' 等。':'。')+'</p>':'<label class="l-choose">切换并列方案<select id="labTie">'+sol.ties.map(v=>'<option value="'+v.mask+'" '+(v.mask===plan.mask?'selected':'')+'>'+planLine(q,v)+'</option>').join('')+'</select></label>'):''
 const info=challenge?'<div class="l-cue '+(challenge.bad?'caution':'')+'"><div><b>'+ (challenge.bad?'补回遗漏情景，当前方案失效':'补回遗漏情景，当前方案仍达标')+'</b><p>全部 '+data.scenarios.length+' 个情景下，原方案的最坏损失为 '+num(challenge.R,5)+' 个百分点。'+(challenge.bad?'冲突来自 '+esc(challenge.q.scenarios[challenge.worst.i].id)+' 与 '+esc(challenge.q.scenarios[challenge.worst.j].id)+'。':'')+'</p></div>'+(staticMode?'':'<button id="labExpand">全部纳入重算 →</button>')+'</div>':''
 return '<div class="l-hero '+(afford?'':'caution')+'"><div class="l-between"><div class="l-caption">'+(afford?'最低成本方案':'可行性检查')+'</div><span class="l-flag">'+flag+'</span></div><h2>'+z.head+'</h2><p>'+z.why+'</p><div class="l-stats">'+[['所选成本',num(plan.cost)+' <small> / '+num(z.opt.budget)+'</small>'],['测前最大损失',num(before.R,4)],['测后最大损失',num(plan.R,4)],['超限冲突对',sol.risky+' → '+z.conflicts.filter(x=>x.w>q.r).length]].map(([t,v])=>'<div><span>'+t+'</span><strong>'+v+'</strong></div>').join('')+'</div><div class="l-foot">损失单位为百分点。测后值是所有允许记录下的最坏情况。'+(!afford?' 所选组合为预算内参考。':'')+'</div>'+ties+'</div>'+info
}
function graph(z){
 const {q}=z,lim=Math.max(...q.scenarios.map(x=>Math.abs(x.g)),q.r,1e-6)
 const bars=q.scenarios.map((h,i)=>{
  const w=Math.abs(h.g)*49/lim,clr=Math.abs(h.g)<=q.r?'#93a69d':h.g>0?'#14755b':'#c37b42'
  return '<div class="l-bar"><div title="'+esc(h.label)+'">'+esc(h.label)+'</div><div class="l-track"><i style="left:'+(h.g>=0?50:50-w)+'%;width:'+w+'%;background:'+clr+'"></i></div><strong style="color:'+(h.g<0?'#965524':'#12674f')+'">'+sign(h.g)+'</strong></div>'
 }).join('')
 return '<div class="l-between"><h2>处理净收益</h2>'+pill(q.scenarios.length+' 个情景')+'</div><p class="l-muted">处理相对对照的变化减去收益门槛，单位为百分点。灰色落在容忍范围内。</p><div class="l-bars">'+bars+'</div>'
}
function witness(q,p){
 if(!p)return ''
 const a=q.scenarios[p.i],b=q.scenarios[p.j]
 const same=q.tests.filter((t,j)=>Math.abs(a.mu[j]-b.mu[j])<1e-9).length
 return '<p><strong>'+esc(a.id)+' 与 '+esc(b.id)+'</strong> 的净收益为 '+sign(a.g,5)+' 和 '+sign(b.g,5)+' 个百分点。若记录无法区分它们，最坏损失至少为 '+num(p.w,5)+'。'+(same?'其中 '+same+' 项预测完全重合。':'')+'</p>'
}
function diagnosis(z){
 const {q,data,sol,plan,conflicts,basis}=z
 let h=graph(z)
 if(data.kind==='flower'&&q.scenarios.some(x=>x.id.startsWith('D'))&&q.scenarios.some(x=>x.id.startsWith('C'))){
  const both=q.scenarios.find(x=>x.id.startsWith('C')&&q.scenarios.some(y=>y.id==='D'+x.id.slice(1)))
  if(both){
   const other=q.scenarios.find(y=>y.id==='D'+both.id.slice(1)),gap=Math.abs(both.g-other.g)/2
   h+='<div class="l-explain"><b>叶片轨迹重合时，能判断收获效果吗？</b><p>'+esc(both.id)+' 和 '+esc(other.id)+' 使用同一条生长轨迹。'+(Math.min(Math.max(both.g,other.g),-Math.min(both.g,other.g))>q.r?'两者支持相反行动。仅靠独立终点读数拆开这一对，误差上界必须严格小于 '+num(gap,6)+' 个百分点。':'在当前目标和容忍度下，这一对无需强行分开。')+'</p></div>'
  }
 }
 const p=basis||sol.pairs.find(x=>x.w>q.r)||sol.pairs[0]
 if(p){
  h+='<h3 class="l-title">'+(basis?'仍可能得到同样记录的情景':'需要区分的相反建议')+'</h3>'+witness(q,p)
  if(basis&&q.tests.length&&Array.isArray(basis.same)){
   h+='<details><summary>核查一条可混淆的记录</summary><p class="l-muted">'+(sol.blocked.length?'按全部可用观测构造的反例。':'按所选观测构造的反例。')+'未选或缺失项以横线标记。'+(q.t?'允许异常项，异常位置可随解释改变。':'')+'</p>'+tb(['观测',esc(q.scenarios[p.i].id),esc(q.scenarios[p.j].id),'共同记录'],q.tests.map((t,j)=>[esc(t.label),num(q.scenarios[p.i].mu[j],5),num(q.scenarios[p.j].mu[j],5),num(basis.same[j],5)]))+'</details>'
  }
  h+='<details><summary>查看全部 '+sol.pairs.length+' 对相反建议</summary>'+tb(['情景对','较小损失','需要分开','所选方案'],sol.pairs.map(x=>[esc(q.scenarios[x.i].id+' / '+q.scenarios[x.j].id),num(x.w,5),x.w>q.r?'是':'否',conflicts.some(y=>x.i===y.i&&x.j===y.j)?'可混淆':'已分开']))+'</details>'
 }else h+='<div class="l-explain">当前情景没有方向相反的净收益。增加观测前，可以先检查是否遗漏了有依据的机制或参数。</div>'
 return h
}
function methods(z){
 const {sol,plan,q,ranking,before,data}=z
 let rows=[['不测',before],['按方差从大到小选',ranking],['当前选项',plan]]
 if(['flower','lit'].includes(data.kind)){rows.push(['仅终点',z.direct.mask?z.direct:null],['早期全测',z.early])}
 rows.push(['全部可选项',sol.full])
 const frontier=sol.frontier
 return '<h2>成本与损失的取舍</h2><p class="l-muted">对每个成本，只列出能进一步降低最坏损失的组合。方差法使用与所选方案相同的成本上限，依情景预测的总体方差从高到低选取能负担的项目。</p>'+
 tb(['可达成本','最大损失','观测组合'],frontier.map(v=>[num(v.cost),num(v.R,5),planLine(q,v)]))+
 '<h3 class="l-title">逐种方案对照</h3>'+tb(['策略','成本','最大损失','预算内达标'],rows.filter(x=>x[1]).map(([n,v])=>[n,num(v.cost),num(v.R,5),v.ok&&v.cost<=z.opt.budget+1e-9?'是':'否']))+
 '<p class="l-muted">方差法选择了 '+planLine(q,ranking)+'。不同方法的可用信息相同。结果只描述本次输入，不能由一个算例推断方法普遍优越。</p>'
}
function audit(z){
 const {q,data,opt}=z,ref=data.url&&/^https?:\/\//.test(data.url)?'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(data.url)+'">原始依据 · '+esc(data.doi||'论文')+' ↗</a></p>':''
 return '<h2>证据与假设</h2>'+ref+data.notes.map(t=>'<p>'+esc(t)+'</p>').join('')+(data.evidenceHTML||'')+
 '<h3 class="l-title">处理相对对照的百分数</h3>'+tb(['情景','处理效应','参与计算',...data.tests.map(x=>esc(x.label))],data.scenarios.map((x,i)=>[esc(x.label),num(x.delta??x.g,5),opt.include[i]?'是':'否',...x.mu.map(v=>num(v,5))]))+
 '<h3 class="l-title">判别规则</h3><p>净收益 g = 100 ×（处理 ÷ 对照 − 1）− 收益门槛。对允许的每条记录，分别计算选两种行动的最坏损失，保留较小者，再在所有记录中取最大。两种确定行动下，只需检查仍可产生相同记录的正负情景对，取每对较小的绝对净收益，再取最大值。没有这类情景对时损失为零。</p><p>同组测量共用有界偏移。对每一对正负情景，在允许的偏移差下寻找最少不能同时解释的观测项。若该数不超过“允许缺测数 ＋ 2 × 异常数”，仍可混淆。只对本次保留的离散情景、给定误差界与两种行动有效。</p>'
}
function verdict(z,values){
 const {q,plan,data}=z
 const v=S.observe(q,plan.mask,values)
 const names=v.compatible.map(i=>q.scenarios[i].id)
 const title=v.status==='empty'?'没有情景能解释这组记录':v.status==='missing'?'缺测超限，请补齐或修改容许数':!v.ok?'现有记录仍不足以支持行动':v.loss0===v.loss1?'两种行动的最坏损失相同':'给定记录下建议'+(data.actions?.[v.action]||['对照','处理'][v.action])
 return {v,html:'<div class="l-explain"><b>'+esc(title)+'</b><p>'+(v.status==='ok'?'相容情景为 '+esc(names.join('、'))+'。维持对照最多损失 '+num(v.loss0,5)+'，采用处理最多损失 '+num(v.loss1,5)+' 个百分点。':'已暂停建议。请复核记录、单位、测量边界和遗漏机制。')+'</p></div>'}
}
G.TrialReport={analyze,initialize,headline,graph,diagnosis,methods,audit,verdict,esc,num,sign,tb,pill,planName,planLine,labels}
})(globalThis)
// @next-script
(function(G){
'use strict'
const R=G.TrialReport,{esc:e,num:f,sign:s,tb}=R
function folds(z){
 const d=z.data
 if(d.kind!=='field')return ''
 const a=G.FieldData.folds(d,z.opt)
 if(!a.length)return '<p>勾选三个年份即可逐年留出检验。</p>'
 return '<div class="l-between"><h2>逐年留出检验</h2>'+R.pill('独立于上方全样本设计')+'</div><p class="l-muted">每次只让另外两年参与选测。隐藏被留出年的产量，仅给算法它所选的早期指标，最后才揭开该年产量。若有并列，先取损失较低、项数较少、按列序掩码较小的方案。</p>'+
 tb(['留出年','只给算法看','行动','实际净收益','选错损失'],a.map(v=>[e(v.year),e(v.chosen.join('、')||'不测'),e(v.act===null?'暂停判断':d.actions[v.act]),s(v.g,4),v.over?'<b class="l-bad">'+f(v.realized,4)+'</b>':f(v.realized,4)]))+
 '<div class="l-explain"><strong>3 次回放中，'+a.filter(x=>x.over).length+' 次损失超限，'+a.filter(x=>x.act===null).length+' 次暂停判断。</strong><p>暂停时不计零损失。同一站点仅三年，按年检验用于揭示外推风险，不能估计跨地区准确率。9 个百分点是看过结果后选取的演示门槛。</p></div>'+tieAudit(a)
}
function tieAudit(rows){
 const states=['达标','超限','暂停']
 return '<details><summary>如果换成并列方案，结论会不会变？</summary><p>每折单独检查预算可行的所有最低成本达标方案。若训练集无法在预算内达标，检查唯一展示的预算内参考方案。未使用留出结果挑选方案。</p>'+tb(['留出年','检查方案数','损失达标','损失超限','暂停判断'],rows.map(v=>[e(v.year),v.alternatives.length,...states.map(s=>v.alternatives.filter(x=>x.status===s).length)]))+'</details>'
}
function evidence(d){
 if(d.kind==='field'){
  const raw=G.SoyTrial
  const rows=raw.rows.filter(x=>x.arm===0||x.arm===d.arm)
  return '<h3 class="l-title">表 5 · 籽粒产量（kg/ha，均值 ± 标准误）</h3>'+tb(['年份','去叶强度','产量'],rows.map(x=>[x.year,x.arm+'%',x.yield+' ± '+x.yieldSE]))+
   '<details><summary>展开表 1–3 的早期观测</summary>'+tb(['年份 / 强度',...raw.measures.map(t=>'<a href="'+e(t.url)+'" rel="noopener" target="_blank">'+e(t.source)+' · '+e(t.label)+'<br>'+e(t.unit)+'</a>')],rows.map(z=>[z.year+' / '+z.arm+'%',...raw.measures.map(t=>z.values[t.id]+' ± '+z.se[t.id])]))+'</details>'
 }
 if(d.kind==='lit')return '<details open><summary>原文方程与品种参数</summary>'+tb(['定位','变量','提取关系'],d.equations.map(x=>['p.'+x.page+' · 式 '+e(x.no),e(x.lhs),e(x.rhs)]))+
 '<p>'+Object.entries(d.params).map(([k,v])=>e(k)+' = '+e(v)).join('　')+'</p><p>'+e(d.reference.file)+' · 表行 '+e(d.reference.line)+'</p></details>'
 return ''
}
function source(z){
 const d=z.data
 return R.audit({...z,data:{...d,evidenceHTML:evidence(d)}})+(d.unit?'<h3 class="l-title">两组终点 · '+e(d.unit)+'</h3>'+tb(['情景','对照','处理','变化'],d.scenarios.map(h=>[e(h.id),f(h.control,5),f(h.treated,5),s(h.delta,4)+'%'])):'')
}
function settings(z){
 const u=z.opt
 return '<h2>输入与观测计划</h2><p>容忍损失 '+f(u.r,6)+'，收益门槛 '+f(u.tau,6)+'，单位均为百分点。预算 '+f(u.budget)+'，容许缺测 '+u.k+' 项、异常 '+u.t+' 项。费用为相对单位。</p>'+
 tb(['观测','状态','成本','误差上限','偏移组 / 上限'],u.tests.map((x,i)=>[e(x.label),!x.on?'已排除':z.plan.mask&(1<<z.q.tests.findIndex(t=>t.id===x.id))?'选中':'备选',f(x.cost),f(x.eta),x.group?e(x.group)+' / '+f(x.beta):'独立']))
}
function documentOf(z,style,rec,comment){
 const d=z.data,sect=h=>'<section class="box labpad">'+h+'</section>'
 let record=''
 if(rec){
   record=sect('<h2>本次记录 · '+(rec.example?'模拟示例':'用户录入，未经核验')+'</h2>'+
   tb(['项目','处理相对对照变化（%）'],z.q.tests.flatMap((x,i)=>z.plan.mask&(1<<i)?[[e(x.label),f(rec.values[i],7)]]:[]))+R.verdict(z,rec.values).html)
 }
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>植序 · '+e(d.title)+' · 试验报告</title><style>'+style+'</style></head><body><main class="l-paper" id="design"><div class="l-caption">植序　/　试验设计报告　　'+e(d.source)+'</div><h1>'+e(d.title)+'</h1><p>'+e(d.context)+'</p>'+R.headline(z,true)+(!z.plan.mask?R.verdict(z,z.q.tests.map(()=>null)).html:'')+record+(d.kind==='field'?sect(folds(z)):'')+sect(R.diagnosis(z))+sect(R.methods(z))+sect(settings(z))+sect(source(z))+(comment?sect('<h2>研究者记录</h2><p style="white-space:pre-wrap">'+e(comment)+'</p>'):'')+'<p class="l-muted">研究原型 1.3　·　固定日程、有限情景。请用独立数据复核后再应用。按 Ctrl + P 可打印或保存为 PDF。</p></main></body></html>'
}
function project(z,rec,comment){
 const d=z.data,tests=z.opt.tests.map(({on,...x})=>x)
 return {schema:'trial-design-1',title:d.title,source:d.source,context:d.context,notes:d.notes,actions:d.actions,tests,scenarios:d.scenarios.map(({id,label,delta,g,mu})=>({id,label,delta:delta??g,mu})),enabled:z.opt.tests.map(x=>x.on),include:z.opt.include,settings:{tau:z.opt.tau,r:z.opt.r,k:z.opt.k,t:z.opt.t,budget:z.opt.budget},manual:z.plan.mask,record:rec,comment,provenance:{kind:d.kind,arm:d.arm,settings:d.settings,goal:d.goal,params:d.params,reference:d.reference,equations:d.equations,doi:d.doi}}
}
function load(obj){
 let d=G.TrialData.clean(obj),opts=R.initialize(d),rec=null,comment='',manual
 if(obj.schema==='trial-design-1'){
  const n=obj.settings
  if(![n?.tau,n?.r,n?.budget,n?.k,n?.t].every(Number.isFinite)||Math.abs(n.tau)>1e8)throw Error('项目设置无效。')
  const {tau,r,budget,k,t}=n
  if(![obj.include,obj.enabled].every(a=>Array.isArray(a)&&a.every(x=>typeof x==='boolean'))||obj.include.length!==d.scenarios.length||obj.enabled.length!==d.tests.length)throw Error('选项数量与情景不一致。')
  const usr=obj.provenance
  if(usr?.kind==='field'&&[15,30,45].includes(usr.arm)){
   const orig=G.FieldData.trial(usr.arm)
   if(orig.scenarios.every((v,i)=>v.id===d.scenarios[i]?.id&&v.delta===d.scenarios[i].delta&&JSON.stringify(v.mu)===JSON.stringify(d.scenarios[i].mu))&&orig.scenarios.length===d.scenarios.length&&orig.tests.length===d.tests.length&&d.tests.every((v,j)=>v.id===orig.tests[j].id&&v.label===orig.tests[j].label)){
    d={...orig,tests:d.tests}
   }
  }
  opts=R.initialize(d,{tau,r,budget,k,t,include:obj.include})
  opts.tests.forEach((x,i)=>x.on=obj.enabled[i])
  manual=obj.manual
  const z=R.analyze(d,opts,manual)
  if(obj.record&&manual===z.plan.mask){
   rec={values:obj.record.values,example:!!obj.record.example}
   if(!Array.isArray(rec.values)||!rec.values.every(v=>v===null||Number.isFinite(v)))throw Error('记录格式不正确。')
   R.verdict(z,rec.values)
  }
  comment=String(obj.comment||'').slice(0,1500)
 }
 return {d,opts,rec,comment,manual}
}
function csv(z){
 const quote=v=>'"'+String(typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v).replaceAll('"','""')+'"'
 return '\uFEFF'+[['组合编号','观测项目','成本','最坏损失（百分点）','损失达标','预算可行','当前方案'],...z.sol.plans.map(x=>[x.mask,R.planName(z.q,x),x.cost,x.R,x.ok?'是':'否',x.cost<=z.opt.budget?'是':'否',x.mask===z.plan.mask?'是':'否'])].map(row=>row.map(quote).join(',')).join('\r\n')
}
G.TrialOut={folds,source,documentOf,project,load,csv}
})(globalThis)
// @next-script
(function(G){
'use strict'
const id=k=>document.getElementById('lab'+k),root=document.getElementById('design'),R=TrialReport,O=TrialOut,D=TrialData
const {esc:h,num:f,tb}=R
let data,opt,rec=null,z,tab='why',manual,src=G.getGrowthInputs(),lit,params={...LitTrial.defaults},goal='mg',alpha=false,withD=false,arm=15,key='flower',saved,iteration=0,comment='',active=false
const cache=new Map()
const query=(q)=>[...root.querySelectorAll(q)]
const attr=(v)=>h(String(v))
const selected=(a,b)=>a===b?' selected':''
const box=(k,label,v,step='.1',min=0,max=1e8)=>'<label class="l-field">'+h(label)+'<input aria-label="'+h(label)+'" type="number" data-opt="'+k+'" value="'+attr(v)+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
const tags=(k,items,now)=>'<div class="l-presets">'+items.map(([v,name])=>'<button data-preset="'+k+'" data-value="'+attr(v)+'" aria-pressed="'+(String(v)===String(now))+'">'+h(name)+'</button>').join('')+'</div>'
function say(msg=''){id('Alert').hidden=!msg;id('Alert').textContent=msg}
function changePage(changed=true){G.clearCloud?.("design");
 if(changed){manual=null;rec=null}
 z=R.analyze(data,opt,manual)
 id('Data').innerHTML='<div class="l-between"><h2>'+h(data.title)+'</h2>'+R.pill(data.source)+'</div><p class="l-muted">'+h(data.context)+'</p>'
 id('Result').innerHTML=R.headline(z)
 id('Stage').hidden=false
 id('Save').disabled=false
 say()
 pane()
}
function full(refresh=true){
 showControls();showTuning();showList()
 query('[data-study]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.study===key))
 id('Comment').value=comment
 changePage(refresh)
}
function showControls(){
 let s=''
 if(key==='flower'){
  s='<label class="l-field">采收目标<select id="labGoal">'+[['mg','绿原酸总量'],['flower','花干重'],['cga','绿原酸浓度']].map(([k,v])=>'<option value="'+k+'"'+selected(k,goal)+'>'+v+'</option>').join('')+'</select></label>'+
  '<div class="l-field">候选机制</div>'+tags('library',[[0,'原有三种'],[1,'补齐第四种']],data.scenarios.every((s,i)=>opt.include[i]===(withD||!s.synthetic))?+withD:-1)+
  '<label class="l-tick"><input id="labAlpha" type="checkbox" '+(alpha?'checked':'')+'>加入光合能力 0.8、0.9</label>'+
  '<p class="l-muted">检验叶片反馈和浓度响应的组合。相对光合能力默认取 '+h(src.sourceScale)+'。</p><a class="l-link" href="#sim">调整摘叶与生长条件 ↗</a>'
 }else if(key==='field'){
  s='<div class="l-field">初荚期去叶比例</div>'+tags('arm',[[15,'15%'],[30,'30%'],[45,'45%']],arm)+
   '<div class="l-field">收益门槛（百分点）</div>'+tags('tau',[[0,'只看增产'],[9,'至少增加 9']],opt.tau)+
   '<p class="l-muted">Raza 等 2021 年论文，按同年不去叶对照换算。用三个年份检验能否推广。</p><a class="l-link" target="_blank" rel="noopener" href="'+h(data.url)+'">查看原始表格 ↗</a>'
 }else if(key==='lit'){
  s='<label class="l-field">内置文献中的作物<input id="labPlant" value="'+attr(data.query)+'" maxlength="60" placeholder="作物名"></label><div class="l-between">'+tags('crop',[['大豆','大豆'],['小麦','小麦'],['玉米','玉米']],data.query)+'<button id="labLookup">检索</button></div>'+
   '<div class="l-two">'+box('deltaT','温差（℃）',params.deltaT,'.5',-10,10)+box('radPct','辐射差（%）',params.radPct,1,-75,100)+'</div>'+
   box('spread','成熟积温浮动（±%）',params.spread,1,0,20)+
   '<p class="l-muted">'+h(data.cultivar)+' · '+data.equations.length+' 条计算关系，'+Object.keys(data.params).length+' 个表格参数。两项同时改变时只解释组合效应。快速检索使用内置资料的恒定环境。</p><a href="#mine" class="l-link">更换品种、天气与文献 ↗</a>'
 }else s='<p class="l-muted">按导入矩阵计算。更换作物只需提供同一口径的情景收益和观测预测。</p>'
 id('Controls').innerHTML='<div class="l-between"><h2>试验设置</h2><button class="link" id="labReset">还原</button></div>'+s+
  '<details><summary>逐项选择情景（'+opt.include.filter(Boolean).length+' / '+opt.include.length+'）</summary>'+
  data.scenarios.map((x,i)=>'<label class="l-tick"><input data-allow="'+i+'" type="checkbox" '+(opt.include[i]?'checked':'')+'>'+h(x.label)+'</label>').join('')+'</details>'
}
function showTuning(){
 id('Tuning').innerHTML='<h2>决策标准</h2><div class="l-two">'+box('r','容忍损失',opt.r,'.01')+box('budget','预算上限',opt.budget,'any')+'</div>'+
  tags('r',[[.1,'0.10'],[.2,'0.20'],[.8,'0.80']],opt.r)+
  box('tau','最低收益门槛（百分点）',opt.tau,'any',-1e8)+
  '<p class="l-muted">容忍损失是允许选错时少获得的收益，以百分点计。门槛决定何时值得干预。</p><details><summary>缺测与异常</summary><div class="l-two">'+box('k','允许缺测',opt.k,1,0,14)+box('t','允许异常',opt.t,1,0,14)+'</div><p class="l-muted">每组观测可丢失的项目数，及位置未知的粗大误差数。独立于常规测量误差。</p></details>'
}
function showList(){
 function edit(x,i,k,label){return '<input type="number" min="0" max="1000000" step="any" data-cell="'+i+'" data-prop="'+k+'" value="'+attr(x[k])+'" aria-label="'+attr(x.label+' '+label)+'">'}
 const rows=opt.tests.map((x,i)=>['<label class="l-tick"><input type="checkbox" data-on="'+i+'" '+(x.on?'checked':'')+'>'+h(x.label)+'</label>',edit(x,i,'cost','成本'),edit(x,i,'eta','误差上限'),x.group?edit(x,i,'beta','偏移上限'):'独立'])
 id('List').innerHTML='<div class="l-between"><h2>可用观测与成本</h2><div class="row wrap">'+(['flower','lit'].includes(data.kind)?'<button id="labEarly">仅早期观测</button>':'')+'<button id="labAll">全部可用</button></div></div><p class="l-muted">勾选允许使用的项目，程序自动从中挑选。误差是相对变化的绝对误差上限，单位为百分点。同组偏移联动，设为 0 表示不计。</p>'+tb(['候选观测','相对成本','误差上限','同组偏移'],rows)+
 '<div class="l-muted">'+h([...new Set(opt.tests.map(x=>x.group).filter(Boolean))].join('、')||'当前各项独立')+'　·　可按预实验修改，标准误不等于此处假设的上限。</div>'
}
function record(){
 const {q,plan}=z
 const a=q.tests.map((t,i)=>plan.mask&(1<<i)?'<label class="l-field">'+h(t.label)+'（%）<input aria-label="'+h(t.label)+' 读数" type="number" data-reading="'+i+'" value="'+(rec&&rec.values[i]!=null?attr(rec.values[i]):'')+'" placeholder="留空表示缺测" step="any"></label>':'').join('')
 return '<h2>用实际记录筛选情景</h2><p class="l-muted">以同批对照为基准，输入 100 ×（处理值 ÷ 对照值 − 1）。例如降低 2% 填 −2。空白表示缺测。更改设计会清除记录。</p>'+
  (a?'<div class="l-two">'+a+'</div><div class="row wrap l-actions"><button class="primary" id="labCheck">计算相容情景</button><button id="labExample">填入示例</button><button id="labClear">清空</button></div>':'<p>当前方案未选择观测，下面按所有保留情景判断。</p>')+'<div id="labMatch">'+(rec?checkResult():!a?R.verdict(z,q.tests.map(()=>null)).html:'')+'</div>'
}
function checkResult(){
 const result=R.verdict(z,rec.values)
 return '<p class="l-muted">'+(rec.example?'示例回填 · 为演示取自情景矩阵，未经独立核验':'用户录入 · 数据未核验')+'</p>'+result.html+
 (result.v.status==='ok'?tb(['情景','相容性'],z.q.scenarios.map((x,i)=>[h(x.label),result.v.compatible.includes(i)?'保留':'排除'])):'')
}
function pane(){
 query('[data-ltab]').forEach(x=>{x.setAttribute('aria-pressed',x.dataset.ltab===tab);if(x.dataset.ltab==='why')x.textContent=data.kind==='field'?'逐年检验':'冲突分析'})
 id('TabPane').innerHTML=tab==='record'?record():tab==='plans'?R.methods(z):tab==='audit'?O.source(z):data.kind==='field'?O.folds(z)+'<div class="rule"></div>'+R.diagnosis(z):R.diagnosis(z)
}
function loadMatrix(d,reset=true){
 data=d
 if(data.kind==='lit'&&data.reference?.doi){data.doi=data.reference.doi;data.url='https://doi.org/'+data.doi}
 const initial=R.initialize(data)
 if(!reset&&opt){
  for(const k of ['r','budget','tau','k','t'])initial[k]=opt[k]
  for(let t of initial.tests){
   const old=opt.tests.find(a=>a.id===t.id)
   if(old)Object.assign(t,{cost:old.cost,eta:old.eta,beta:old.beta,on:old.on})
  }
 }
 opt=initial
 if(data.kind==='flower')opt.include=data.scenarios.map(x=>withD||!x.synthetic)
 full()
}
function reloadHere(reset=false){
 if(key==='flower')loadMatrix(D.flower(src,alpha?[...new Set([src.sourceScale,.8,.9])]:null,goal),reset)
 else if(key==='field')loadMatrix(FieldData.trial(arm),reset)
 else if(key==='lit')loadMatrix(LitTrial.build(lit,params),reset)
 else if(saved)loadMatrix(saved.d,reset)
}
function keep(){if(!z||!data)return;cache.set(key,{data,opt,rec,comment,manual,tab,lit})}
async function start(mode,source=null,requested=''){
 const token=++iteration
 keep()
 try{
  if(!source&&!requested&&cache.has(mode)){
   key=mode;({data,opt,rec,comment,manual,tab,lit}=cache.get(mode))
   full(false);return
  }
  let next,defaults
  if(mode==='lit'){
   say('正在本机读取文献、方程与参数…')
   const current=source||await LitTrial.load(requested||'大豆')
   if(token!==iteration)return
   const setup={...LitTrial.defaults}
   next=LitTrial.build(current,setup);params=setup;lit=current
  }
  if(mode==='flower'){
   const settings=source||G.getGrowthInputs()
   next=D.flower(settings);src=settings;withD=false;alpha=false;goal='mg'
  }
  if(mode==='field'){arm=15;next=FieldData.trial(arm)}
  key=mode;tab='why';comment=''
  if(mode==='import'){({d:data,opts:opt,rec,comment,manual}=saved);full(false);return}
  loadMatrix(next)
 }catch(ex){say('未切换数据，'+ex.message)}
}
function readInputs(){
 const values=z.q.tests.map(()=>null)
 for(const x of query('[data-reading]')){
  if(x.validity.badInput)throw Error('读数必须是有限数值。')
  if(x.value!=='')values[+x.dataset.reading]=x.valueAsNumber
 }
 return values
}
function checkRecord(){
 if(!rec||!rec.example)rec={values:readInputs(),example:false}
 id('Match').innerHTML=checkResult()
}
function onDesign(fn){try{fn();say()}catch(ex){say(ex.message);if(data)full(false);say(ex.message)}}
function studyControls(x){
 const {preset:k,value:v}=x.dataset
 if(k==='crop'){start('lit',null,v);return}
 if(k==='library'){withD=!!+v;opt.include=data.scenarios.map(h=>withD||!h.synthetic)}
 else if(k==='arm'){arm=+v;reloadHere();return}
 else opt[k]=+v
 full()
}
function downloadReport(){if(z)save('植序-'+data.title.replace(/[\\/:*?"<>|]/g,'_')+'-试验报告.html',O.documentOf(z,document.querySelector('style').textContent,rec,comment),'text/html')}
root.addEventListener('click',ev=>{
 const x=ev.target.closest('button')
 if(!x)return
 if(x.dataset.study){start(x.dataset.study);return}
 if(x.id==='labLookup'){start('lit',null,id('Plant').value.trim()||' ');return}
 if(x.dataset.preset==='crop'){start('lit',null,x.dataset.value);return}
 onDesign(()=>{
  if(x.dataset.ltab){tab=x.dataset.ltab;pane();return}
  if(x.dataset.preset){studyControls(x);return}
  switch(x.id){
   case 'labExpand': withD=true;opt.include.fill(true);full();break
   case 'labReset':
    if(key==='flower'){src=G.getGrowthInputs();goal='mg';alpha=false;withD=false}
    if(key==='field')arm=15
    if(key==='lit')params={...LitTrial.defaults}
    reloadHere(true);break
   case 'labEarly':case 'labAll':opt.tests.forEach((t,i)=>t.on=x.id==='labAll'||i<opt.tests.length-1);showList();changePage();break
   case 'labCheck':checkRecord();break
   case 'labExample':rec={example:true,values:z.q.scenarios[0].mu.map((v,i)=>z.plan.mask&1<<i?v:null)};pane();break
   case 'labClear':rec=null;pane();break
   case 'labSave':downloadReport();break
   case 'labImport':id('File').click();break
   case 'labJSON':save('植序-试验项目.json',JSON.stringify(O.project(z,rec,comment),null,2),'application/json');break
   case 'labCSV':save('植序-观测方案比较.csv',O.csv(z),'text/csv');break
  }
 })
})
root.addEventListener('input',ev=>{
 const x=ev.target
 if(x.id==='labComment'){comment=x.value;return}
 if(x.dataset.reading!==undefined){
  const sample=rec?.example
  rec=null
  if(sample)for(const old of query('[data-reading]'))if(old!==x)old.value=''
  id('Match').textContent='输入有变化，点击「计算相容情景」后写入报告。'
 }
})
root.addEventListener('change',ev=>{
 const x=ev.target
 if(x.id==='labFile'||x.id==='labComment'||x.id==='labPlant'||x.dataset.reading!==undefined)return
 const v=x.valueAsNumber,k=x.dataset.opt
 const prev=JSON.parse(JSON.stringify(opt)),old={alpha,goal,withD,params:{...params}}
 try{
  if(x.type==='number'&&(!Number.isFinite(v)||v<+x.min||v>+x.max||(['k','t'].includes(k)&&!Number.isInteger(v))))throw Error('数值超出范围，已恢复。')
  if(x.id==='labTie'){manual=+x.value;rec=null;changePage(false);return}
  if(x.id==='labAlpha'){alpha=x.checked;reloadHere();return}
  if(x.id==='labGoal'){goal=x.value;reloadHere();return}
  if(['deltaT','radPct','spread'].includes(k)){params[k]=v;reloadHere();return}
  if(k){opt[k]=v;query('[data-preset='+k+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.value===v))}
  if(x.dataset.allow!==undefined){
   opt.include[+x.dataset.allow]=x.checked
   if(!opt.include.some(Boolean))throw Error('至少保留一个情景。')
   if(key==='flower')withD=data.scenarios.some((s,i)=>s.synthetic&&opt.include[i])
   showControls();id('Controls').querySelector('details').open=true
  }
  if(x.dataset.on!==undefined)opt.tests[+x.dataset.on].on=x.checked
  if(x.dataset.cell!==undefined){
   const t=opt.tests[+x.dataset.cell],prop=x.dataset.prop
   if(prop==='beta'){opt.tests.forEach(a=>{if(a.group===t.group)a.beta=v});showList()}
   else t[prop]=v
  }
  changePage()
 }catch(ex){opt=prev;({alpha,goal,withD,params}=old);full(false);say(ex.message)}
})
id('File').onchange=async()=>{
 const file=id('File').files[0]
 id('File').value=''
 if(!file)return
 try{
  if(file.size>3e6)throw Error('请使用 3 MB 以内的 JSON。')
  saved=O.load(JSON.parse((await file.text()).replace(/^\uFEFF/,'')))
  cache.delete('import')
  root.querySelector('[data-study="import"]').hidden=false
  await start('import',true)
 }catch(ex){say('没有载入文件。'+ex.message)}
}
function enter(mode,source){
 active=true
 location.hash='design';window.scrollTo(0,0)
 start(mode,source)
}
document.getElementById('mineDesign').onclick=()=>{const a=G.litSource();if(a)enter('lit',a);else toast('请先在作物建模页计算。')}
document.getElementById('simDesign').onclick=()=>enter('flower',G.getGrowthInputs())
G.makeDesignPayload=()=>{
 if(!z||z.data!==data||id('Stage').hidden)throw Error('请先完成本地计算。')
 const {q,plan,sol,challenge,basis}=z
 return {课题:data.title,证据:data.source,背景:data.context,行动:data.actions,文献DOI:data.doi,
  限制:{单位:'收益与误差以百分点计，成本为相对值',收益门槛:opt.tau,容忍损失:opt.r,预算:opt.budget,允许缺测:opt.k,允许异常:opt.t},
  字段含义:'g 已扣除收益门槛，mu 与观测列表同序，eta 为误差上限，beta 为同组偏移上限。比较两种行动的最大后悔值。情景库外没有保证。',
  观测:q.tests,情景:q.scenarios,
  当前方案:{选择:R.labels(q,plan.mask),成本:plan.cost,最大损失:plan.R,符合预算且达标:z.afford,最低达标成本:sol.min?.cost??null,同成本达标方案数:sol.ties.length,不测时最大损失:z.before.R},
  冲突举例:basis?{情景对:[q.scenarios[basis.i].label,q.scenarios[basis.j].label],可能损失:basis.w}:null,
  纳回排除情景后最大损失:challenge?.R}
}

G.trialDownload=()=>modal('导出试验设计','<p>报告保留所选方案和当前条件。JSON 可在试验设计页重新导入，CSV 含各组合成本与损失。</p>'+['下载独立报告','保存项目 JSON','所有组合 CSV'].map((s,i)=>'<button class="exportBtn" data-labexport="'+i+'">'+s+'</button>').join(''))
document.getElementById('modalBody').addEventListener('click',evt=>{const n=evt.target.closest('[data-labexport]');if(n){document.getElementById('modal').close();id(['Save','JSON','CSV'][+n.dataset.labexport]).click()}})
G.startTrial=()=>{if(!active){active=true;start('flower')}}
if(location.hash==='#design')G.startTrial()
})(window)
