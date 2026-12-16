(function(G){
'use strict'

// 固定回测窗口由成熟日、LAI 覆盖和可测日历限定。目标季只提供首日干重。
function build(fit,masked,cfg){
 const {id,obs,phenology:{maturity}}=masked
 const start=obs.find(o=>Number.isFinite(o.lai))?.day
 const anchor=obs.find(o=>o.day>=start&&Number.isFinite(o.shoot))
 if(!anchor)throw Error('缺少可初始化的记录')
 const end=Math.max(maturity,obs.at(-1).day)
 if(!Number.isInteger(end)||end<0||end>=1000)throw Error('回测窗口超出有效日序')

 // prepare 需要连续日序及覆盖标志。占位零仅供检查日历，不读取目标季天气。
 // panel 的 proxy 分支在热时、模拟和灵敏度计算前按播后日替换全部天气和 LAI。
 const days=Array.from({length:end+1},(_,day)=>({day,tmin:0,tmax:0,rad:0}))
 const calendar=obs.map(o=>{
  if(!Array.isArray(o.available))throw Error('缺少可测器官清单')
  return {
   day:o.day,available:o.available.slice(),lai:Number.isFinite(o.lai)?0:null,
   shoot:o===anchor?o.shoot:(Number.isFinite(o.shoot)?0:null),
   leaf:o===anchor?o.leaf:null,stem:o===anchor?o.stem:null,fruit:o===anchor?o.fruit:null
  }
 })
 return G.Experiment.panel(fit,{id,obs:calendar,days,phenology:{maturity}},cfg,true)
}

G.Forecast={build}
})(globalThis)
// @next-script
(function(G){
'use strict'

// v1.8 ranks sites by marginal gain. Reveal the same fixed sites in calendar order.
function fixed(ctx,k){
 const {indices}=G.Experiment.design(ctx,k)
 return indices.slice().sort((a,b)=>ctx.options[a].day-ctx.options[b].day)
}

function even(ctx,k){
 const {days,options}=ctx
 if(!Number.isInteger(k)||k<1||k>days.length||k>ctx.cfg?.maxBudget)
  throw Error('预算超出可用的采样日期数。')
 const first=days[0],last=days.at(-1)
 let start=0,plans=[[]]
 for(let j=0;j<k;j++){
  const target=k===1?(first+last)/2:first+(last-first)*j/(k-1)
  // Keep the earlier day on ties and reserve enough dates for all later visits.
  let best=start
  for(let i=start+1;i<=days.length-k+j;i++){
   if(Math.abs(days[i]-target)<Math.abs(days[best]-target))best=i
  }
  const group=options.flatMap((x,i)=>x.day===days[best]?[i]:[])
  if(!group.length)throw Error('等间隔采样日期缺少可测器官。')
  plans=plans.flatMap(plan=>group.map(i=>[...plan,i]))
  start=best+1
 }
 return plans
}

function rmse(pred,y){
 if(!Number.isSafeInteger(pred?.length)||pred.length<1||pred.length!==y?.length)
  throw Error('预测与观测序列须非空且等长。')
 let sum=0
 for(let i=0;i<pred.length;i++){
  if(!Number.isFinite(pred[i])||!Number.isFinite(y[i]))throw Error('预测与观测须为有限数值。')
  sum+=(pred[i]-y[i])**2
 }
 if(!Number.isFinite(sum))throw Error('误差计算超出有效范围。')
 return Math.sqrt(sum/pred.length)
}

G.Comparators={fixed,even,rmse}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {dot,sum,normalize,identity,transform,shrink}=G.Experiment
const ensure=(b,msg)=>{if(!b)throw Error(msg)}
const key=x=>JSON.stringify([x.organ,x.indicator||'干重',x.unit||'g/m²'])
const clip=(x,a,b)=>Math.min(b,Math.max(x,a))
const indexOfMax=w=>w.indexOf(Math.max(...w))
const phase=(x,end)=>Number.isFinite(x.stage)?x.stage:x.day/Math.max(1,end)
function tail(z){
 // Absolute error below 8e-8 (five-term normal CDF approximation).
 const a=Math.abs(z),t=1/(1+0.2316419*a)
 const q=0.3989422804014327*Math.exp(-.5*a*a)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return z<0?1-q:q
}
function excess(x,y){
 return (y-clip(y,x.low,x.high))/x.sigma
}
function record(x,y,end){
 ensure(Number.isFinite(y)&&Number.isFinite(x.low)&&Number.isFinite(x.high)&&x.low<=x.high&&Number.isFinite(x.sigma)&&x.sigma>0,'参考观测、预测范围或噪声无效')
 const z=excess(x,y),stage=phase(x,end)
 ensure(Number.isFinite(stage)&&Number.isFinite(z),'参考发育阶段或标准化偏差无效')
 return {organ:x.organ,indicator:x.indicator||'干重',unit:x.unit||'g/m²',stage,day:x.day,low:x.low,high:x.high,sigma:x.sigma,value:y,z}
}
function reference(fit,cfg){
 const a=fit.run.first
 const c=G.Experiment.panel(fit,G.Experiment.mask(a,cfg),cfg)
 const map=new Map(a.obs.map(o=>[o.day,o]))
 return c.options.concat(c.exam).map(x=>record(x,map.get(x.day)[x.organ],a.phenology.maturity))
}
function screen(ctx,history,cfg){
 const sites=ctx.options.concat(ctx.exam),end=ctx.days.at(-1)
 const refs=history.map(t=>({...t,metric:key(t)}))
 return sites.map(x=>{
  const stage=phase(x,end),metric=key(x)
  let mass=0,b=0,u=0,count=0
  for(const r of refs)if(r.metric===metric){
   const a=Math.exp(-.5*((stage-r.stage)/cfg.length)**2)
   const g=clip(r.z,-cfg.clip,cfg.clip)
   count++;mass+=a;b+=a*g;u+=a*g*g
  }
  // The dispersion includes the standardized common excess, not the spread of the candidate set.
  const mean=b/(mass+cfg.shrink)
  const sd=Math.min(cfg.cap,Math.sqrt(cfg.priorSD**2+Math.max(0,u/(mass+cfg.shrink)-mean*mean)))
  return {mean,sd,count,mass,stage,metric}
 })
}
function prepare(ctx,history,cfg){
 const sites=ctx.options.concat(ctx.exam)
 ensure(sites.length>0&&ctx.models.length>=2&&cfg.weights.length===3&&cfg.length>0&&cfg.shrink>0&&cfg.gap>0,'缺少模型或无效的实验协议')
 const prior=screen(ctx,history,cfg)
 const kernel=(i,j)=>{
  const p=prior[i],q=prior[j]
  return p.metric===q.metric?p.sd*q.sd*Math.exp(-.5*((p.stage-q.stage)/cfg.length)**2):0
 }
 return {ctx,sites,prior,cfg,kernel,history}
}
function start(env,budget){
 const {ctx:c,sites,prior}=env
 ensure(Number.isInteger(budget)&&budget>0&&budget<=Math.min(c.days.length,c.cfg.maxBudget),'次数超出可用的测量日期数')
 const log=c.weights.map(Math.log)
 const mean=sites.map((x,i)=>x.mu.map(mu=>mu/x.sigma+prior[i].mean))
 return {env,budget,last:-1,seen:[],log:log.slice(),rawLog:log.slice(),w:c.weights.slice(),raw:c.weights.slice(),mean,
   rows:c.sens.rows.map(a=>a.slice()),inv:identity(c.sens.keys.length),factors:[]}
}
function cov(st,i,j){
 let v=st.env.kernel(i,j)
 for(const col of st.factors)v-=col[i]*col[j]
 return v
}
function inspect(st,i){
 const {env:{sites,prior,cfg,ctx},mean,w,raw}=st,x=sites[i]
 const v=Math.max(0,cov(st,i,i)),sd=Math.sqrt(1+v)
 const lower=x.low/x.sigma-cfg.gap,upper=x.high/x.sigma+cfg.gap
 const lo=lower<=0?0:dot(w,mean[i].map(m=>tail((m-lower)/sd)))
 const hi=dot(w,mean[i].map(m=>tail((upper-m)/sd)))
 const predicted=Math.max(0,dot(w,mean[i])*x.sigma)
 const plain=dot(raw,x.mu)
 const risk=clip(lo+hi,0,1)
 const p=prior[i]
 return {i,day:x.day,stage:p.stage,organ:x.organ,indicator:x.indicator||'干重',unit:x.unit||'g/m²',low:x.low,high:x.high,sigma:x.sigma,plain,predicted,risk,lo,hi,
   priorMean:p.mean,priorSD:p.sd,referenceCount:p.count,support:p.mass,variance:v,novelty:clip(v/(p.sd**2),0,1),
   best:ctx.models[indexOfMax(w)].id,weight:Math.max(...w)}
}
function observe(st,i,y){
 const {env:{ctx:c,sites,cfg},mean,rows,inv}=st,x=c.options[i]
 ensure(x&&x.day>st.last&&st.seen.length<st.budget,'只能测量未经过的日期，且不能超过预算')
 ensure(Number.isFinite(y)&&y>=0&&y/x.sigma<=1e9,'请输入非负、有限的实测值并核对单位')
 const before=inspect(st,i),den=1+before.variance,s=Math.sqrt(den),t=y/x.sigma
 const innov=mean[i].map(m=>t-m)
 const col=sites.map((_,j)=>cov(st,i,j)/s)
 const log=st.log.map((a,j)=>a-.5*innov[j]**2/den)
 const rawLog=st.rawLog.map((a,j)=>a-.5*((y-x.mu[j])/x.sigma)**2)
 const w=normalize(log),raw=normalize(rawLog)
 const row=rows[i].map(z=>z/s),z=transform(inv,row)
 shrink(inv,z,1+dot(z,row))
 for(let j=0;j<sites.length;j++){
  const a=col[j]
  if(!a)continue
  for(let b=0;b<c.models.length;b++)mean[j][b]+=a*innov[b]/s
  for(let k=0;k<row.length;k++)rows[j][k]-=a*row[k]
 }
 const change=.5*sum(w.map((v,j)=>Math.abs(v-st.w[j])))
 st.factors.push(col)
 Object.assign(st,{log,rawLog,w,raw,last:x.day})
 const gap=excess(x,y)
 const event={...before,value:y,gap,miss:Math.abs(gap)>cfg.gap,change,top:c.models[indexOfMax(w)].id,posterior:w.slice(),rawPosterior:raw.slice(),topWeight:Math.max(...w)}
 st.seen.push(event)
 return event
}
// Greedily fill the remaining visits, then execute the earliest member only.
// No future value is read or imputed to decide the order.
function propose(st,weights=st.env.cfg.weights){
 const {env:{ctx:c,prior},w,mean}=st,remaining=st.budget-st.seen.length
 if(!remaining)return []
 ensure(weights.every(t=>Number.isFinite(t)&&t>=0)&&sum(weights)>0,'请指定有效的设计权重')
 const pairs=[]
 for(let a=0;a<w.length;a++)for(let b=0;b<a;b++)if(w[a]*w[b]>0)pairs.push({a,b,mass:w[a]*w[b]})
 const inv=st.inv.map(r=>r.slice()),used=new Set(),chosen=[]
 const pool=c.options.flatMap((x,i)=>{
  if(x.day<=st.last)return []
  const q=inspect(st,i),s=Math.sqrt(1+q.variance)
  const row=st.rows[i].map(v=>v/s)
  const sep=Float64Array.from(pairs,p=>-Math.expm1(-.125*((mean[i][p.a]-mean[i][p.b])/s)**2))
  return [{q,row,sep}]
 })
 let scale
 for(let j=0;j<remaining;j++){
  const ranked=[]
  for(const {q,row,sep} of pool){
   if(used.has(q.day))continue
   const z=transform(inv,row),den=1+dot(row,z)
   let d=0,r=q.risk*q.novelty
   for(let h=0;h<pairs.length;h++)d+=pairs[h].mass*sep[h]
   for(const alt of chosen){
    const u=prior[q.i],v=prior[alt.i]
    if(u.metric===v.metric)r*=1-Math.exp(-((u.stage-v.stage)**2)/st.env.cfg.length**2)
   }
   ranked.push({q,z,den,sep,terms:[d,Math.log(den),r]})
  }
  ensure(ranked.length,'剩余日期不足')
  if(!scale)scale=weights.map((_,h)=>Math.max(1e-12,...ranked.map(r=>r.terms[h])))
  for(const v of ranked){
   v.components=v.terms.map((t,h)=>t/scale[h])
   v.gain=dot(v.components,weights)/sum(weights)
  }
  const best=ranked.sort((a,b)=>b.gain-a.gain||a.q.day-b.q.day||a.q.i-b.q.i)[0]
  const {q,components,gain,z,den,sep}=best
  chosen.push({...q,priority:j+1,components,gain})
  used.add(q.day);shrink(inv,z,den)
  pairs.forEach((p,h)=>{p.mass*=1-sep[h]})
 }
 return chosen.sort((a,b)=>a.day-b.day)
}
function snapshot(st){
 const {ctx:c}=st.env
 const ids=c.exam.map((_,j)=>j+c.options.length)
 const pred=ids.map(i=>inspect(st,i))
 return {plain:pred.map(x=>x.plain),adjusted:pred.map(x=>x.predicted),top:c.models[indexOfMax(st.w)].id,weights:st.w.slice(),raw:st.raw.slice()}
}
G.Adaptive={start,prepare,reference,propose,inspect,observe,snapshot,record,excess,key,tail,cov}
})(globalThis)
// @next-script
(function(G){
'use strict'
const A=G.Adaptive,B=G.Comparators
const avg=arr=>arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:null
const median=arr=>{const a=[...arr].sort((a,b)=>a-b);return avg(a.slice(Math.floor((a.length-1)/2),Math.floor(a.length/2)+1))}
const indexes=xs=>xs.map(x=>x.i)
function advance(st,value,weights){
 const plan=A.propose(st,weights),pick=plan[0]
 const y=value(pick.i)
 const feedback=A.observe(st,pick.i,y)
 const next=A.propose(st,weights)
 return {...feedback,components:pick.components,gain:pick.gain,proposed:indexes(plan),updated:indexes(next),
   changed:plan.length>1&&plan[1].i!==next[0].i,revised:plan.slice(1).some((x,j)=>x.i!==next[j].i),
   next:next[0]||null,information:pick.priority}
}
function replay(env,k,read,fixed=null,weights){
 const st=A.start(env,k),rounds=[]
 while(st.seen.length<k){
  if(fixed){
   const i=fixed[st.seen.length];A.observe(st,i,read(i))
  }else rounds.push(advance(st,read,weights))
 }
 return {indices:indexes(st.seen),rounds,misses:st.seen.filter(x=>x.miss).length,...A.snapshot(st)}
}
function auc(rows){
 const yes=rows.filter(x=>x.miss),no=rows.filter(x=>!x.miss)
 if(!yes.length||!no.length)return null
 return avg(yes.map(a=>avg(no.map(b=>a.risk>b.risk+1e-12?1:b.risk>a.risk+1e-12?0:.5))))
}
function validate(rows,constant){
 const order=[...rows].sort((a,b)=>b.risk-a.risk||a.i-b.i)
 const top=order.slice(0,Math.ceil(order.length/4))
 return {n:rows.length,events:rows.filter(x=>x.miss).length,topN:top.length,hits:top.filter(x=>x.miss).length,auc:auc(rows),
   brier:avg(rows.map(x=>(x.risk-Number(x.miss))**2)),baseBrier:avg(rows.map(x=>(constant-Number(x.miss))**2)),
   meanRisk:avg(rows.map(x=>x.risk)),top:order[0]}
}
function prior(env){
 const st=A.start(env,1)
 return env.sites.map((x,i)=>A.inspect(st,i))
}
function audit(env,initial,read){
 const all=initial.map(x=>{
  const y=read(x.i),gap=A.excess(env.sites[x.i],y)
  return {...x,y,gap,miss:Math.abs(gap)>env.cfg.gap}
 })
 const constant=(env.history.filter(r=>Math.abs(r.z)>env.cfg.gap).length+1)/(env.history.length+2)
 const n=env.ctx.options.length
 return {constant,pool:validate(all.slice(0,n),constant),later:validate(all.slice(n),constant),all}
}
function reader(env,test){
 if(env.ctx.id!==test.id)throw Error('目标试验不匹配')
 const map=new Map(test.obs.map(o=>[o.day,o]))
 return i=>{
  const x=env.sites[i],v=map.get(x.day)?.[x.organ]
  if(!Number.isFinite(v)||v<0)throw Error('实测值无效')
  return v
 }
}
function compare(env,k,read){
 const {ctx:c}=env,n=c.options.length
 const frozen=A.propose(A.start(env,k))
 const old=B.fixed(c,k),equal=B.even(c,k)
 const policy=ids=>replay(env,k,i=>{if(i>=n)throw Error('未解封检验段');return read(i)},ids)
 const live=policy(null)
 const noRisk=replay(env,k,i=>{if(i>=n)throw Error('未解封检验段');return read(i)},null,[1,1,0])
 const batch=policy(indexes(frozen)),joint=policy(old)
 const equally=equal.map(policy)
 const none={...A.snapshot(A.start(env,k)),indices:[],misses:0}
 const truth=c.exam.map((_,j)=>read(n+j))
 function score(a){return {...a,p:B.rmse(a.plain,truth),g:B.rmse(a.adjusted,truth)}}
 const spread=equally.map(score)
 const even={p:avg(spread.map(t=>t.p)),g:avg(spread.map(t=>t.g)),count:equal.length,calendar:equal[0].map(i=>c.options[i].day),misses:avg(spread.map(t=>t.misses))}
 return {k,truth,live:score(live),noRisk:score(noRisk),batch:score(batch),joint:score(joint),none:score(none),even}
}
function summary(env,t){
 const list=['live','joint','even','batch','noRisk','none']
 const errors=key=>Object.fromEntries(list.map(k=>[k,t[k][key]]))
 return {k:t.k,n:t.truth.length,p:errors('p'),g:errors('g'),misses:errors('misses'),changed:t.live.rounds.filter(x=>x.changed).length,
   revised:t.live.rounds.filter(x=>x.revised).length,plans:Object.fromEntries(['live','joint','batch','noRisk'].map(k=>[k,t[k].indices.map(i=>{const x=env.ctx.options[i];return [x.day,x.organ]})]))}
}
G.Sequence={advance,prior,audit,reader,compare,summary,avg,median,replay,validate,auc}
})(globalThis)
// @next-script
(function(G){
'use strict'
const A=G.Adaptive,Q=G.Sequence,E=G.Experiment
function context(source,name,id,mode,base,spec){
 if(source.type==='PlantDesign/1'){
  const c=G.DesignExchange.portable(source,base)
  const list=[...source.sites].sort((x,y)=>x.day-y.day)
  list.forEach((x,i)=>{
   if(x.stage!=null){
    if(!Number.isFinite(x.stage)||x.stage<0||x.stage>1)throw Error('stage 需在 0 到 1 之间')
    c.options[i].stage=x.stage
   }
   if(x.mu.some(t=>t<0))throw Error('本接口仅支持非负指标')
  })
  const records=source.history||[]
  if(!Array.isArray(records)||records.length>4000)throw Error('参考记录数量超限')
  const history=records.map(x=>{
   if(typeof x.organ!=='string'||!x.unit||!x.indicator||!Number.isFinite(x.stage)||x.stage<0||x.stage>1||x.low<0||x.value<0)throw Error('参考记录需给出器官、单位、指标、发育指数及非负观测')
   return A.record(x,x.value,1)
  })
  return {name:source.name,id:source.name,mode:'external',title:'导入的模型与指标',env:A.prepare(c,history,spec)}
 }
 if(!source.db?.plants?.length||!Array.isArray(source.trials)||!Array.isArray(source.db.papers)||source.db.papers.length>150)throw Error('请检查研究输入的物种、论文与试验记录。')
 const {train,test}=E.pair(source.db,source.trials,name,id)
 const masked=E.mask(test,base),fit=E.fit(source.db,train,masked)
 const env=A.prepare(mode==='reference'?G.Forecast.build(fit,masked,base):E.panel(fit,masked,base),A.reference(fit,base),spec)
 return {env,test,name,id:test.id,title:test.title,train:train.id,trainTitle:train.title,mode}
}
function template(meta){
 const {ctx:c,history}=meta.env
 const plan={models:c.models.map((m,i)=>({...m,prior:c.weights[i]})),keys:c.sens.keys,labels:c.sens.labels,options:c.options,jacobian:c.sens.rows,cfg:c.cfg}
 const data=G.DesignExchange.exportPlan(meta.name,plan)
 data.sites.forEach((x,i)=>x.stage=c.options[i].stage??x.day/c.days.at(-1))
 data.history=history.map(({z,...r})=>r)
 data.notes='换物种时请替换各模型、参数、预测、正负扰动、误差及参考季历史记录。无参考季时请清空 history。所有指标为非负量，stage 表示 0 到 1 的发育进度。'
 return data
}
function create(meta,k){
 const {env,test}=meta,st=A.start(env,k)
 return {meta,k,st,rounds:[],initial:Q.prior(env),get:test?Q.reader(env,test):null,manual:false}
}
function step(s,value){
 const manual=value!==undefined
 if(!manual&&(!s.get||s.manual))throw Error('此模式仅接受本次实测输入。')
 if(!A.propose(s.st).length)throw Error('本轮预算已用完。')
 const r=Q.advance(s.st,manual?()=>value:s.get)
 s.rounds.push({...r,manual})
 if(manual)s.manual=true
 return r
}
function result(s){
 if(s.rounds.length!==s.k)throw Error('请先完成全部测量。')
 const {name,id,title,mode,train,trainTitle,test,env}=s.meta
 const {models,weights,days,anchor,holdout,options}=env.ctx
 const obj={name,id,title,mode,train,trainTitle,anchor,days,holdout,models:models.map((m,i)=>({id:m.id,tags:m.tags,w:weights[i]})),manual:s.manual,source:test?.source||[],note:test?.note}
 if(s.manual||!test){
  obj.risk={all:s.initial}
  obj.t={k:s.k,live:{rounds:s.rounds,...A.snapshot(s.st)}}
 }else{
  obj.t=Q.compare(env,s.k,s.get)
  if(!obj.t.live.indices.every((i,h)=>s.rounds[h].i===i))throw Error('逐步排程与整轮回放不一致。')
  obj.risk=Q.audit(env,s.initial,s.get)
 }
 return obj
}
function checkpoint(s,source){
 const {meta}=s
 return {type:'PlantLoop/1',source,name:meta.name,id:meta.id,mode:meta.mode,k:s.k,version:meta.env.cfg.version,
   readings:s.rounds.map(r=>({day:r.day,organ:r.organ,indicator:r.indicator,unit:r.unit,value:r.value,manual:r.manual}))}
}
function restore(meta,file){
 if(file.version!==meta.env.cfg.version||!Array.isArray(file.readings)||file.readings.length>file.k)throw Error('记录版本或轮次不匹配。')
 const s=create(meta,file.k)
 for(const r of file.readings){
  const x=A.propose(s.st)[0]
  if(!x||['day','organ','indicator','unit'].some(k=>r[k]!==x[k]))throw Error('输入模型或首选日程与原记录不匹配。')
  if(!Number.isFinite(r.value))throw Error('测量值无效。')
  const check=step(s,r.manual?r.value:undefined)
  if(check.value!==r.value)throw Error('存档与历史试验的读数不一致。')
 }
 return s
}
G.LoopSession={context,create,step,result,checkpoint,restore,template}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {esc:e,table,fold,n,link}=G.WeaveView
const organ=k=>({leaf:'叶',stem:'茎',fruit:'荚'})[k]||k
const item=x=>organ(x.organ)+(x.indicator||'干重')
const at=x=>x.day+' 天 · '+item(x)
const ranges=x=>n(x.low,1)+'–'+n(x.high,1)
const rank=v=>n(100*v,1),pct=v=>n(v*100,1)+'%'
const riskDesc=x=>x.hi>=x.lo?'可能普遍低估':'可能普遍高估'
const fmt=xs=>xs.map(x=>n(x,3)).join(' / ')
const tag=mode=>mode==='reference'?'参考季驱动':mode==='historical'?'目标季条件回放':'外部候选'
const list=(ids,xs)=>ids.map(i=>at(xs[i])).join('　→　')
const top=xs=>[...xs].sort((a,b)=>b.risk-a.risk||a.i-b.i)
const notes=mode=>mode==='reference'?'使用参考试验的天气和叶面积。目标季只提供初始条件、可测清单和回放窗口。':mode==='historical'?'使用目标季实测天气和叶面积，适合与上一版在相同条件下复核。':'使用导入的各模型预测与局部扰动。指标以输入单位为准。'
function initialRisk(pool,updated=false){
 const hottest=top(pool).slice(0,3)
 return `<div class="al-risk"><div class="al-line"><b>${updated?'更新后的共同偏差预警':'测量前的共同偏差预警'}</b><small>可选期 · 0–100 分</small></div>
 ${hottest.map(x=>`<div class="al-meter"><div>${e(at(x))}<small>${riskDesc(x)}</small></div><i><b style="width:${100*x.risk}%"></b></i><strong>${rank(x.risk)}</strong></div>`).join('')}
 <div class="al-foot">${hottest[0].referenceCount?'分数越高，越值得检查所有模型是否偏向同一侧。排程还考虑模型分歧和参数信息。':'这项指标没有匹配的历史观测，预警从零均值的默认偏差假设起步。'}</div></div>`
}
function riskTable(rows,revealed){
 return table(['播后日','器官与指标','单位','原模型范围','设定 σ','参考偏差 / σ','预警分','方向',...(revealed?['实测','超过边界 1σ']:[])],top(rows).map(x=>[x.day,item(x),x.unit,ranges(x),n(x.sigma),x.referenceCount?n(x.priorMean):'无记录',rank(x.risk),riskDesc(x),...(revealed?[n(x.y),x.miss?'是':'否']:[])]))
}
function trail(rounds,all){
 if(!rounds.length)return ''
 return `<div class="al-trail"><div class="al-line"><b>已测与下一步</b><small>${rounds.filter(x=>x.changed).length} 次改变下一项</small></div>${rounds.map((r,j)=>{
  const old=r.proposed.slice(1),next=r.updated
  return `<div class="al-step"><span>${j+1}</span><div><b>${e(at(r))}　${n(r.value)} ${e(r.unit)}</b>${r.manual?' · 手动输入':''}<small>${r.miss?(r.gap>0?'全部模型低估':'全部模型高估')+'，超出原范围 '+n(Math.abs(r.gap))+' σ':'未超过共同偏差阈值'}　·　首位 ${e(r.best)} → ${e(r.top)}，权重 ${pct(r.topWeight)}</small></div>
  <div class="al-outcome">${r.changed?'改测 '+e(at(all[next[0]])):next.length?'仍测 '+e(at(all[next[0]])):'预算用完'}${r.changed?'<small>原定 '+e(at(all[old[0]]))+'</small>':''}</div></div>`
 }).join('')}</div>`
}
function modelFold(rounds,models){
 const heads=['候选','方程组合','初始',...rounds.map((_,i)=>'测量 '+(i+1)+' 后')]
 return fold('模型权重与每次调整',models.length+' 个候选',
 '<p>下表按考虑共同偏差的高斯过程更新权重，用于决定下一次测量。读数还按上一版方法单独更新一次，用于公平比较选点。两组预测分别评分。模型权重会受先验和噪声假设影响。</p>'+
 table(heads,models.map((m,i)=>[m.id,Object.values(m.tags).join(' · '),pct(m.w),...rounds.map(x=>pct(x.posterior[i]))]))+
 (rounds.length?table(['读数序号','测前加权预测','测前修正预测','实测','预警分','权重变化量'],rounds.map((x,j)=>[j+1,n(x.plain),n(x.predicted),n(x.value),rank(x.risk),n(x.change,4)]))+'<p>权重变化量是更新前后各模型权重差绝对值之和的一半。同一个模型保持首位时，权重及剩余观测的风险分数仍可能改变。</p>':''))
}
function agendaFold(rounds,all){
 if(!rounds.length)return ''
 return fold('回看每轮暂定日程','只执行最早一项',
 table(['轮次','当天读取前的暂定日程','读取后的剩余日程','区分 / 参数 / 预警'],rounds.map((r,i)=>[i+1,list(r.proposed,all),list(r.updated,all)||'完成',fmt(r.components)]))+
 '<p>每轮用贪心法暂排剩余日期。表中是当次实际执行项在暂排时的三项归一化边际增益。单项最高分和日历中第一项可能不同。</p>')
}
function explanation(mode){
 return fold('预警与重排怎么算',tag(mode),`<p>${notes(mode)} 将未修正模型的最小和最大预测记为 L 和 U。实测低于 L − σ 或高于 U + σ 算共同偏差事件。σ 是给定的测量误差尺度。内置试验取 √(5² + (0.1 × 初始加权预测)²) g/m²。高分只表明应优先排查，没有经过独立概率校准。</p>
 <p>参考季实测落在范围内时偏差取零，越界时取到最近边界的带符号距离除以 σ。将该值截到 ±6，按同器官、同指标、同单位与发育进度相似度平滑。设相关长度为 0.18，零偏差先验折算为 2 项，标准化偏差标准差限制在 1 到 4。对每个模型叠加高斯过程偏差和读数误差，取落入两侧越界区的混合尾部得分。非负指标下排除不可能的负侧事件。</p>
 <p>每测一次只用已执行读数更新模型权重与相关时点的偏差均值、方差。按候选预测的高斯分离度、灵敏度的信息行列式增益、风险与未解释方差占比三项归一化等权评分。同一天只测一项，同一指标相邻观测折减。按剩余预算暂排，执行其中最早一项后重排。程序不根据实测值改写生理方程。局部信息和贪心选择均为近似。</p>`)
}
function live(s){
 const {meta,st,initial,k,rounds}=s,{env,mode}=meta,c=env.ctx
 const proposed=G.Adaptive.propose(st),r=proposed[0],pool=initial.slice(0,c.options.length)
 const fresh=c.options.flatMap((x,i)=>x.day>st.last?[G.Adaptive.inspect(st,i)]:[])
 const models=c.models.map((m,j)=>({...m,w:c.weights[j]}))
 return `<div class="al-meta"><b>${e(meta.title||meta.name)}</b><span>${tag(mode)}　·　${c.models.length} 个模型　·　${c.days.length} 个可选日</span></div>
 <div class="al-board"><div class="al-next"><div class="al-line"><b>下一次测量</b><small>第 ${rounds.length+1} / ${k} 次</small></div>
 <div class="al-hero">第 <b>${r.day}</b> 天　${e(item(r))}</div>
 <div>模型原始范围 ${ranges(r)} ${e(r.unit)}　·　预警 ${rank(r.risk)} 分</div>
 <div class="al-act">${s.get&&!s.manual?'<button id="adStep">读取这一次实测 →</button><button id="adAll">回放至结束</button>':''}
 <button id="adEnter" aria-expanded="false">录入观测</button></div>
 <div id="adManual" hidden><label>本次${e(item(r))}（${e(r.unit)}）<input id="adValue" type="number" min="0" step="any" inputmode="decimal"></label><button id="adConfirm">更新并重排</button><small>使用手动读数后，本轮仅做逐次决策，不与历史对照混合评分。</small></div>
 </div>${initialRisk(rounds.length?fresh:pool,!!rounds.length)}</div>
 <div class="al-calendar"><b>暂定日程</b> ${e(list(indexesOf(proposed),initial))}<small>先执行第一项，后续可变</small></div>
 ${trail(rounds,initial)}
 <div class="wv-stack">
 ${fold('为什么先测这一项',r.referenceCount?'三项目标等权':'缺少同指标历史值',
 '<p>本次从尚未经过的日期中安排剩余 '+proposed.length+' 次测量。先测日历上最早的一项。收益越高越优先纳入暂定日程。</p>'+
 table(['日期','器官与指标','算法选入次序','模型区分','参数信息','偏差预警','综合增益'],proposed.map(q=>[q.day,item(q),q.priority,...q.components.map(v=>n(v,3)),n(q.gain,3)]))+
 '<p>'+notes(mode)+' '+(r.support<.1?'相近发育期可用的参考资料稀少，本项预警主要依赖先验。':'')+'</p>')}
 ${agendaFold(rounds,initial)}
 ${fold('剩余观测的风险排序',fresh.length+' 项',table(['播后日','器官与指标','测量前预警','当前预警','当前方向','当前修正预测','单位'],top(fresh).map(x=>[x.day,item(x),rank(initial[x.i].risk),rank(x.risk),riskDesc(x),n(x.predicted),x.unit])))}
 ${modelFold(rounds,models)}${fold('首次测量前的预警记录',pool.length+' 项',riskTable(pool,false))}${explanation(mode)}
 </div>`
}
function indexesOf(arr){return arr.map(x=>x.i)}
const names={live:'三目标逐次',joint:'原联合设计',even:'等间隔均值',batch:'三目标固定',noRisk:'逐次去掉预警项',none:'不新增观测'}
const difference=(x,y)=>Math.abs(x-y)<.005?'相差不足 0.005':(x<y?'低 ':'高 ')+n(Math.abs(x-y))
function bars(t){
 const a=['live','joint','even'],max=Math.max(...a.map(h=>t[h].p),1e-9)
 return `<div class="al-risk"><div class="al-line"><b>后段预测误差</b><small>RMSE · g/m²，越小越好</small></div>${a.map(h=>`<div class="al-meter"><div>${names[h]}</div><i><b style="background:${h==='live'?'#1e7156':'#a7c2b1'};width:${t[h].p/max*100}%"></b></i><strong>${n(t[h].p)}</strong></div>`).join('')}
 <div class="al-foot">同一更新方法下，比原联合设计${difference(t.live.p,t.joint.p)}，比等间隔均值${difference(t.live.p,t.even.p)}。</div></div>`
}
function finished(r){
 const {t,risk:{pool,later,all},models,manual,mode}=r
 const rows=t.live.rounds,chosen=rows.filter(x=>x.miss).length,changes=rows.filter(x=>x.changed).length
 return `<div class="al-meta"><b>${e(r.title||r.name)}</b><span>${tag(mode)}　·　${models.length} 个模型　·　已完成 ${rows.length} 次</span></div>
 <div class="al-board"><div class="al-next"><div class="al-line"><b>${manual?'手动测量':'本次回放'}</b><small>${rows.length} 次 / ${t.k} 次</small></div>
 <div class="al-hero"><b>${changes}</b> 次改变下一项</div>
 <div>已测点有 ${chosen} 项超出原模型范围一个误差尺度以上。</div>
 <div class="al-mini">${e(list(indexesOf(rows),all))}</div></div>${manual?initialRisk(all.slice(0,all.length-t.live.plain.length)):bars(t)}</div>
 <div class="al-calendar">${manual?'手动输入仅用于更新本轮建议，没有启用历史评分。':notes(mode)+' 共 '+t.truth.length+' 个后段读数单独检验。'}</div>
 ${trail(rows,all)}
 <div class="wv-stack">
 ${agendaFold(rows,all)}
 ${manual?'':fold('预警是否找对了位置','测量前锁定，事后核验',
 '<p>每个窗口在第一次测量前打分，再分别选分数最高的四分之一（向上取整）核查。若所有观测同类，排序 AUC 无法计算。一个误差尺度以外才算命中。</p>'+
 table(['窗口','最高四分之一命中','整个窗口事件数','AUC','Brier 误差','参考常数误差'],[['可测期',pool],['保留后段',later]].map(([k,a])=>[k,a.hits+' / '+a.topN,a.events+' / '+a.n,n(a.auc,3),n(a.brier,3),n(a.baseBrier,3)]))+
 '<h3>可测期</h3>'+riskTable(all.slice(0,pool.n),true)+'<h3>保留后段</h3>'+riskTable(all.slice(pool.n),true))}
 ${manual?'':fold('相同预算的策略比较','含两项消融',
 '<p>主检验沿用上一版的独立高斯似然更新候选权重，隔离选点本身的影响。另一列将相同的高斯过程偏差修正用于每一套日程，单独评分。两列都是后段 RMSE，单位为 g/m²。</p>'+
 table(['选点策略','相同权重更新','另加偏差修正','测量日程'],Object.entries(names).map(([k,label])=>[label,n(t[k].p),n(t[k].g),k==='even'?t.even.calendar.join('、')+' 天，'+t.even.count+' 种器官组合':list(t[k].indices,all)||'—']))+
 '<p>三目标固定执行第一轮的整份计划。去掉预警项只将选点公式的第三个权重设为零，保留相同的逐次推断。等间隔对照等距设点并匹配可用日，平均全部器官组合的误差。</p>')}
 ${modelFold(rows,models)}
 ${manual?'':fold('后段逐项检验',t.truth.length+' 项实测',table(['播后日','指标','实测','逐次预测','原联合预测','逐次偏差修正'],t.truth.map((y,j)=>{const x=all[pool.n+j];return [x.day,item(x),n(y),n(t.live.plain[j]),n(t.joint.plain[j]),n(t.live.adjusted[j])]}))+
 '<p>参考试验 '+e(r.trainTitle||r.train)+'。'+e(r.note)+'</p>'+r.source.map((u,i)=>link(u,['试验设计','动态观测','汇总','气象'][Math.min(i,3)])).join('　'))}
 ${explanation(mode)}</div>`
}
function report(r,css){
 return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>植序 · ${e(r.name)}逐次采样</title><style>${css}</style></head><body class="wv-print"><main class="wv al"><div class="wv-overline">植序　/　 SEQUENTIAL DESIGN</div><h1>${e(r.name)} · 逐次采样记录</h1>${finished(r)}</main><script>window.onbeforeprint=()=>document.querySelectorAll('details').forEach(x=>x.open=true)<\/script></body></html>`
}
function logCsv(rounds,all){
 return G.DesignView.csv([['轮次','当轮读取前的日程','播后日','器官','指标','单位','预警分','模型下限','模型上限','测前修正预测','本次读数','读数来源','标准化越界','先前首位','更新首位','更新后的最高权重','是否变更下一项','重排后日程'],...rounds.map((x,i)=>[i+1,list(x.proposed,all),x.day,organ(x.organ),x.indicator,x.unit,rank(x.risk),n(x.low),n(x.high),n(x.predicted),x.value,x.manual?'手动':'历史',n(x.gap,4),x.best,x.top,n(x.topWeight,6),x.changed?'是':'否',list(x.updated,all)])])
}
G.LoopView={item,at,tag,live,finished,report,logCsv,names}
})(globalThis)
// @next-script
(function(G){
'use strict'
const $=id=>document.getElementById(id),S=G.LoopSession,V=G.LoopView,{table,n}=G.WeaveView
const defaultSource={db:G.weaveInput.db,trials:G.weaveInput.trials.concat(G.designExtra)}
const select=(id,pairs,chosen)=>{
 const el=$(id)
 el.replaceChildren(...pairs.map(([label,val])=>new Option(label,val)))
 if(pairs.some(x=>String(x[1])===String(chosen)))el.value=chosen
}
let source=defaultSource,s=null,answer=null,started=false,seq=0
const message=t=>$('adStatus').textContent=t
const ext=()=>source.type==='PlantDesign/1'
const name=()=>$('adSpecies').value
function group(){
 const p=source.db.plants.find(x=>x.label===name())
 return source.trials.filter(x=>[name(),...p.names].some(n=>[x.name,...(x.names||[])].some(w=>w.toLowerCase()===n.toLowerCase())))
}
function trials(id){
 select('adTrial',ext()?[['外部模型',name()]]:group().slice(1).map(t=>[t.title?.split(' · ').slice(1,3).join(' · ')||t.id,t.id]),id)
}
function init(data,plant,id,mode='reference'){
 if(!data||data.type!=='PlantDesign/1'&&(!Array.isArray(data.db?.plants)||!data.db.plants.length||!Array.isArray(data.trials)||!data.db.plants.every(t=>typeof t.label==='string'&&Array.isArray(t.names))))throw Error('请核对研究输入、候选模板或进度 JSON。')
 source=data
 select('adSpecies',ext()?[[source.name,source.name]]:source.db.plants.map(p=>[p.label,p.label]),plant)
 $('adMode').value=mode==='historical'?'historical':'reference'
 for(const key of ['adSpecies','adTrial','adMode'])$(key).disabled=ext()
 trials(id)
}
function save(t,data,mime){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}))
 a.href=url;a.download=('植序-'+s.meta.id+'-'+t).replace(/[\\/:*?"<>|]/g,'-')
 a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function run(k,progress=null){
 started=true
 const job=++seq
 answer=null;s=null;message('正在重算候选、估计参考季偏差并安排首次测量…')
 for(const id of ['adTemplate','adLog','adProgress','adReport'])$(id).disabled=true
 $('adBody').replaceChildren()
 setTimeout(()=>{
  if(seq!==job)return
  try{
   const meta=S.context(source,name(),$('adTrial').value,$('adMode').value,G.planSettings,G.seqSpec)
   const limit=Math.min(meta.env.ctx.days.length,G.planSettings.maxBudget)
   select('adK',Array.from({length:limit},(_,i)=>[i+1+' 次',i+1]),Math.min(k,limit))
   s=progress?S.restore(meta,progress):S.create(meta,Math.min(k,limit))
   message(k>limit?'当前可选日期不足，预算已调整为 '+limit+' 次。':progress?'已逐项核对并恢复上次进度。':'')
   render()
  }catch(err){message(err.message+' 可在“环境与新物种”恢复内置试验。')}
 },30)
}
function apply(f){
 message('')
 try{f();render()}catch(e){message(e.message)}
}
function render(){
 const complete=s.st.seen.length>=s.k
 $('adProgress').disabled=false;$('adTemplate').disabled=false
 $('adLog').disabled=!s.rounds.length;$('adReport').disabled=!complete
 if(complete)answer=S.result(s)
 $('adBody').innerHTML=complete?V.finished(answer):V.live(s)
 if(complete)return
 if($('adStep'))$('adStep').onclick=()=>apply(()=>S.step(s))
 if($('adAll'))$('adAll').onclick=()=>apply(()=>{while(s.rounds.length<s.k)S.step(s)})
 $('adEnter').onclick=()=>{
  const box=$('adManual')
  box.hidden=!box.hidden;$('adEnter').setAttribute('aria-expanded',String(!box.hidden))
  if(!box.hidden)$('adValue').focus()
 }
 const submit=()=>apply(()=>{const v=$('adValue');if(!v.value.trim()||!v.validity.valid)throw Error('请填写非负数，实测为零请直接填 0。');S.step(s,v.valueAsNumber)})
 $('adConfirm').onclick=submit
 $('adValue').onkeydown=ev=>{if(ev.key==='Enter')submit()}
}
const rerun=()=>run(Number($('adK').value)||G.seqSpec.budget)
$('adSpecies').onchange=()=>{trials();run(G.seqSpec.budget)}
$('adTrial').onchange=()=>run(G.seqSpec.budget)
$('adAgain').onclick=rerun
$('adK').onchange=rerun;$('adMode').onchange=rerun
$('adDefault').onclick=()=>{init(defaultSource);run(G.seqSpec.budget)}
$('adProgress').onclick=()=>save('进度.json',JSON.stringify(S.checkpoint(s,source===defaultSource?null:source),null,2),'application/json')
$('adLog').onclick=()=>save('逐测记录.csv',V.logCsv(s.rounds,s.initial),'text/csv')
$('adReport').onclick=()=>save('逐次采样报告.html',V.report(answer,G.seqStyle),'text/html')
$('adTemplate').onclick=()=>save('新物种模板.json',JSON.stringify(S.template(s.meta),null,2),'application/json')
$('adLoad').onclick=()=>$('adFile').click()
$('adFile').onchange=async()=>{
 const f=$('adFile').files[0]
 try{
  if(!f)return
  if(f.size>10e6)throw Error('请使用 10 MB 内的文件。')
  const data=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
  if(data.type==='PlantLoop/1'){
   init(data.source||defaultSource,data.name,data.id,data.mode);run(data.k,data)
  }else{init(data);run(G.seqSpec.budget)}
 }catch(err){message('未能导入。'+err.message)}
 finally{$('adFile').value=''}
}
$('adOverview').onclick=()=>{
 const el=$('adSummary')
 if(!el.hidden){el.hidden=true;return}
 const rows=G.sequenceSummary
 const counts=(a,key)=>[a.filter(x=>x.p.live<x.p[key]-1e-8).length,a.filter(x=>Math.abs(x.p.live-x.p[key])<=1e-8).length,a.filter(x=>x.p.live>x.p[key]+1e-8).length].join(' / ')
 el.className='wv-stack';el.hidden=false
 el.innerHTML='<h3>内置试验 · 固定三次预算</h3><p>每格依次列出新版误差更低、持平、更高的试验数。所有方案按同一高斯权重更新方法评分。</p>'+
 table(['驱动方式','对原联合','对等间隔','对固定三目标','对去掉预警项'],['reference','historical'].map(mode=>[V.tag(mode),...['joint','even','batch','noRisk'].map(key=>counts(rows.filter(t=>t.mode===mode),key))]))+
 '<p class="wv-caption">静态汇总与当前试验、手动输入独立。参考季情景仍知道目标季初值与可测日历。</p>'
}
G.sendToSequence=(input,plant)=>{init(input,plant);location.hash='loop';run(G.seqSpec.budget)}
function start(){if(location.hash==='#loop'&&!started){init(defaultSource);run(G.seqSpec.budget)}}
window.addEventListener('hashchange',start);start()
})(window)
