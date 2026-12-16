(function(G){
'use strict'
// Exact integer arithmetic on the 10^-6 input grid. Midpoint witnesses use half-steps.
const S=1e6
function ensure(ok,msg){if(!ok)throw Error(msg)}
const fixed=x=>Math.round(x*S)
function grid(x,name){
 ensure(typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e8&&fixed(x)/S===x,name+' 必须是六位小数以内的有限数，绝对值 ≤ 10⁸')
 return fixed(x)
}
const valid=s=>typeof s==='string'&&s.trim().length>0&&s.length<=128
function prepare(p){
 const {items,scenarios}=p,d=grid(p.delta,'损失容限'),h=grid(p.hurdle,'收益门槛')
 ensure(d>=0,'容限不能为负')
 ensure(Array.isArray(items)&&items.length<=16,'当前精确求解支持 0 至 16 项观测')
 ensure(Array.isArray(scenarios)&&scenarios.length&&scenarios.length<=512,'请提供 1 到 512 个情景')
 const groups=[],ix=new Map(),ids=new Set(),seen=new Set()
 const tests=items.map((x,i)=>{
  ensure(valid(x.id)&&!ids.has(x.id)&&valid(x.batch),'观测编号须唯一，并提供批次');ids.add(x.id)
  ensure(Number.isInteger(x.cost)&&x.cost>0&&x.cost<=1e6,'每项成本须为正整数，至多 10⁶')
  const eps=grid(x.eps,'独立误差'),bias=grid(x.bias,'批次上界')
  ensure(eps>=0&&bias>=0,'误差半径须非负')
  if(!ix.has(x.batch)){
   ix.set(x.batch,groups.length)
   groups.push({id:x.batch,bias,unit:x.unit||'',indices:[]})
  }
  const g=ix.get(x.batch)
  ensure(groups[g].bias===bias&&groups[g].unit===(x.unit||''),'同批应使用相同的偏移界与单位')
  groups[g].indices.push(i)
  return {g,eps,cost:x.cost,bit:1<<i}
 })
 const models=scenarios.map((a,i)=>{
  ensure(valid(a.id)&&!seen.has(a.id),'情景编号无效或重复');seen.add(a.id)
  ensure(Array.isArray(a.values)&&a.values.length===items.length,'观测列数与情景不匹配')
  return {id:a.id,net:grid(a.gain,'相对收益')-h,v:a.values.map(v=>grid(v,'预测值')),i,initial:a.initial!==false}
 })
 const positive=models.filter(m=>m.net>d),negative=models.filter(m=>m.net< -d)
 const full=(1<<tests.length)-1
 return {p,d,h,tests,groups,models,positive,negative,full,count:positive.length*negative.length}
}
// v_g = bias_B - bias_A. Intersection of the required shifts in each chosen batch.
function intersect(c,a,b,mask){
 const vec=[]
 for(const g of c.groups){
  let l=-2*g.bias,u=2*g.bias
  for(const i of g.indices)if(mask&(1<<i)){
   const gap=a.v[i]-b.v[i],radius=2*c.tests[i].eps
   if(gap-radius>l)l=gap-radius
   if(gap+radius<u)u=gap+radius
   if(l>u)return null
  }
  vec.push({l,u,v:Math.min(u,Math.max(l,0))})
 }
 return vec
}
function witness(c,a,b,mask,vec){
 let cut=0
 const rows=[]
 for(let i=0;i<c.tests.length;i++){
  const t=c.tests[i],v=vec[t.g].v,gap=a.v[i]-b.v[i]
  if(Math.abs(gap-v)>2*t.eps)cut|=t.bit
  if(mask&t.bit)rows.push({index:i,id:c.p.items[i].id,muA:a.v[i]/S,muB:b.v[i]/S,
    y:(a.v[i]+b.v[i])/(2*S),biasA:-v/(2*S),biasB:v/(2*S),errorA:(v-gap)/(2*S),errorB:(gap-v)/(2*S)})
 }
 return {a:a.id,b:b.id,netA:a.net/S,netB:b.net/S,unavoidable:Math.min(a.net,-b.net)/S,cut,
   batches:vec.map((s,i)=>({group:c.groups[i].id,lower:s.l/S,upper:s.u/S,v:s.v/S})),rows}
}
function oracle(c,mask,preferNew=false){
 let candidate=null
 for(const a of c.positive)for(const b of c.negative){
  if(preferNew&&a.initial&&b.initial)continue
  const vec=intersect(c,a,b,mask)
  if(!vec)continue
  if(!preferNew)return witness(c,a,b,mask,vec)
  let distance=0
  for(let i=0;i<c.tests.length;i++)if(mask&(1<<i))distance+=Math.abs(a.v[i]-b.v[i])
  const added=Number(!a.initial)+Number(!b.initial)
  const value=[distance,added,-Math.min(a.net,-b.net)]
  if(!candidate||cmp(value,candidate.value)<0)candidate={value,a,b,vec}
 }
 return candidate?witness(c,candidate.a,candidate.b,mask,candidate.vec):null
}
function cmp(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0}
function ids(mask,c){return c.tests.flatMap((x,i)=>mask&x.bit?[i]:[])}
function price(mask,c){return c.tests.reduce((z,t)=>z+(mask&t.bit?t.cost:0),0)}
function solve(p){
 const c=prepare(p),cuts=[],log=[]
 const base={pairs:c.count,forcedPick:c.positive.length,forcedKeep:c.negative.length,scenarios:c.models.length}
 // An obstruction using all measurements is conclusive for every subset.
 const bad=oracle(c,c.full)
 if(bad)return {...base,status:'impossible',indices:[],cost:null,witness:oracle(c,c.full,true)||bad,log}
 const total=1<<c.tests.length,order=Array.from({length:total},(_,mask)=>({mask,cost:price(mask,c),n:ids(mask,c).length}))
 order.sort((a,b)=>a.cost-b.cost||a.n-b.n||a.mask-b.mask)
 let cheaper=0
 for(let pos=0;pos<order.length;pos++){
  const {mask,cost}=order[pos]
  if(pos&&cost!==order[pos-1].cost)cheaper=pos
  if(cuts.some(x=>!(x&mask)))continue
  const failure=oracle(c,mask)
  if(!failure)return {...base,status:'optimal',indices:ids(mask,c),cost,log,cheaper,visited:pos+1}
  ensure(failure.cut>0&&!(failure.cut&mask),'分离约束生成异常')
  cuts.push(failure.cut)
  log.push({tested:ids(mask,c),cost,a:failure.a,b:failure.b,shift:failure.batches.map(v=>v.v),requireOne:ids(failure.cut,c)})
 }
 throw Error('未找到可核实的求解结果')
}
function infer(p,indices,readings){
 const c=prepare(p)
 ensure(Array.isArray(indices)&&new Set(indices).size===indices.length&&indices.every(i=>Number.isInteger(i)&&i>=0&&i<c.tests.length),'观测位置无效')
 ensure(Array.isArray(readings)&&readings.length===indices.length,'请填完选定的观测')
 // Half-grid allowed to replay the common reading in a certificate.
 const ys=readings.map(v=>{
  const r=Math.round(v*2*S)
  ensure(Number.isFinite(v)&&Math.abs(v)<=3e8&&v===r/(2*S),'实测值请使用不超过六位小数，或证书的半格值')
  return r
 })
 const compatible=c.models.filter(m=>{
  const lo=c.groups.map(g=>-2*g.bias),hi=c.groups.map(g=>2*g.bias)
  for(let j=0;j<indices.length;j++){
   const i=indices[j],t=c.tests[i],r=ys[j]-2*m.v[i]
   lo[t.g]=Math.max(lo[t.g],r-2*t.eps);hi[t.g]=Math.min(hi[t.g],r+2*t.eps)
   if(lo[t.g]>hi[t.g])return false
  }
  return true
 })
 if(!compatible.length)return {status:'outside',ids:[],allowed:[],decision:null,worst:null}
 const low=Math.min(...compatible.map(x=>x.net)),high=Math.max(...compatible.map(x=>x.net))
 const losses=[Math.max(0,high),Math.max(0,-low)]
 const allowed=[0,1].filter(i=>losses[i]<=c.d)
 return {status:allowed.length?'decided':'ambiguous',ids:compatible.map(x=>x.id),allowed,decision:allowed.length?Number(losses[1]<losses[0]):null,
  range:[low/S,high/S],loss:losses.map(x=>x/S),worst:Math.min(...losses)/S}
}
function analyze(p){
 const c=prepare(p),seed=p.scenarios.filter(s=>s.initial!==false)
 ensure(seed.length,'候选库至少保留一个初始情景')
 const start={...p,scenarios:seed}
 const initial=solve(start)
 const full=seed.length===p.scenarios.length?initial:solve(p)
 const mask=initial.indices.reduce((m,i)=>m|(1<<i),0)
 const challenge=seed.length<p.scenarios.length&&initial.status==='optimal'?oracle(c,mask,true):null
 const prior=infer(p,[],[])
 return {initial,full,challenge,prior}
}
function subset(p,indices){
 return {...p,items:indices.map(i=>p.items[i]),scenarios:p.scenarios.map(s=>({...s,values:indices.map(i=>s.values[i])}))}
}
// Exact fixed-library minimax regret after exhausting the permitted window.
function minimax(p){
 const c=prepare({...p,delta:0})
 let best=0,proof=null
 const positive=c.positive.sort((a,b)=>b.net-a.net)
 const negative=c.negative.sort((a,b)=>a.net-b.net)
 for(const a of positive){
  if(a.net<=best)break
  for(const b of negative){
   const gap=Math.min(a.net,-b.net)
   if(gap<=best)break
   const vec=intersect(c,a,b,c.full)
   if(!vec)continue
   best=gap
   proof=witness(c,a,b,c.full,vec)
   break
  }
 }
 return {threshold:best/S,witness:proof}
}

G.Robust={minimax,prepare,solve,infer,analyze,subset,intersect}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {evaluate}=G.PlantGraph,avg=d=>(d.tmin+d.tmax)/2,check=(ok,s)=>{if(!ok)throw Error(s)}
function closure(program,key){
 const needed=new Set([key])
 for(const d of [...program].reverse())if(needed.has(d.out))for(const s of d.inputs)needed.add(s)
 return program.filter(d=>needed.has(d.out))
}
function simulate(p,v,f,cap,eta,cfrac,accum,pulse){
 const {days,rows,lai,a,last}=f,d={...v,eta,cap}
 const dt=v.dt, start=a.day
 check(cap>0&&cfrac>0&&cfrac<1&&dt===1,'检查碳分数、成熟热时或步长')
 const ps0=evaluate(closure(p,'ps'),{...d,before:accum[start-1]||0,T:avg(days[start])}).ps
 check(ps0>0&&ps0<=1,'初始地上比例不合法')
 let leaf=a.leaf,stem=a.stem,pod=a.fruit??Math.max(0,a.shoot-leaf-stem),starch=0,root=(leaf+stem+pod)*(1-ps0)/ps0
 const mass=()=>cfrac*(leaf+stem+pod+root)+starch/v.cRes/v.gluc
 const series=[{day:start,lai:lai[start],shoot:leaf+stem+pod,leaf,stem,fruit:pod,root,starch,DVS:Math.min(1,accum[start]/cap),carbon:mass()}]
 let removed=0,maxErr=0,unmet=0,netCarbon=0,maintenance=0,conversionCost=0,litter=0
 for(let i=start+1;i<=last;i++){
  const w=days[i],prev=series.at(-1),initial=mass()
  if(i===pulse.day){
   const exported=leaf*pulse.amount
   removed=exported*cfrac;leaf-=exported
  }
  const age=i-pulse.day
  const decay=age<0?0:Math.pow(2,-age/pulse.halfDays)
  const deficit=age<0?0:pulse.amount*(1-pulse.regrow*(1-decay))
  d.eta=eta*(1+pulse.eff*pulse.amount*decay)
  d.T=avg(w);d.rad=w.rad;d.before=accum[i-1];d.pressure=Number(prev.DVS>=d.releaseAt)
  d.leaf=leaf;d.stem=stem;d.root=root;d.pod=pod;d.starch=starch;d.LAI=lai[i]*(1-deficit)
  evaluate(p,d)
  check(d.frac>=0&&d.frac<=1&&d.gpp>=0&&d.rm>=0&&d.DVS>=prev.DVS-1e-9&&d.DVS<=1,'截光、呼吸或发育范围异常')
  const portions=[d.addLeaf/d.cL,d.addStem/d.cS,d.addRoot/d.cR,d.addPod/d.cP,d.addStarch/d.cRes]
  check(portions.every(v=>v>=-1e-10)&&Math.abs(portions.reduce((x,y)=>x+y)-d.pool)<1e-7,'当日分配冲突')
  const loss=d.shed*cfrac,respDeficit=Math.max(0,-d.net/d.gluc)
  const paid=d.rm-respDeficit,growth=portions.slice(0,4).reduce((x,y)=>x+y,0)/v.gluc-(d.addLeaf+d.addStem+d.addPod+d.addRoot)*cfrac
  check(growth>=-1e-9&&paid>=-1e-9,'碳当量与干物质转换冲突')
  leaf+=dt*d.addLeaf-d.shed;stem+=dt*d.addStem;root+=dt*d.addRoot;pod+=dt*d.addPod;starch+=dt*(d.addStarch-d.mobil)
  check([leaf,stem,root,pod,starch].every(x=>Number.isFinite(x)&&x>=-1e-8),'器官干重范围异常')
  const error=mass()-initial-dt*(d.gpp-paid-growth)+loss+(i===pulse.day?removed:0)
  maxErr=Math.max(maxErr,Math.abs(error));unmet+=dt*respDeficit
  check(maxErr<1e-7,'碳收支未闭合')
  netCarbon+=dt*d.gpp;maintenance+=dt*paid;conversionCost+=dt*growth;litter+=loss
  series.push({day:i,DVS:d.DVS,lai:d.LAI,rad:d.rad,T:d.T,frac:d.frac,gpp:d.gpp,rm:paid,demand:d.rm,unmet:respDeficit,growth,litter:loss,carbon:mass(),error,root,leaf,stem:stem+starch,structuralStem:stem,starch,fruit:pod,shoot:leaf+stem+starch+pod,
   allocation:{leaf:portions[0],stem:portions[1],root:portions[2],fruit:portions[3],starch:portions[4]},gain:{leaf:d.addLeaf,stem:d.addStem,fruit:d.addPod,root:d.addRoot,starch:d.addStarch}})
 }
 const flowering=accum.findIndex(vv=>vv/cap>=v.flowerAt),maturity=accum.findIndex(vv=>vv/cap>=1)
 return {removed,series,flowering,maturity,maxErr,unmet,netCarbon,maintenance,conversionCost,litter,measured:rows,anchor:start}
}
G.LeafPulse=simulate
})(globalThis)
// @next-script
(function(G){
'use strict'
const round=x=>Math.round(1e6*x)/1e6
function diff(t,c){if(!(c>0)||!Number.isFinite(t))throw Error('对照分母为零或观测缺失');return round(100*(t/c-1))}
const fraction=(x,s,e)=>Math.round(s+(e-s)*x)
function species(input,name,id){
 const {db,trials}=input
 const {train,test}=G.Experiment.pair(db,trials,name,id)
 const masked=G.Experiment.mask(test,{organs:['leaf','stem','fruit']})
 const f=G.Weave.prepare(masked,5)
 const fit=G.Experiment.fit(db,train,masked)
 return {fit,f,train,test,papers:db.papers}
}
function grow(data,cfg){
 const {fit,f,train,test}=data,{run,lib,cfrac}=fit,v=lib.variables
 const start=f.a.day,end=f.last,day=fraction(cfg.cutFraction,start,end)
 if(!(day>=start+3&&day<=end-5&&cfg.amount>0&&cfg.amount<1&&cfg.baseShare>0&&cfg.baseShare<=1&&cfg.halfLife>0))throw Error('检查干预日、强度、响应半衰期与籽粒比例')
 for(const arr of [cfg.regrowth,cfg.efficiency,cfg.allocation]){
  if(!Array.isArray(arr)||!arr.includes(0)||new Set(arr).size!==arr.length||!arr.every(t=>Number.isFinite(t)&&Math.abs(t)<=2))throw Error('机制网格必须含零，值限于 ±2 且不可重复')
 }
 if(cfg.regrowth.some(t=>t<0||t>1)||cfg.efficiency.some(t=>1+t*cfg.amount<=0))throw Error('恢复系数须在 0 到 1 之间，效率倍率须为正')
 if(cfg.regrowth.length*cfg.efficiency.length*cfg.allocation.length*run.models.length>512)throw Error('候选过多，请收窄机制网格或论文来源。')
 if(!cfg.pilotFractions?.length || !cfg.preFractions?.length || [...cfg.preFractions,...cfg.pilotFractions].some(x=>!Number.isFinite(x)))throw Error("需要有效的相对日程。")
 const pre=[...new Set(cfg.preFractions.map(x=>fraction(x,start,day)))]
 const post=[...new Set(cfg.pilotFractions.map(x=>fraction(x,day,end)))]
 if(pre.some(d=>d<=start||d>=day)||post.some(d=>d<=day||d>=end))throw Error('观测日越过窗口，需检查日程比例。')
 const items=[]
 for(const d of pre)for(const x of cfg.preOrgans)items.push({id:x.key+d,day:d,key:x.key,label:'第 '+d+' 天 '+x.label,unit:'g/m²',batch:'pre'+x.key,bias:cfg.bias,eps:x.eps,cost:x.cost,level:0})
 for(const d of post)for(const x of cfg.pilotOrgans)items.push({id:x.key+d,day:d,key:x.key,label:'第 '+d+' 天 '+x.label+'变化',unit:'百分点',batch:'pilot'+x.key,bias:cfg.bias,eps:x.eps,cost:x.cost,level:1})
 const mid=Math.max(...post)
 items.push({id:'share',day:mid,label:'第 '+mid+' 天 荚内籽粒干重占比变化',unit:'百分点',batch:'share',bias:0,eps:cfg.shareEps,cost:cfg.shareCost,level:2})
 items.push({id:'harvest',day:end,label:'第 '+end+' 天 末期籽粒干重变化',unit:'百分点',batch:'harvest',bias:0,eps:cfg.endpointEps,cost:cfg.endpointCost,level:3})
 let scenarios=[],carbon=0
 const omitted=new Set(),halfDays=cfg.halfLife*(end-day)
 for(const m of run.models){
  const p=lib.solutions[Number(m.id.slice(1))-1],heat=G.Weave.heat(p,v,f)
  const control=G.Weave.simulate(p,v,f,m.cap,m.eta,cfrac,heat)
  const orig=control.series,unpicked=orig.at(-1).fruit*cfg.baseShare
  if(!(unpicked>0))throw Error('存在末期荚重为零的模型。请核实目标器官或选择其他有效观测窗口。')
  for(const regrow of cfg.regrowth)for(const eff of cfg.efficiency){
   const result=G.LeafPulse(p,v,f,m.cap,m.eta,cfrac,heat,{day,amount:cfg.amount,halfDays,regrow,eff})
   carbon=Math.max(carbon,result.maxErr,control.maxErr)
   const treat=result.series
   for(const allocation of cfg.allocation){
    const factor=1+allocation*cfg.amount
    if(!(factor>0&&cfg.baseShare*factor<=1))throw Error('所设籽粒份额超出物理上限，请收窄响应范围。')
    const picked=treat.at(-1).fruit*cfg.baseShare*factor,gain=diff(picked,unpicked)
    const values=items.map(x=>{
     const a=orig[x.day-start],b=treat[x.day-start]
     if(x.level===0)return round(a[x.key])
     if(x.level===3)return gain
     if(x.level===2){
      if(!(a.fruit>0&&b.fruit>0))omitted.add(x.id)
      // Within-pod dry share: neutral share rises linearly with progress; the treatment effect ramps over the second half.
      const t=(x.day-day)/(end-day)
      return round(100*cfg.baseShare*t*cfg.amount*allocation*Math.max(0,2*t-1))
     }
     if(!(a[x.key]>0)){omitted.add(x.id);return 0}
     return diff(b[x.key],a[x.key])
    })
    scenarios.push({id:m.id+' / '+regrow+' / '+eff+' / '+allocation,initial:allocation===0,
     gain,values,neutralTreated:treat.at(-1).fruit*cfg.baseShare,ratio:treat.at(-1).fruit/orig.at(-1).fruit,model:m.id,tags:m.tags,regrow,eff,allocation,control:round(unpicked),treated:round(picked),removed:round(result.removed),unmet:round(result.unmet)})
   }
  }
 }
 const project={type:'LeafDecision/1',kind:'simulation',name:run.name,id:test.id,title:test.title,train:train.id,unit:'籽粒干重相对变化（百分点）',source:test.source,
   treatment:'播后第 '+day+' 天一次摘叶 '+round(100*cfg.amount)+'%',actions:['不摘叶','摘叶'],items,scenarios,hurdle:cfg.hurdle,delta:cfg.delta,
   provenance:run.models.map(({id,sources,cap,eta,tags})=>({id,sources,cap,eta,tags})),papers:(data.papers||[]).map(({id,title,url})=>({id,title,url})),settings:cfg,day,start,end,halfDays,carbon,models:run.models.length,excluded:[...omitted],transfer:run.transfer}
 const clean=G.Robust.subset(project,items.flatMap((x,i)=>omitted.has(x.id)?[]:[i]))
 G.Robust.prepare(clean)
 return clean
}
const scopes=['本批摘叶前','先导小区 · 常规器官','先导小区 · 加测籽粒比例','先导小区 · 含末期收获']
function windowed(p,level){
 return G.Robust.subset(p,p.items.flatMap((x,i)=>x.level<=level?[i]:[]))
}
function settings(p,params){
 const project={...p,delta:params.delta,hurdle:params.hurdle}
 const ids=p.items.flatMap((x,i)=>params.allowed&&!params.allowed.includes(i)?[]:[i])
 const sub=G.Robust.subset(project,ids)
 sub.items=sub.items.map((x,j)=>({...x,cost:params.costs?.[ids[j]]??x.cost,
 eps:round(x.eps*(params.scale??1)),bias:round(x.bias*(params.scale??1))}))
 return sub
}
G.LeafGeneration={species,grow,diff,round,windowed,scopes,settings}
})(globalThis)
// @next-script
(function (G) {
'use strict'
const S = 1e6
const ticks = x => Math.round(x * S)
const round = x => ticks(x) / S
const family = h => JSON.stringify([h.model, h.regrow, h.eff])

// 只改变处理后的籽粒分配。生长轨迹、去叶量、整荚和其他器官预测均保持不变。
function makeRow(p, neutral, allocation) {
  const { amount, baseShare } = p.settings
  const factor = 1 + allocation * amount
  if (!(factor > 0 && baseShare * factor <= 1)) return null
  const gain = round(100 * (neutral.ratio * factor - 1))
  const treated = round(neutral.neutralTreated * factor)
  const values = p.items.map((x, i) => {
    if (x.id === 'harvest') return gain
    if (x.id !== 'share') return neutral.values[i]
    const t = (x.day - p.day) / (p.end - p.day)
    return round(100 * baseShare * t * amount * allocation * Math.max(0, 2 * t - 1))
  })
  const id = [neutral.model, neutral.regrow, neutral.eff, allocation].join(' / ')
  return { ...neutral, id, initial: false, allocation, gain, treated, values }
}

function search(p, indices) {
  const R = G.Robust
  if (p.kind !== 'simulation' || !Array.isArray(p.settings?.allocation)) return null
  const c = R.prepare(p), capacity = 512 - p.scenarios.length
  if (!Array.isArray(indices) || new Set(indices).size !== indices.length ||
      !indices.every(i => Number.isInteger(i) && i >= 0 && i < p.items.length)) {
    throw Error('网格外搜索需要有效且不重复的测项下标')
  }
  const grid = [...new Set(p.settings.allocation)].sort((a, b) => a - b)
  if (!capacity || grid.length < 2) return null
  const mask = indices.reduce((m, i) => m | (1 << i), 0)
  // 末期指标就是收益。两个强制行动的收益至少相差 2δ 加两个最小刻度。
  if (indices.some(i => p.items[i].id === 'harvest' &&
      c.tests[i].eps + c.groups[c.tests[i].g].bias <= c.d)) return null
  // 原方案本身须可行，避免把原有的歧义归因于扩展。
  for (const a of c.positive) for (const b of c.negative) {
    if (R.intersect(c, a, b, mask)) return null
  }

  const used = new Set(), occupied = new Map(), oldP = [], oldN = [], newP = [], newN = []
  for (const m of c.models) {
    const row = p.scenarios[m.i], key = family(row)
    used.add(row.id)
    if (!occupied.has(key)) occupied.set(key, new Set(grid))
    occupied.get(key).add(row.allocation)
    const entry = { ...m, row, key, simple: true, added: false }
    if (m.net > c.d) oldP.push(entry)
    if (m.net < -c.d) oldN.push(entry)
  }
  const processed = new Set()
  for (const h of p.scenarios) {
    if (h.allocation !== 0 || !Number.isFinite(h.ratio) || !Number.isFinite(h.neutralTreated)) continue
    const key = family(h), seen = occupied.get(key)
    if (processed.has(key)) continue
    processed.add(key)
    const points = [...seen].sort((a, b) => a - b)
    function add(x, simple) {
      const allocation = round(x)
      if (!(allocation > grid[0] && allocation < grid[grid.length - 1]) || seen.has(allocation)) return
      seen.add(allocation)
      const row = makeRow(p, h, allocation)
      if (!row || used.has(row.id)) return
      used.add(row.id)
      const net = ticks(row.gain) - c.h
      if (Math.abs(net) <= c.d) return
      const side = net > 0 ? newP : newN
      side.push({ row, key, simple, added: true, net, v: row.values.map(ticks) })
    }
    // 每个相邻区间先作四等分，再反求两个行动边界外第一个收益刻度附近的位置。
    for (let i = 1; i < points.length; i++) {
      for (let k = 1; k <= 3; k++) add(points[i - 1] + (points[i] - points[i - 1]) * k / 4, true)
    }
    if (h.ratio > 0) for (const sign of [-1, 1]) {
      const gain = (c.h + sign * (c.d + 1)) / S
      const x = ((1 + gain / 100) / h.ratio - 1) / p.settings.amount
      for (let k = -1; k <= 1; k++) add(x + k / S, false)
    }
  }

  // 先尝试只加一行。优先保留同一模型与响应参数、分点简单、损失下界高的反例。
  let best = null
  function scan(positive, negative) {
    for (const a of positive) for (const b of negative) {
      const rank = 2 * Number(a.key === b.key) + Number(a.simple && b.simple)
      const loss = Math.min(a.net, -b.net)
      if (best && (rank < best.rank || (rank === best.rank && loss <= best.loss))) continue
      if (R.intersect(c, a, b, mask)) best = { a, b, rank, loss }
    }
  }
  scan(newP, oldN)
  scan(oldP, newN)
  if (!best && capacity >= 2) scan(newP, newN)
  if (!best) return null

  const pair = [best.a, best.b]
  const scenarios = pair.filter(x => x.added).map(x => x.row)
  const q = R.subset({ ...p, scenarios: pair.map(x => x.row) }, indices)
  const { witness } = R.solve(q)
  if (!witness) return null
  const replay = R.infer({ ...p, scenarios: [...p.scenarios, ...scenarios] },
    indices, witness.rows.map(x => x.y))
  if (replay.status !== 'ambiguous' || !pair.every(x => replay.ids.includes(x.row.id))) return null
  return { scenarios, witness }
}

G.LeafRefine = { search }
})(globalThis)
// @next-script
(function(G){
'use strict'
const R=G.Robust,L=G.LeafGeneration
function legacy(j){
 const round=L.round
 if(j.schema!=='trial-design-1'||j.settings.k||j.settings.t)throw Error('仅兼容旧版无缺读、无异常点项目。')
 return R.subset({type:'LeafDecision/1',kind:'external',name:j.title.split(' · ')[0],title:j.title,id:'legacy',source:j.source,treatment:j.context,
  note:'从旧版转换。读数与收益沿用原表口径，保留六位小数。纳入全部启用情景，所有测项只作先导。'+j.notes.join(' '),
  actions:j.actions,unit:'百分点',delta:round(j.settings.r),hurdle:round(j.settings.tau),
  items:j.tests.map(t=>({id:t.id,label:t.label,unit:'百分点',batch:t.group||t.id,cost:t.cost,eps:round(t.eta),bias:round(t.beta),level:1})),
  scenarios:j.scenarios.filter((s,i)=>j.include[i]).map(s=>({id:String(s.id),values:s.mu.map(round),gain:round(s.delta),initial:true}))},
  j.tests.flatMap((t,i)=>j.enabled[i]?[i]:[]))
}
function validate(p){
 if(p.type!=='LeafDecision/1'||!Array.isArray(p.actions)||p.actions.length!==2||![...p.actions,p.name,p.id,p.title].every(x=>typeof x==='string'&&x.trim()))throw Error('请输入有效项目名、物种、编号和两项行动。')
 if(!p.items.every(x=>typeof x.label==='string'&&Number.isInteger(x.level)&&x.level>=0&&x.level<4&&typeof x.unit==='string'))throw Error('每个测项需要标签、单位和 0 到 3 的开放阶段。')
 R.prepare(p)
 if(!p.scenarios.some(s=>s.initial!==false))throw Error('请保留至少一个初始情景。')
 return p
}
function group(input,name){
 const s=input.db.plants.find(x=>x.label===name)
 return input.trials.filter(t=>[s.label,...s.names].some(n=>[t.name,...(t.names||[])].some(w=>w.toLowerCase()===n.toLowerCase())))
}
function stage(p,level){
 const q=L.windowed(p,level),ans=R.analyze(q)
 return {level,p:q,...ans}
}
function run(input,stress=false){
 let p=validate(input),events=[],limit=false
 const levels=[...new Set([0,...p.items.map(x=>x.level)])].sort((a,b)=>a-b)
 const start=levels.map(k=>stage(p,k))
 let out=start
 // Use a common augmented library for every window. Each accepted failure is replayed with both actual source rows.
 if(stress&&input.kind==='simulation'){
  const done=new Set()
  for(let step=0;step<6;step++){
   let changed=false
   for(const {level,p:q,full} of out){
    if(full.status!=='optimal')continue
    const indices=full.indices.map(i=>p.items.findIndex(x=>x.id===q.items[i].id))
    const key=JSON.stringify(indices)
    if(done.has(key))continue
    if(p.scenarios.length>=512){limit=true;break}
    const z=G.LeafRefine.search(p,indices)
    done.add(key)
    if(!z)continue
    const next={...p,scenarios:p.scenarios.concat(z.scenarios)}
    validate(next)
    const pair=next.scenarios.filter(s=>[z.witness.a,z.witness.b].includes(s.id))
    const verify=R.solve(R.subset({...next,scenarios:pair},indices))
    if(verify.status!=='impossible'||pair.length!==2)throw Error('新增反例未能复现')
    events.push({level,indices,added:z.scenarios.map(x=>x.id),witness:verify.witness,cost:full.cost})
    p=next
    out=levels.map(k=>stage(p,k))
    changed=true
    if(step===5)limit=true
    break
   }
   if(!changed)break
  }
 }
 return {p,input,levels,stages:out.map((r,i)=>({...r,grid:start[i].full,bound:R.minimax(r.p)})),events,limit,stress,base:start}
}
G.DecisionPipeline={legacy,group,validate,stage,run}
})(globalThis)
// @next-script
(function(G){
'use strict'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const n=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'—'
const signed=(x,d=2)=>(x>0?'+':'')+n(x,d)
const amt=x=>x===null?'无解':String(x)
const link=(url,label)=>/^https?:\/\//i.test(url)?`<a target="_blank" rel="noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`:esc(label)
const grid=(headers,rows)=>'<div class="dc-scroll"><table><thead><tr>'+headers.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const fold=(label,html,opened=false)=>`<details class="dc-fold"${opened?' open':''}><summary>${esc(label)}</summary><div>${html}</div></details>`
const label=(p,plan)=>plan.status==='impossible'?'所有可用读数仍有冲突':plan.indices.map(i=>p.items[i].label).join(' ＋ ')||'无需追加观测'
const stageNames=['本批处理前','常规先导','增加籽粒占比','允许末期收获']
const stageTitle=(p,i)=>p.kind==='simulation'?stageNames[i]:['本批处理前','先导试验','扩展先导','末期先导'][i]
const action=(p,result)=>result.status==='outside'?'超出情景范围，暂缓判断':result.status==='ambiguous'?'仍有冲突，暂缓判断':result.status==='impossible'?'训练库无解':p.actions[result.decision]
function answer(p,r){
 if(r.status==='outside')return '<strong>读数超出当前情景库</strong><p>先复核单位和误差界，再检查对照或补充机制。没有兼容情景，本次不作决定。</p>'
 return `<strong>${esc(action(p,r))}</strong>${r.allowed.length===2?' · 两个行动均在容限内，按较小最坏损失选择，持平取第一项。':''}
 <p>兼容 ${r.ids.length} 个情景，净收益范围 [${r.range.join('，')}]。${p.actions.map((s,i)=>esc(s)+'的最坏损失为 '+r.loss[i]).join('，')}，容限 ${p.delta}。${r.status==='ambiguous'?'两个行动都可能超过容限。':''}</p>`
}
function pairBox(p,w,indices,withTable=true){
 const equal=w.rows.every(r=>r.muA===r.muB)
 return `<div class="dc-pair"><div><small>情景 A　·　须${esc(p.actions[1])}</small><b>${signed(w.netA,4)}</b><span>${esc(w.a)}</span></div><div><small>情景 B　·　须${esc(p.actions[0])}</small><b>${signed(w.netB,4)}</b><span>${esc(w.b)}</span></div></div>
 <p>${!w.rows.length?'空读数无法区分这两个情景。':equal?'两边 '+w.rows.length+' 项预测完全一致，仪器即使没有误差也无法区分。':'在误差界内，两边能产生完全相同的一组读数。'}任一确定性选择在其中至少一个情景损失 ≥ <b>${w.unavoidable}</b>，超过容限 ${p.delta}。</p>${withTable&&w.rows.length?grid(['测项','A 预测','B 预测','共同读数','A / B 偏移','A / B 独立误差'],w.rows.map((r,i)=>[p.items[indices[i]].label,r.muA,r.muB,r.y,r.biasA+' / '+r.biasB,r.errorA+' / '+r.errorB])):''}`
}
function head(d,k,interactive){
 const {p,level,initial,full,grid:coarse,prior}=d.stages[k],bad=full.status==='impossible',zero=full.cost===0
 const w=full.witness
 const plan=bad?'无法保证选对':zero?'可直接判定 · '+action(p,prior):full.indices.length+' 项观测'
 const btn=d.stages.map((r,i)=>`<${interactive?'button':'div'} class="dc-stage ${k===i?'selected':''}" ${interactive?'data-level="'+i+'" aria-pressed="'+(k===i)+'"':''}><span>${stageTitle(p,r.level)}</span><strong>${r.full.cost===null?'无解':r.full.cost===0?'可免测':'成本 '+r.full.cost}</strong></${interactive?'button':'div'}>`).join('')
 const types={simulation:'机理模拟',field:'田间均值回放',external:'外部情景'}
 return `<div class="dc-heading"><span>${types[p.kind]||'导入情景'}　/　${esc(p.id)}</span><span>${esc(p.treatment)}　·　容许损失 ${p.delta}　·　门槛 ${p.hurdle}</span></div>
 <div class="dc-stages" style="--count:${d.stages.length}">${btn}</div>
 <div class="dc-hero"><div class="dc-main"><small>${stageTitle(p,level)}　 /　${bad?'可辨识性检验':'最低成本 '+full.cost+'　·　固定方案'}</small>
 <h2>${esc(plan)}</h2><p>${bad?'已计入全部 '+p.items.length+' 项可用观测。两个情景可给出同一组读数，却需要相反行动。':zero?'当前情景中，'+esc(action(p,prior))+'的最坏损失为 '+prior.worst+'。该结论只覆盖已纳入情景。':esc(label(p,full))+'。实际行动取决于测量结果。'}</p>
 <div class="dc-line">${level===0?'仅限处理前可知信息。':'须先设处理与对照小区，仅供后续可比批次判断。'}${p.kind==='simulation'?'使用历史全季环境进行条件模拟。':''}</div></div>
 <div class="dc-aside"><small>${w?'同一读数下的净收益':'最优性检查'}</small>${w?pairBox(p,w,p.items.map((_,i)=>i),false):`<h3>${full.pairs.toLocaleString('en-US')} 对行动冲突情景</h3><p>${zero?'没有必须区分的情景对。':'入选组合可区分所有冲突对。低于该成本的 '+full.cheaper+' 个组合均不满足容限。'}</p><p>${full.scenarios} 个情景　·　${p.items.length} 个可选测项</p>`}</div></div>
 ${p.kind==='simulation'?`<div class="dc-story"><span>初始库　<b>${amt(initial.cost)}</b></span><span>→　加入分配机制　<b>${amt(coarse.cost)}</b></span>${d.stress?'<span>→　网格外搜索　<b>'+amt(full.cost)+'</b></span>':''}<small>数值为相对成本</small></div>`:''}`
}
function details(d,k,showAll=false){
 const {p,initial,full,challenge,level,grid:original,verification:v}=d.stages[k]
 const rows=p.items.map((x,i)=>[x.label,x.unit,x.cost,'±'+x.eps,x.batch,'±'+x.bias,full.indices.includes(i)?'入选':''])
 let txt=''
 if(p.kind==='simulation'){
  let story=`<p>初始库有 ${initial.scenarios} 个情景，假定摘叶不改变荚内籽粒占比。初始方案为“${esc(label(p,initial))}”。随后保持全荚质量守恒，允许籽粒和荚壁之间重新分配，重新计算摘叶损失。</p>`
  if(challenge)story+='<h4>初始方案失效的反例</h4>'+pairBox(p,challenge,initial.indices)
  else story+=initial.status==='impossible'?'<p>初始库已经无解。</p>':'<p>在当前扩充范围内未推翻初始方案。</p>'
  story+=`<p>预设网格方案为“${esc(label(p,original))}”，成本 ${amt(original.cost)}。${d.stress?'全项目共接受 '+d.events.length+' 轮额外反例，随后在相同扩充库上重算各个窗口。':'未开启网格外搜索。'}</p>`
  for(const ev of d.events)story+=`<h4>${stageTitle(p,ev.level)} · 成本 ${ev.cost} 的方案失效</h4>`+pairBox(d.p,ev.witness,ev.indices)
  story+='<p>情景编号依次标记方程组合、叶面积恢复系数、短期效率响应、籽粒分配响应。'+(d.limit?'本轮达到扩充上限。':'')+'范围内搜索到的反例可以复算。未发现新反例不能保证连续参数域内没有其他反例。</p>'
  txt+=fold('遗漏机制怎样改变决定',story,showAll)
 }
 let proof=full.status==='impossible'?pairBox(p,full.witness,p.items.map((_,i)=>i))+'<p>上表的共同读数同时符合两行的共享偏移与独立误差界。删去任何列，剩余读数仍相同。即使依据已有读数决定下一个测项，也可沿相同读数走到末尾。没有确定性规则能对每个允许情景和误差都达到容限。</p>':
 `<p>净收益超过 +${p.delta} 的情景有 ${full.forcedPick} 个，低于 −${p.delta} 的有 ${full.forcedKeep} 个。方案须分开 ${full.pairs} 对行动冲突情景。最优成本 ${full.cost}，共有 ${full.cheaper} 个更便宜的集合。搜索记录中的每一行都是有效的必要条件。${v?'独立整数核验完成，同成本可行集合有 '+v.equalCostFeasible+' 个。':''}</p>`+
 (full.log.length?grid(['被排除方案','成本','情景 A','情景 B','至少追加其中一项'],full.log.map(x=>[x.tested.map(i=>p.items[i].id).join('、')||'空集',x.cost,x.a,x.b,x.requireOne.map(i=>p.items[i].id).join('、')])):'')
 proof+='<p>同批共享一个偏移。对选中测项 i，若每个批次的 [−2B, 2B] 与所有 [μAi−μBi−2εi, μAi−μBi+2εi] 的交集均非空，两种情景就可能给出相同读数。对所有冲突对排除此情形，等价于每次都能找到至少一个达标行动。最低成本按固定日程计算。</p>'
 proof+=' <p>固定当前情景库，测完本窗口所有项目后，能保证的最小最坏损失为 <b>'+d.stages[k].bound.threshold+'</b>。它等于所有能给出相同读数且收益异号的情景对中，较小绝对净收益的最大值。无此类情景对时取零。修改容限并重算可能触发新的反例搜索。</p>'
 if(v)proof+='<p>已用独立核验器复算这份结论。核验仅针对当前数据与有界误差模型。</p>'
 txt+=fold(full.status==='impossible'?'不可判定证明与共同读数':'最优性证明与搜索记录',proof,showAll)
 txt+=fold('可测指标、单位与误差',grid(['指标','单位','成本','独立误差','批次','共享偏移','选取'],rows)+'<p>每项成本按一整组读数计。处理与对照均需取样，单位成本、误差和偏移界均由研究者设定。</p>',showAll)
 const src=[].concat(p.source||[]).map(x=>link(x,typeof x==='string'&&x.startsWith('http')?x.split('/').pop()||'原文':x)).join('　')
 let notes=`<p>${esc(p.title)}　·　${esc(p.treatment)}</p><p>${esc(p.note||'')}</p><p>${src}</p>`
 if(p.kind==='simulation'){
  const m=p.settings
  notes+=`<p>用 ${esc(p.train)} 校准，${esc(p.id)} 提供初值、气象、叶面积指数和观测日历。有效期为播后第 ${p.start} 至 ${p.end} 天。${p.models} 个方程组合的摘叶输出均为假设模拟。尚无对应处理实测。最大碳收支残差 ${p.carbon.toExponential(2)} g C/m²，最大累计未满足维持需求 ${n(Math.max(...p.scenarios.map(s=>s.unmet)),3)} g C/m²。后者受模型内碳供应上限约束。${p.excluded.length?'因分母无效，剔除 '+esc(p.excluded.join('、'))+'。':''}</p>
  <p>摘除叶干重比例 f = ${m.amount}，叶面积恢复系数 ${esc(m.regrowth.join(' / '))}，效率响应 ${esc(m.efficiency.join(' / '))}，半衰期 ${n(p.halfDays)} 天。末期籽粒干重取全荚重 × ${m.baseShare} × (1 + f × 分配响应)，对照的分配响应为零。网格为 ${esc(m.allocation.join(' / '))}。这套干预假设独立于组装文献。</p>
  <p>常规器官变化 = 100 × (处理 / 对照 − 1)。籽粒占比变化 = 100 × (处理籽粒重 / 处理全荚重 − 对照籽粒重 / 对照全荚重)。对照与处理均按相同干基计算。末期采用最后有效日，可能早于成熟。</p>`
  notes+=grid(['方程组合','热时尺度','效率','文献编号'],p.provenance.map(x=>[x.id,n(x.cap),n(x.eta,4),x.sources.join(' / ')]))
  notes+=p.papers.filter(a=>p.provenance.some(m=>m.sources.includes(a.id))).map(a=>'<p>'+esc(a.id)+'　'+link(a.url,a.title)+'</p>').join('')
 }else if(p.kind==='field'){
  notes+=grid(['站点年份','对照 kg/ha','摘叶 kg/ha','收益（%）'],p.scenarios.map(s=>[s.id,s.control,s.treated,n(s.gain)]))
 }
 notes+='<p>收益与门槛均按百分点计。净收益 g 为摘叶相对于不摘叶的收益减去门槛。不摘损失 max(0,g)，摘叶损失 max(0,−g)。损失等于容限时视为达标。模型与成本假设均需独立核实。</p>'
 return txt+fold('来源、干预假设与适用范围',notes,showAll)
}
function held(p,e){
 return `<h3>逐站点年份留一　·　覆盖 ${e.decided} / ${e.n}</h3><p>有决定且损失达标 ${e.safe} 组，超限 ${e.decided-e.safe} 组，弃权 ${e.abstained} 组。用其余站点年份求方案，只读取留出组的入选指标，最后用该组产量均值评分。弃权没有损失分数。</p>`+
 grid(['留出组','入选测项','成本','判定','留出收益 %','损失'],e.rows.map(x=>[x.id,x.cost===null?'—':x.items.join('、')||'免测',amt(x.cost),action(p,x),signed(x.gain),n(x.loss)]))
}
function html(title,body,style){
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+style+'</style><body class="dc-page"><main class="dc"><div class="dc-mark">植序　/　决策实验室　　2.0</div><h1>'+esc(title)+'</h1>'+body+'</main></body></html>'
}
G.LeafView={esc,n,signed,grid,fold,link,head,details,held,amt,stageTitle,label,pairBox,answer,html}
})(globalThis)
