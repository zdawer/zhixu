(function(G){
'use strict'
// 只扰动当前方程实际用到的连续生理参数。固定热时尺度、温度与分段阈值、
// 环境驱动和单位换算。eta 与光合效率保留各自的列，以便测出乘积混淆。
const names={
 eta:'光合校准系数',epsMax:'最大光能利用效率',meps0:'光子利用效率',
 cmLeaf:'叶维持呼吸系数',cmStemStorage:'茎与储藏器官维持呼吸系数',
 cmRoot:'根维持呼吸系数',Q10:'维持呼吸温度系数',
 root0:'初始根分配份额',cL:'叶转化效率',cS:'茎转化效率',
 cP:'果实转化效率',cR:'根转化效率',cRes:'淀粉转化效率',
 reservePart:'淀粉分配份额',mobilDays:'淀粉动员时长',lossMax:'最大叶损失速率'
}
const h=1e-5, tolerance=1e-8
function build({p,v,f,cap,eta,cfrac,sites,scale=0.10}){
 if(!(Number.isFinite(scale)&&scale>0))throw Error('灵敏度尺度必须为正有限数')
 for(const {day,organ,sigma} of sites){
  if(!Number.isInteger(day)||day<f.a.day||day>f.last||!['leaf','stem','fruit'].includes(organ))
   throw Error('候选观测日期或器官无效')
  if(!(Number.isFinite(sigma)&&sigma>0))throw Error('观测标准差必须为正有限数')
 }
 const active=new Set(p.flatMap(d=>d.inputs))
 const labels=[],keys=[],rows=sites.map(()=>[]),skipped=[]
 const predict=(vars,coefficient)=>{
  G.Weave.checkStructure(p,vars)
  const heat=G.Weave.heat(p,vars,f)
  const {series,anchor}=G.Weave.simulate(p,vars,f,cap,coefficient,cfrac,heat)
  return sites.map(({day,organ})=>{
   const y=series[day-anchor]?.[organ]
   if(!Number.isFinite(y))throw Error('候选点缺少有限预测值')
   return y
  })
 }
 // 基准模型或观测设置异常要直接报错，不能被单参数跳过逻辑掩盖。
 predict(v,eta)
 const candidates={...names}
 for(const key of active)if(/^k\d*$/.test(key)&&Object.hasOwn(v,key))candidates[key]='冠层消光系数'
 for(const [key,label] of Object.entries(candidates)){
  if(!active.has(key))continue
  const value=key==='eta'?eta:v[key]
  if(!(Number.isFinite(value)&&value>0)){
   skipped.push(key+' 缺少正有限的对数扰动基值')
   continue
  }
  // h 控制数值精度，scale 控制诊断中的对数参数尺度。每次仅改变一个参数。
  const at=x=>key==='eta'?predict(v,x):predict({...v,[key]:x},eta)
  try{
   const plus=at(value*Math.exp(h)),minus=at(value*Math.exp(-h))
   const column=plus.map((y,i)=>(y-minus[i])/(2*h)*scale/sites[i].sigma)
   if(!column.every(Number.isFinite))throw Error('标准化灵敏度非有限')
   keys.push(key)
   labels.push(label)
   column.forEach((x,i)=>rows[i].push(x))
  }catch(e){
   skipped.push(key+' 双侧扰动无效 · '+e.message)
  }
 }
 return {keys,labels,rows,skipped}
}

// 单边 Jacobi 直接正交化 J 或 J 的转置，避免构造 JᵀJ 后小奇异值丢失精度。
// 旋转较少的一组向量，谱长为 min(观测数, 参数数)。先缩放以免内积溢出。
function spectrum(rows,columns,scale){
 const vectors=rows.length<columns.length?rows:columns
 if(!scale)return vectors.map(()=>0)
 const work=vectors.map(col=>col.map(x=>x/scale))
 for(let sweep=0;sweep<60;sweep++){
  let changed=false
  for(let i=0;i<work.length;i++)for(let j=i+1;j<work.length;j++){
   const x=work[i],y=work[j]
   let a=0,b=0,c=0
   for(let k=0;k<x.length;k++){
    a+=x[k]*x[k]
    b+=y[k]*y[k]
    c+=x[k]*y[k]
   }
   if(Math.min(a,b)<=Number.EPSILON**2||Math.abs(c)<=1e-14*Math.sqrt(a*b))continue
   const z=(b-a)/(2*c)
   const t=(z<0?-1:1)/(Math.abs(z)+Math.hypot(1,z))
   const cos=1/Math.hypot(1,t),sin=cos*t
   for(let k=0;k<x.length;k++){
    const u=x[k],w=y[k]
    x[k]=cos*u-sin*w
    y[k]=sin*u+cos*w
   }
   changed=true
  }
  if(!changed)return work.map(col=>Math.hypot(...col)*scale).sort((a,b)=>b-a)
 }
 throw Error('灵敏度矩阵奇异值分解未收敛')
}

// 独立误差假设下的局部线性诊断。阈值附近的导数依赖步长，不能推出全局
// 可辨识性或参数置信区间。近共线仅比较两列，多列依赖另看奇异值谱。
function diagnose({keys,rows},indices){
 const selected=indices.map(i=>{
  if(!Number.isInteger(i)||!rows[i]||rows[i].length!==keys.length||!rows[i].every(Number.isFinite))
   throw Error('选中的灵敏度行无效')
  return rows[i]
 })
 const columns=keys.map((_,j)=>selected.map(row=>row[j]))
 const norm=columns.map(col=>Math.hypot(...col))
 const singular=spectrum(selected,columns,Math.max(0,...norm))
 const rank=singular.filter(s=>s>tolerance*Math.max(1,singular[0])).length
 const effective=singular.filter(s=>s>=1).length
 const weak=keys.filter((_,j)=>norm[j]<1)
 const zero=keys.filter((_,j)=>norm[j]<=tolerance)
 const parallel=[]
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){
  if(norm[i]<=tolerance||norm[j]<=tolerance)continue
  let cos=0
  for(const row of selected)cos+=(row[i]/norm[i])*(row[j]/norm[j])
  if(Math.abs(cos)>=0.995)parallel.push({a:keys[i],b:keys[j],cos:Math.max(-1,Math.min(1,cos))})
 }
 parallel.sort((x,y)=>Math.abs(y.cos)-Math.abs(x.cos))
 return {rank,effective,singular,parallel,norm,weak,zero}
}
G.PlanSensitivity={build,diagnose}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {Weave:W,AssemblyLibrary:A}=G
const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0),sum=x=>x.reduce((s,v)=>s+v,0)
function normalize(logw){
 const peak=Math.max(...logw),raw=logw.map(x=>Math.exp(x-peak)),z=sum(raw)
 if(!Number.isFinite(z)||!z)throw Error('权重计算超出有效范围')
 return raw.map(x=>x/z)
}
function pair(db,trials,name,id){
 const profile=A.locate(db.plants,name)
 if(!profile)throw Error('缺少物种证据映射。')
 const found=trials.filter(x=>[profile.label,...profile.names].some(n=>[x.name,...(x.names||[])].some(k=>k.toLowerCase()===n.toLowerCase())))
 const train=found[0],test=id?found.find(t=>t.id===id):found[1]
 if(!train||!test||test.id===train.id)throw Error('需要同一物种两个不同编号的试验，第一份用于校准。')
 return {train,test}
}
// Only the anchor, dates, availability, exogenous inputs and metadata cross this boundary.
function mask(t,cfg){
 const start=t.obs.find(o=>Number.isFinite(o.lai))?.day
 const anchor=t.obs.find(o=>o.day>=start&&Number.isFinite(o.shoot))
 if(!anchor)throw Error('缺少可初始化的记录')
 const obs=t.obs.map(o=>({day:o.day,lai:o.lai,shoot:o===anchor?o.shoot:(Number.isFinite(o.shoot)?0:null),
   ...Object.fromEntries(cfg.organs.map(k=>[k,o===anchor?o[k]:null])),available:cfg.organs.filter(k=>Number.isFinite(o[k]))}))
 return {id:t.id,name:t.name,names:t.names||[],obs,days:t.days,phenology:{maturity:t.phenology.maturity}}
}
function fit(db,train,masked){
 const lib=A.library(db,train.name)
 const run=W.run(db,[train,masked],train.name,true)
 if(!run.models?.length)throw Error('未形成可校准模型。'+(run.issues||[]).join(' '))
 return {lib,run,cfrac:db.settings.dryCarbon}
}
function panel(fit,masked,cfg,proxy=false){
 const {run,lib,cfrac}=fit,v=lib.variables,f=W.prepare(masked,5)
 const available=f.rows.slice(1).filter(o=>o.available.length)
 const cut=Math.floor(available.length*cfg.fraction)
 if(cut<2||cut>=available.length)throw Error('有效的器官干重日期不足，无法同时排程和留出检验。')
 const pool=available.slice(0,cut),later=available.slice(cut)
 const split=r=>r.flatMap(o=>o.available.map(organ=>({day:o.day,organ})))
 const options=split(pool),exam=split(later),sites=options.concat(exam)
 if(proxy){
  // Use the development trial calendar at the same day after sowing.
  const prior=W.prepare(run.first)
  f.days=f.days.map(({day})=>({...prior.days[Math.min(day,prior.last)],day}))
  f.lai=f.days.map(({day})=>prior.lai[Math.min(prior.last,Math.max(prior.a.day,day))])
 }
 const models=[],problems=[]
 let ref
 for(const model of run.models){
  const {id,eta,cap,tags,validation}=model,p=lib.solutions[Number(id.slice(1))-1]
  try{
   const r=W.simulate(p,v,f,cap,eta,cfrac,W.heat(p,v,f))
   const mu=sites.map(x=>r.series[x.day-r.anchor][x.organ])
   if(!mu.every(Number.isFinite))throw Error('观测映射缺失')
   if(!ref)ref={p,v,f,cap,eta,cfrac,stage:sites.map(x=>r.series[x.day-r.anchor].DVS)}
   models.push({id,tags,eta,cap,score:validation.score,mu,unmet:r.unmet})
  }catch(e){problems.push(id+' · '+e.message)}
 }
 if(models.length<2)throw Error('少于两个可比较的候选。请补充不同机制或核对试验输入。'+problems.slice(0,1))
 if(models.length>128)throw Error('当前联合分析一次支持最多 128 个结构，请精简候选来源。')
 const min=Math.max(models[0].score,1e-8)
 const weights=normalize(models.map(m=>.5*(1-(m.score/min)**2)))
 sites.forEach((x,i)=>{
  x.mu=models.map(m=>m.mu[i]);x.center=dot(weights,x.mu)
  x.sigma=Math.hypot(cfg.noiseFloor,cfg.noiseRelative*x.center)
  x.low=Math.min(...x.mu);x.high=Math.max(...x.mu);x.stage=ref.stage[i]
  x.minID=models[x.mu.indexOf(x.low)].id;x.maxID=models[x.mu.indexOf(x.high)].id
 })
 const sens=G.PlanSensitivity.build({...ref,sites,scale:cfg.logScale})
 if(!sens.keys.length||!sens.rows.every(r=>r.length===sens.keys.length&&r.every(Number.isFinite)))throw Error('局部灵敏度不可用')
 return {cfg,anchor:f.a.day,generated:run.generated,transfer:run.transfer,train:run.first.id,id:masked.id,problems,issues:run.issues,
    models,weights,options,exam,days:pool.map(o=>o.day),holdout:later.map(o=>o.day),sens,proxy}
}
function conflicts(ctx){
 const {models:m,weights:w,options:xs,cfg}=ctx,pairs=[]
 for(let a=0;a<m.length;a++)for(let b=0;b<a;b++){
  let peak=0,index=0
  const loss=xs.map((x,i)=>{
   const z=Math.abs(x.mu[a]-x.mu[b])/x.sigma
   if(z>peak){peak=z;index=i}
   return z*z/8
  })
  const x=xs[index],diff=[...new Set([...Object.keys(m[a].tags),...Object.keys(m[b].tags)])].filter(k=>m[a].tags[k]!==m[b].tags[k])
  pairs.push({a,b,left:m[a].id,right:m[b].id,weight:w[a]*w[b],loss,peak,index,day:x.day,organ:x.organ,leftValue:x.mu[a],rightValue:x.mu[b],diff,alert:peak>=cfg.threshold})
 }
 const mass=sum(pairs.map(p=>p.weight))
 if(!(mass>0))throw Error('模型有效权重过度集中，无法计算判别增益。')
 pairs.forEach(p=>p.weight/=mass)
 return pairs.sort((x,y)=>y.peak-x.peak)
}
const identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>Number(i===j)))
const transform=(mat,row)=>mat.map(a=>dot(a,row))
function shrink(inv,z,den){
 for(let i=0;i<z.length;i++)for(let j=0;j<z.length;j++)inv[i][j]-=z[i]*z[j]/den
}
function choose(ctx,pairs,budget,alpha=ctx.cfg.alpha){
 const {options:xs,sens:s}=ctx,inv=identity(s.keys.length)
 const residual=pairs.map(p=>p.weight),chosen=[],used=new Set()
 let d0,p0
 for(let step=0;step<budget;step++){
  const choices=[]
  xs.forEach((x,i)=>{
   if(used.has(x.day))return
   const j=s.rows[i],z=transform(inv,j),den=1+dot(j,z)
   let d=0
   for(let k=0;k<pairs.length;k++)d+=residual[k]*(-Math.expm1(-pairs[k].loss[i]))
   const param=Math.log(den)
   choices.push({i,d,param,den,z})
  })
  if(!choices.length)break
  if(!step){
   d0=Math.max(1e-12,...choices.map(x=>x.d))
   p0=Math.max(1e-12,...choices.map(x=>x.param))
  }
  for(const c of choices)c.gain=alpha*c.d/d0+(1-alpha)*c.param/p0
  const best=choices.sort((a,b)=>b.gain-a.gain||a.i-b.i)[0]
  const {i,z,d,param,gain,den}=best
  used.add(xs[i].day)
  shrink(inv,z,den)
  pairs.forEach((pair,k)=>residual[k]*=Math.exp(-pair.loss[i]))
  const influence=s.rows[i].map((val,h)=>({key:s.keys[h],label:s.labels[h],value:val})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))
  chosen.push({index:i,priority:step+1,d,param,gain,influence:influence.slice(0,3)})
 }
 return chosen
}
function design(ctx,budget){
 if(!Number.isInteger(budget)||budget<1||budget>ctx.days.length||budget>ctx.cfg.maxBudget)throw Error('预算超出可用的采样日期数。')
 const pairs=conflicts(ctx)
 const joint=choose(ctx,pairs,budget),indices=joint.map(t=>t.index),onlyD=choose(ctx,pairs,budget,1).map(x=>x.index),onlyP=choose(ctx,pairs,budget,0).map(x=>x.index)
 const pool=ctx.options.map((x,i)=>i),diagnose=is=>G.PlanSensitivity.diagnose(ctx.sens,is)
 const ndx=ctx.options.map((x,i)=>({...x,i})),picks=joint.map(j=>({...ndx[j.index],...j})).sort((a,b)=>a.day-b.day)
 const both=pairs.map(({loss,...p})=>({...p,selected:indices.some(i=>Math.sqrt(8*loss[i])>=ctx.cfg.threshold)}))
 return {budget,anchor:ctx.anchor,train:ctx.train,id:ctx.id,proxy:ctx.proxy,days:ctx.days,holdout:ctx.holdout,generated:ctx.generated,transfer:ctx.transfer,problems:ctx.problems,issues:ctx.issues,
   picks,indices,onlyD,onlyP,pairs:both,alerts:both.filter(x=>x.alert).length,covered:both.filter(x=>x.selected).length,
   separation:sum(joint.map(x=>x.d)),information:sum(joint.map(x=>x.param)),keys:ctx.sens.keys,labels:ctx.sens.labels,skipped:ctx.sens.skipped,
   all:diagnose(pool),selected:diagnose(indices),options:ctx.options,jacobian:ctx.sens.rows.slice(0,ctx.options.length),
   models:ctx.models.map(({mu,...x},i)=>({...x,prior:ctx.weights[i]})),cfg:ctx.cfg}
}
G.Experiment={pair,fit,panel,mask,design,conflicts,choose,dot,sum,identity,normalize,transform,shrink}
})(globalThis)
// @next-script
(function(G){
'use strict'
// Rank drop with the same absolute singular value cutoff for every submatrix.
function isolation(plan){
 const {keys,jacobian,indices}=plan
 const once=(full,ids)=>{
  const tol=1e-8*Math.max(1,full.singular[0]||0)
  return keys.map((k,i)=>{
   const obj={keys:keys.filter((_,j)=>i!==j),rows:jacobian.map(r=>r.filter((_,j)=>i!==j))}
   const vals=G.PlanSensitivity.diagnose(obj,ids).singular
   const rankWithout=vals.filter(s=>s>tol).length
   return {key:k,rankWithout,isolated:rankWithout<full.rank}
  })
 }
 return {pool:once(plan.all,jacobian.map((_,i)=>i)),picks:once(plan.selected,indices)}
}
G.PlanIsolation=isolation
})(globalThis)
// @next-script
(function(G){
'use strict'
const {normalize,dot,sum,identity,transform,shrink}=G.Experiment
function combinations(n,k){
 let c=1
 for(let j=1;j<=k;j++)c=c*(n-j+1)/j
 return Math.round(c)
}
function fixedCalendar(days,k){
 const a=days[0],b=days.at(-1),ids=[]
 for(let j=0;j<k;j++){
  const x=k===1?(a+b)/2:a+(b-a)*j/(k-1)
  let i=(ids.at(-1)??-1)+1
  while(i<days.length-k+j&&Math.abs(days[i+1]-x)<Math.abs(days[i]-x))i++
  ids.push(i)
 }
 return ids
}
function baselines(ctx,k,even,score,joint){
 const {days,options,cfg}=ctx
 const groups=days.map(day=>options.flatMap((x,i)=>x.day===day?[i]:[]))
 const counts=[1,...Array(k).fill(0)]
 for(const g of groups)for(let j=k;j>=1;j--)counts[j]+=g.length*counts[j-1]
 const exact=even||counts[k]<=cfg.exhaustLimit
 const values=[]
 const take=(arr,w)=>{
  const {rmse,linear}=score(arr,false)
  values.push({rmse,linear,w})
 }
 function organs(ids,is,w){
  if(is.length===k){take(is,w);return}
  const bucket=groups[ids[is.length]]
  for(const i of bucket)organs(ids,[...is,i],w/bucket.length)
 }
 function sets(ids,start){
  if(ids.length===k){organs(ids,[],1/combinations(days.length,k));return}
  for(let i=start;i<=days.length-k+ids.length;i++)sets([...ids,i],i+1)
 }
 const fixed=fixedCalendar(days,k)
 if(even)organs(fixed,[],1)
 else if(exact)sets([],0)
 else{
  let seed=cfg.seed
  const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<cfg.randomDraws;i++){
   const rest=groups.slice(),arr=[]
   while(arr.length<k){
    const [g]=rest.splice(Math.floor(rng()*rest.length),1)
    arr.push(g[Math.floor(rng()*g.length)])
   }
   take(arr,1/cfg.randomDraws)
  }
 }
 values.sort((a,b)=>a.rmse-b.rmse)
 const avg=k=>sum(values.map(t=>t.w*t[k]))
 const q=f=>{let v=0;for(const t of values){v+=t.w;if(v>=f-1e-12)return t.rmse}return values.at(-1).rmse}
 const w=sum(values.map(v=>v.w))
 if(Math.abs(w-1)>1e-7)throw Error('对照方案概率未归一化')
 return {exact,count:values.length,calendar:even?fixed.map(i=>days[i]):null,rmse:avg('rmse'),linear:avg('linear'),median:q(.5),q10:q(.1),q90:q(.9),
    better:sum(values.filter(t=>t.rmse>joint.rmse+1e-8).map(t=>t.w)),tie:sum(values.filter(t=>Math.abs(t.rmse-joint.rmse)<=1e-8).map(t=>t.w))}
}
// This is the only stage which is allowed to read target outcomes past initialization.
// All policies use identical error assumptions and the same held-out measurement set.
function assess(ctx,plan,test){
 if(test.id!==plan.id||test.id!==ctx.id||plan.options.length!==ctx.options.length)throw Error('排程与试验不匹配')
 const obs=new Map(test.obs.map(o=>[o.day,o])),{weights,models,options,exam,sens}=ctx
 const get=x=>{
  const y=obs.get(x.day)?.[x.organ]
  if(!Number.isFinite(y)||y<0)throw Error('需核对 '+x.day+' 日 '+x.organ+' 的观测。')
  return y
 }
 const held=exam.map(get),baseLog=weights.map(Math.log),n=options.length
 const prepared=new Map()
 function read(i){
  if(!prepared.has(i)){
   const x=options[i],y=get(x)
   prepared.set(i,{y,residual:(y-x.mu[0])/x.sigma,terms:x.mu.map(m=>-.5*((y-m)/x.sigma)**2)})
  }
  return prepared.get(i)
 }
 const mse=a=>Math.sqrt(sum(a.map((x,i)=>(x-held[i])**2))/held.length)
 const grams=options.map((_,i)=>sens.rows.map(r=>dot(sens.rows[i],r)))
 function score(ids,detail=true){
  const log=baseLog.slice(),arr=ids.map(read)
  for(const a of arr)for(let j=0;j<log.length;j++)log[j]+=a.terms[j]
  const posterior=normalize(log),pred=exam.map(x=>dot(x.mu,posterior))
  // Solve (I + J_S J_Sᵀ) u = e, then J_test J_Sᵀ u (the linearized parameter-only check).
  const aug=ids.map((i,j)=>ids.map((h,k)=>grams[i][h]+Number(j===k)).concat(arr[j].residual))
  const size=ids.length
  for(let i=0;i<size;i++){
   const row=aug[i],v=row[i]
   for(let j=i;j<=size;j++)row[j]/=v
   for(let h=0;h<size;h++)if(i!==h){
    const z=aug[h][i]
    for(let j=i;j<=size;j++)aug[h][j]-=z*row[j]
   }
  }
  const local=exam.map((x,j)=>x.mu[0]+x.sigma*ids.reduce((s,i,l)=>s+grams[i][n+j]*aug[l][size],0))
  const result={rmse:mse(pred),linear:mse(local)}
  if(!Number.isFinite(result.rmse+result.linear))throw Error('更新后误差非有限')
  if(!detail)return result
  const best=posterior.indexOf(Math.max(...posterior)),top=models[best].id
  const errors=Object.fromEntries(ctx.cfg.organs.map(k=>{
   const sq=exam.flatMap((x,i)=>x.organ===k?[(pred[i]-held[i])**2]:[])
   return [k,sq.length?Math.sqrt(sum(sq)/sq.length):null]
  }))
  return {...result,posterior,top,errors,topError:mse(exam.map(x=>x.mu[best])),pred,local,negative:local.filter(x=>x<0).length,
    plan:ids.map(i=>[options[i].day,options[i].organ])}
 }
 const joint=score(plan.indices),none=score([]),discrimination=score(plan.onlyD),information=score(plan.onlyP)
 const random=baselines(ctx,plan.budget,false,score,joint),even=baselines(ctx,plan.budget,true,score,joint)
 const readings=plan.picks.map(x=>({day:x.day,organ:x.organ,value:read(x.index).y,within:read(x.index).y>=options[x.index].low&&read(x.index).y<=options[x.index].high,low:options[x.index].low,high:options[x.index].high}))
 const results=exam.map((x,j)=>({day:x.day,organ:x.organ,y:held[j],prior:none.pred[j],post:joint.pred[j],low:x.low,high:x.high,linear:joint.local[j]}))
 const outside=results.filter(x=>x.y<x.low||x.y>x.high).length
 return {joint,none,discrimination,information,random,even,readings,results,outside,points:exam.length,title:test.title,source:test.source||[]}
}
G.Experiment.assess=assess
})(globalThis)
// @next-script
(function(G){
'use strict'
// A portable design contract. No hidden outcomes and no executable strings in a proposal.
const ok=(condition,detail)=>{if(!condition)throw Error('候选文件 · '+detail)}
const label=s=>typeof s==='string'&&s.trim().length>0&&s.length<=100
const numbers=(arr,n)=>Array.isArray(arr)&&arr.length===n&&arr.every(Number.isFinite)
function portable(input,cfg){
 const {name,models,parameters,sites,step}=input
 ok(input.type==='PlantDesign/1'&&label(name),'需要物种名和版本 PlantDesign/1')
 ok(Array.isArray(models)&&models.length>=2&&models.length<=64&&models.every(m=>label(m.id)&&Number.isFinite(m.weight)&&m.weight>0)&&new Set(models.map(m=>m.id)).size===models.length,'需要 2 至 64 个编号不同、权重为正的模型')
 ok(Array.isArray(parameters)&&parameters.length>0&&parameters.length<=50&&parameters.every(t=>label(t.key)&&label(t.label))&&new Set(parameters.map(t=>t.key)).size===parameters.length,'请给出 1 至 50 个不重复的参数及其说明')
 ok(Number.isFinite(step)&&step>0&&step<=.2,'step 为正对数差分步长，至多 0.2')
 ok(Array.isArray(sites)&&sites.length>0&&sites.length<=500,'需提供 1 至 500 项观测选项')
 const keys=parameters.map(t=>t.key),labels=parameters.map(t=>t.label)
 const weights=G.Experiment.normalize(models.map(m=>Math.log(m.weight)))
 const rows=[],seen=new Set(),options=[...sites].sort((a,b)=>a.day-b.day).map(s=>{
  const {day,organ,indicator,unit,sigma,mu,plus,minus}=s
  ok(Number.isInteger(day)&&day>=0&&[organ,indicator,unit].every(label)&&Number.isFinite(sigma)&&sigma>0,'请核对日期、器官、指标、单位或噪声')
  const key=JSON.stringify([day,organ,indicator])
  ok(!seen.has(key),'同日、同器官、同指标重复');seen.add(key)
  ok(numbers(mu,models.length)&&numbers(plus,keys.length)&&numbers(minus,keys.length),'各模型预测或第一模型双侧扰动响应长度不符')
  const row=plus.map((v,i)=>cfg.logScale*(v-minus[i])/(2*step*sigma))
  ok([...row,...mu.map(v=>v/sigma)].every(x=>Number.isFinite(x)&&Math.abs(x)<1e9),'灵敏度或信噪比超限')
  rows.push(row)
  const low=Math.min(...mu),high=Math.max(...mu)
  return {day,organ,indicator,unit,sigma,mu,center:G.Experiment.dot(mu,weights),low,high,minID:models[mu.indexOf(low)].id,maxID:models[mu.indexOf(high)].id}
 })
 return {cfg,anchor:null,generated:models.length,transfer:false,train:'导入预测',id:name,problems:[],issues:[],
   models:models.map(m=>({id:m.id,tags:{source:String(m.description||m.id)}})),weights,options,exam:[],days:[...new Set(options.map(x=>x.day))],holdout:[],sens:{keys,labels,rows,skipped:[]},proxy:false}
}
function exportPlan(name,p){
 const step=1e-5
 return {type:'PlantDesign/1',name,step,notes:'本模板用本次局部导数线性重建双侧扰动值，换作物时请用相应模型重新模拟。第一个模型用于局部分析。',
 models:p.models.map(m=>({id:m.id,weight:m.prior,description:Object.values(m.tags).join(' / ')})),
 parameters:p.keys.map((key,i)=>({key,label:p.labels[i]})),
 sites:p.options.map((x,i)=>{
  const diff=sign=>p.jacobian[i].map(v=>x.mu[0]+sign*step*v*x.sigma/p.cfg.logScale)
  return {day:x.day,organ:x.organ,indicator:x.indicator||'干重',unit:x.unit||'g/m²',mu:x.mu,sigma:x.sigma,plus:diff(1),minus:diff(-1)}
 })}
}
G.DesignExchange={portable,exportPlan}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {esc:e,n,table,fold,link}=G.WeaveView
const names={leaf:'叶',stem:'茎',fruit:'荚'},which=x=>Object.hasOwn(names,x)?names[x]:x
const unit=x=>x.unit||'g/m²',item=x=>which(x.organ)+(x.indicator||'干重')
const fmt=v=>n(v,2),pct=v=>n(100*v,1)+'%',interval=x=>fmt(x.low)+' – '+fmt(x.high)
const tag=t=>({light:'截光',thermal:'物候',partition:'分配起点',stemSource:'茎与储藏',assimilation:'光合',source:'来源'})[t]||t
const when=(p,ids)=>ids.map(i=>p.options[i]).sort((a,b)=>a.day-b.day).map(x=>x.day+' 天'+item(x)).join('、')
function bars(s){
 const vals=[['联合选点',s.joint.rmse],['随机均值',s.random.rmse],['等间隔均值',s.even.rmse],['不加测',s.none.rmse]],max=Math.max(...vals.map(x=>x[1]),1)
 return vals.map(([k,v],i)=>`<div class="pl-bar"><span>${k}</span><i><b style="width:${100*v/max}%"></b></i><strong>${fmt(v)}</strong></div>`).join('')
}
function present(r){
 const {name,plan:p,score:s}=r
 const {models:m,picks,keys,labels,all,selected,cfg}=p
 const label=k=>labels[keys.indexOf(k)]||k
 const base=m[0],a=p.pairs[0],b=p.options[a.index]
 const join=p.pairs.find(v=>v.left===m[0].id&&v.right===m[1].id||v.right===m[0].id&&v.left===m[1].id)
 const date=p.days,feat=p.picks.map(x=>`<div class="pl-pick"><div><b>${x.day}</b> 天</div><strong>${e(item(x))}</strong><span>${n(x.low,1)}–${n(x.high,1)} ${e(unit(x))}</span></div>`).join('')
 const recommend=s?`<div class="pl-metric"><div class="pl-axis"><strong>后段预测误差</strong><span>RMSE · g/m²　越低越好</span></div>${bars(s)}<div class="pl-comment">同等预算下，联合选点比随机均值${difference(s.joint.rmse,s.random.rmse)}，比等间隔均值${difference(s.joint.rmse,s.even.rmse)}。</div></div>`:`<div class="pl-metric"><h2>待采集实测数据</h2><p>本次导入的是供选点的预测和参数扰动结果。系统按每个指标各自的单位及测量误差计算。没有将任何预测当成实测。</p><p>对 ${m.length} 个候选进行比较，选出的观测覆盖 ${p.covered} 对明显分歧。新增读数可提供 ${selected.effective} 个高于或等于噪声尺度的局部方向。</p></div>`
 const summary=`<div class="pl-meta"><b>${e(name)}　${e(s?.title?.split(' · ').slice(1,3).join(' · ')||'自定义指标')}</b><span>${m.length} 个模型　/　${date.length} 个可选日期　/　${p.options.length} 个可测项</span></div>
 <div class="pl-board"><div class="pl-order"><div class="pl-axis"><strong>建议采样日程</strong><span>播种后天数 · 模型预测范围</span></div>${feat}<div class="pl-small">${s?'首日初始化和天气、叶面积资料另计。荚干重包含籽粒。':'每个日期只选一项。指标及单位由输入文件提供。'}</div></div>${recommend}</div>`
 const matched=p.pairs.filter(x=>x.alert)
 const caption=`<div class="pl-find"><b>${matched.length?'分歧最大':'分歧未达阈值'}</b><span>第 ${b.day} 天${e(item(b))}，${e(a.left)} 与 ${e(a.right)} 分别给出 ${fmt(a.leftValue)} 和 ${fmt(a.rightValue)} ${e(unit(b))}，相差 ${n(a.peak)} 倍设定噪声。${s?'后段 '+s.points+' 个实测值中有 '+s.outside+' 个落在所有模型预测范围外。':''}</span></div>`
 const details=picks.map(x=>[x.day,item(x),x.priority,n(x.stage,3),x.minID+' ~ '+x.maxID,interval(x)+' '+unit(x),fmt(x.sigma),n(x.d,4),n(x.param,4),x.influence.filter(t=>Math.abs(t.value)>1e-8).map(t=>t.label).join('、')||'无局部响应'])
 const what=fold('为什么选这几次',p.alerts?'覆盖 '+p.covered+' / '+p.alerts+' 对分歧':'没有模型对达到分歧阈值',
  `<p>按采集日期执行。优先级是算法选入的顺序。先为每个模型对寻找容易区分的观测，再看能否补充不同的参数信息。两项同步评分，分歧最大的单个点可能被其他组合替代。</p>`+
  table(['播后日','指标','优先级','发育指数','最低 ~ 最高模型','预测范围','设定 σ','区分增益','参数增益','较敏感的参数'],details)+
  `<p>模型区分累计得分 ${n(p.separation,4)}，参数信息 log det 为 ${n(p.information,4)}。${p.picks.some(x=>x.gain<=1e-10)?'部分读数预计无新增信息，实际可节省该预算。':''}同样的预算下，单独按模型区分会选${e(when(p,p.onlyD))}，单独按参数信息会选${e(when(p,p.onlyP))}。</p>`+
  table(['候选日','器官指标','加权预测','预测范围','单位','最大差 / σ','是否选入'],p.options.map((x,i)=>[x.day,item(x),fmt(x.center),interval(x),unit(x),fmt((x.high-x.low)/x.sigma),p.indices.includes(i)?'选入':''])))
 const pairRows=p.pairs.map(q=>[q.left+' / '+q.right,q.diff.map(tag).join('、')||'拟合参数',q.day,item(p.options[q.index]),fmt(q.leftValue),fmt(q.rightValue),fmt(q.peak),q.selected?'本次覆盖':q.alert?'尚未覆盖':'低于阈值'])
 const conflicts=fold('哪些模型存在分歧',p.alerts+' / '+p.pairs.length+' 对',
 `<p>在可选期内，只要有一项预测相差至少 ${cfg.threshold} 倍假定测量标准差，就标为有分歧。表中列出每一对的最大分歧。低于阈值仍可能存在微小差异。${s?'第一试验排名最靠前的两项最大相差 ':'首两个模型最大相差 '}${n(join.peak)} 倍噪声。</p>`+
 table(['模型','采用的机制','校准 η','前一试验分数','初始权重','更新后权重'],m.map((v,i)=>[v.id,Object.values(v.tags).join(' · '),fmt(v.eta),fmt(v.score),pct(v.prior),s?pct(s.joint.posterior[i]):'—']))+
 table(['模型对','不同的机制','分歧峰值日','指标','左侧预测','右侧预测','差 / σ','判定'],pairRows)+
 `<p>分歧只描述给定方程、参数和输入下的预测差。两模型都可能偏离真实值。机制列显示变动项，同时变化的参数和机制无法据此单独归因。${e(p.problems.concat(p.issues).join(' · '))}</p>`)
 const overlaps=all.parallel.map(q=>[q.a+' · '+label(q.a),q.b+' · '+label(q.b),n(q.cos,6)])
 const highlights=all.parallel.find(q=>Math.abs(q.cos)>1-1e-8)
 const special=highlights?`<p><b>${e(label(highlights.a))} 与 ${e(label(highlights.b))}</b> 在整个候选池中的灵敏度几乎成比例。建议独立测定其中一项，或在拟合中固定其中一项。${s&&highlights.a==='eta'&&['meps0','epsMax'].includes(highlights.b)?'这套光合方程中两项相乘。可用独立的光合与吸收辐射资料约束光能利用效率，再估计校准系数。继续增加同类干重读数也不能把乘积分解。':''}</p>`:''
 const iso=G.PlanIsolation(p),ident=t=>t.isolated?'可局部分开':'与其他参数混淆'
 const parameters=fold('哪些参数难以分开',keys.length+' 个参数 · '+selected.effective+' 个有效方向',
 `<p>取 ${e(base.id)} 作局部分析。把可选期每项都测一遍，灵敏度矩阵数值秩为 ${all.rank}，其中 ${all.effective} 个方向达到噪声尺度。只按本日程测 ${p.budget} 次，秩为 ${selected.rank}，有效方向为 ${selected.effective}。方向可能是几个参数的组合。</p>${special}`+
 table(['符号','参数','候选池列范数','候选池单参判定','本方案列范数','本方案单参判定','本方案局部响应'],keys.map((k,i)=>[k,labels[i],n(all.norm[i],4),ident(iso.pool[i]),n(selected.norm[i],4),ident(iso.picks[i]),selected.zero.includes(k)?'近零':selected.weak.includes(k)?'弱响应':'有响应，仍须查共线']))+
 (overlaps.length?'<p>整个候选池中近共线的参数对</p>'+table(['参数一','参数二','灵敏度列余弦'],overlaps):'')+
 `<p>单参判定对每一列单独删除再计算秩。如果秩不变，该列的响应可以由其他列共同解释，无法仅凭这些读数单独估计。删列降秩也可能只有微弱响应。所选奇异值为 ${selected.singular.map(x=>n(x,4)).join('，')}。按 0.1 的对数参数尺度和各点 σ 标准化，奇异值 ≥ 1 计为有效方向。秩阈值为 10⁻⁸ × max(1, 最大奇异值)，响应列范数 ≤ 10⁻⁸ 视为近零，低于 1 视为弱，余弦绝对值 ≥ 0.995 标记近共线。它们是局部筛查标准，不能证明全局可辨识。${e(p.skipped.join('，'))}</p>`)
 return summary+caption+'<div class="wv-stack">'+what+conflicts+parameters+(s?observed(r):'')+method(r)+'</div>'
}
function difference(x,y){return Math.abs(x-y)<.005?'相差不足 0.005':(x<y?'低 ':'高 ')+fmt(Math.abs(x-y))}
function observed({plan:p,score:s}){
 const a=s.joint,b=s.none,r=s.random
 const missed=s.readings.filter(x=>!x.within),bias=missed.length?'<p>有 '+missed.length+' 项读数落在所有模型预测范围之外。优先检查 '+missed.map(x=>'第 '+x.day+' 天'+e(item(x))).join('、')+' 的观测口径及共用方程。任何非负加权平均都无法在这些点精确复现实测。</p>':''
 return fold('实测后，预测有没有改善',s.points+' 项后段实测 · '+s.outside+' 项超出模型范围',
 `<p>模型按所选读数修正权重，更新前后权重最大的候选分别为 ${e(b.top)} 和 ${e(a.top)}。表中主结果用全部模型的加权预测。权重依赖误差假设和候选集合，不能解释为模型为真的概率。</p>`+
 table(['采样日','指标','实测','模型预测范围','核对'],s.readings.map(x=>[x.day,item(x),fmt(x.value),interval(x),x.within?'在范围内':x.value<x.low?'所有模型偏高':'所有模型偏低']))+bias+
 `<p>后段数据在选点和更新权重时不可见。下表两列分别检验结构加权、首选结构的参数局部线性更新。两种计算独立进行。参数更新不再运行非线性模型，步长较大时可能失效，不能用来认定已恢复参数真值。</p>`+
 table(['采样策略','加权预测 RMSE','局部更新 RMSE'],[['联合选点',a],['不加测',b],['随机均值',r],['等间隔均值',s.even],['只看模型分歧',s.discrimination],['只看参数信息',s.information]].map(([k,x])=>[k,fmt(x.rmse),fmt(x.linear)]))+
 `<p>随机对照${r.exact?'精确枚举':'用固定种子抽取'} ${r.count.toLocaleString('zh-CN')} 套日程。日期组合等概率，同一日期可用器官等概率。按该分布随机挑一套方案，联合选点的误差严格更低的概率为 ${pct(r.better)}。随机误差第 10 至第 90 百分位为 ${fmt(r.q10)} 至 ${fmt(r.q90)}。等间隔按可选首末日期均分，映射到第 ${s.even.calendar.join('、')} 天，平均全部 ${s.even.count} 种器官组合。预算为 1 时用中点。</p>`+
 table(['器官','不加测 RMSE','联合选点 RMSE'],p.cfg.organs.map(k=>[which(k),fmt(b.errors[k]),fmt(a.errors[k])]))+
 table(['保留日','器官','实测','原加权预测','更新后预测','模型原始范围'],s.results.map(x=>[x.day,which(x.organ),fmt(x.y),fmt(x.prior),fmt(x.post),interval(x)]))+
 `<p>图表中的模型范围为候选最小值至最大值。模型可能共同遗漏同一机制。单独取最高权重模型的后段 RMSE 为 ${fmt(a.topError)} g/m²。</p>`)
}
function method({plan:p,score:s,trainTitle}){
 const c=p.cfg
 return fold('计算方法与数据来源',s?'历史条件回放':'外部模型 · 仅排程',
 (s?`<p>校准试验为 ${e(p.train)}（${e(trainTitle)}），后段回放使用 ${e(p.id)}（${e(s.title)}）。前一试验拟合统一光合系数，按验证误差相对最小值的比值 u，以 exp[(1−u²)/2] 赋初始权重。通过原组装器的 ${p.generated} 个组合中有 ${p.models.length} 个进入本次比较。</p>
 <p>采样预算不含第 ${p.anchor} 天的初值。首日之后先隐藏所有干重数值，保留各日期能测哪个器官。前 2/3 有效日期向下取整用于排程，后段第 ${p.holdout.join('、')} 天统一检验。${p.proxy?'选点取校准季同期的气象及叶面积，超出范围按端点代替。回放仍使用实际目标季驱动。':'条件重建使用目标季天气、实测叶面积指数插值和已知成熟边界。'}它们限制了对未来实际试验的推断。根缺独立实测。地上总量和器官之和不重复计分。${p.transfer?'部分分配和生理参数来自跨物种借用，需优先核查适用性。':''}</p>
 <p>每项独立高斯误差的 σ = √(${c.noiseFloor}² + (${c.noiseRelative} × 加权预测)²) g/m²。设定的噪声需要重复测量来检验。每个模型的权重乘以所选观测的似然后归一化。后段合并所有可用叶、茎和荚读数，逐项计算均方根误差。参数另用 Δ = Jᵀ(I + JJᵀ)⁻¹r 更新局部线性预测，r 是按 σ 标准化的残差。</p>`:
 '<p>仅使用导入模型的权重、预测、逐项误差标准差和第一模型各参数的对数双侧扰动值。不同指标先按各自 σ 标准化。</p>')+
 `<p>对已选集合 S，模型区分收益为各模型对 1 − exp[−Σ<sub>S</sub>(μᵢ − μⱼ)² / (8σ²)] 的加权均值，权重取两模型初始权重乘积。参数收益为 log det(I + JᵀJ)。J 是第一模型对数参数的中心差分导数乘以 0.1 / σ。两项边际增益分别除以本项首次最大值，以 ${pct(c.alpha)} 和 ${pct(1-c.alpha)} 合并。逐步选择得分最高的未使用日期，每天至多一个指标。贪心求解不保证全局最优。</p>`+
 (s?'<p>目标试验的 DSSAT 原始文件　'+s.source.map((u,i)=>link(u,['设计','动态观测','汇总','气象'][Math.min(i,3)])).join('　')+'</p>':'')+
 '<p>方法参照　'+link('https://doi.org/10.1016/j.jspi.2007.05.024','联合设计')+'　'+link('https://doi.org/10.1371/journal.pcbi.1003650','预测分布区分')+'　'+link('https://doi.org/10.1098/rsif.2018.0318','局部辨识性')+'　'+link('https://doi.org/10.1016/j.compag.2021.106457','作物采样设计')+'</p>')
}
function report(r,style){
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>植序 · ${e(r.name)}采样报告</title><style>${style}</style><body class="wv-print"><main class="wv"><div class="wv-overline">植序　 /　 EXPERIMENTAL DESIGN</div><h1>${e(r.name)} · 采样与模型区分</h1>${present(r)}</main><script>window.onbeforeprint=()=>document.querySelectorAll("details").forEach(el=>el.open=true)<\/script></body></html>`
}
function csv(rows){
 const cell=x=>'"'+(typeof x==='string'&&/^[\s]*[=+@-]/.test(x)?"'":'')+String(x??'').replace(/"/g,'""')+'"'
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')
}
const schedule=({name,plan:p})=>csv([['作物','试验','播后天数','器官','指标','单位','选入次序','最低预测','最高预测','最低模型','最高模型','假定标准差','区分增益','参数增益','主要响应参数','实测记录'],...p.picks.map(x=>[name,p.id,x.day,which(x.organ),x.indicator||'干重',unit(x),x.priority,fmt(x.low),fmt(x.high),x.minID,x.maxID,fmt(x.sigma),n(x.d,6),n(x.param,6),x.influence.map(t=>t.label).join('、'),''])])
G.DesignView={present,report,schedule,csv,item,which}
})(globalThis)
// @next-script
(function(G){
'use strict'
const $=id=>document.getElementById(id),{esc,table}=G.WeaveView
const {assess,mask,pair,panel,fit,design}=G.Experiment
const {present,report,schedule}=G.DesignView
const {portable,exportPlan}=G.DesignExchange
const defaults=G.planSettings
let source,external,active,result,seq=0,started=false
const opt=(name,value)=>new Option(String(name),String(value))
const set=(id,opts)=>$(id).replaceChildren(...opts)
const plants=()=>$('plPlant').value
const status=msg=>$('plStatus').textContent=msg
const busy=on=>{for(const id of ['plSheet','plReport','plRecord','plTemplate','plRun'])$(id).disabled=on}
const save=(name,data,mime)=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}))
 a.href=url;a.download=('植序-'+result.name+'-'+result.plan.id+'-'+name).replace(/[\\/:*?"<>|]/g,'_');a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function choices(){
 const profile=source.db.plants.find(t=>t.label===plants())
 return source.trials.filter(x=>[profile.label,...profile.names].some(n=>[x.name,...(x.names||[])].some(k=>k.toLowerCase()===n.toLowerCase())))
}
function selectTrial(){
 if(external)set('plTrial',[opt('自定义候选','')])
 else set('plTrial',choices().slice(1).map(x=>opt(x.title?.split(' · ').slice(1,3).join(' · ')||x.id,x.id)))
 active=null
}
function load(data){
 external=data.type==='PlantDesign/1'?data:null
 if(external){
  portable(data,defaults);set('plPlant',[opt(data.name,data.name)])
 }else{
  if(!data.db?.plants?.length||!Array.isArray(data.db?.papers)||data.db.papers.length>150||!Array.isArray(data.trials)||!data.db.plants.every(x=>typeof x.label==='string'&&Array.isArray(x.names)))throw Error('请核对研究文件或候选模板。')
  source=data
  set('plPlant',source.db.plants.map(x=>opt(x.label,x.label)))
 }
 for(const id of ['plDriver','plNoise','plPlant','plTrial'])$(id).disabled=!!external
 selectTrial()
}
function run(){
 const t=++seq
 busy(true);result=null;started=true
 $('plBody').style.opacity='.35'
 status('正在计算候选分歧、局部响应和同预算对照…')
 setTimeout(()=>{
  if(t!==seq)return
  try{
   const name=plants(),cfg={...defaults,alpha:Number($('plAim').value),noiseRelative:Number($('plNoise').value)},id=$('plTrial').value
   const proxy=$('plDriver').value==='1'
   let ctx,actual,test,train
   if(external)ctx=portable(external,cfg)
   else{
    const group=pair(source.db,source.trials,name,id);test=group.test;train=group.train
    const blind=mask(test,cfg)
    if(!active||active.id!==id)active={id,fit:fit(source.db,train,blind)}
    actual=panel(active.fit,blind,cfg)
    ctx=proxy?panel(active.fit,blind,cfg,true):actual
   }
   const max=Math.min(ctx.days.length,cfg.maxBudget),wish=Number($('plBudget').value)||cfg.budget,k=Math.min(wish,max)
   set('plBudget',Array.from({length:max},(_,i)=>opt((i+1)+' 次',i+1)));$('plBudget').value=k
   const plan=design(ctx,k)
   const score=test?assess(actual,plan,test):null
   const current={name,plan,score,trainTitle:train?.title}
   $('plBody').innerHTML=present(current)
   result=current;busy(false)
   status([k<wish?'本试验排程期只有 '+max+' 个可选日期，已采用 '+k+' 次预算。':'',proxy&&!external?'当前仅排程使用校准季驱动，回放按目标季驱动计算。':'',test&&source.trials.length>4?test.note?.split('。').filter(s=>/异常|疑点|差异|核查|超过|大于|相差|偏差|保留原值|不符/.test(s)).join('。'):''].filter(Boolean).join('　'))
  }catch(err){$('plBody').textContent='暂时不能给出采样建议。'+err.message;status('请检查数据和可用观测，或在设计偏好中恢复内置试验。');$('plRun').disabled=false}
  finally{$('plBody').style.opacity='1'}
 },30)
}
function reset(){
 for(const id of ['plNoise','plDriver','plAim'])$(id).selectedIndex=0
 set('plBudget',[opt('3 次',defaults.budget)])
 load({...G.weaveInput,trials:[...G.weaveInput.trials,...G.designExtra]})
 run()
}
$('plPlant').onchange=()=>{selectTrial();run()}
for(const id of ['plNoise','plDriver','plAim','plTrial','plBudget'])$(id).onchange=run
$('plRun').onclick=()=>{active=null;run()}
$('plReset').onclick=reset
$('plReport').onclick=()=>save('采样报告.html',report(result,G.designStyle),'text/html')
$('plRecord').onclick=()=>save('复核.json',JSON.stringify(result,null,2),'application/json')
$('plTemplate').onclick=()=>save('候选模板.json',JSON.stringify(exportPlan(result.name,result.plan),null,2),'application/json')
$('plSheet').onclick=()=>save('采样单.csv',schedule(result),'text/csv')
$('plImport').onclick=()=>$('plFile').click()
$('plFile').onchange=async()=>{
 try{
  const f=$('plFile').files[0];if(!f)return
  if(f.size>5e6)throw Error('请使用不超过 5 MB 的文件。')
  const next=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
  load(next);run()
 }catch(e){reset();setTimeout(()=>status('未能导入，已恢复内置试验。'+e.message),80)}
 finally{$('plFile').value=''}
}
$('plOverview').onclick=()=>{
 const main=G.designSummary.filter(x=>x.tag==='K'+defaults.budget)
 const wins=k=>main.filter(x=>x.rmse<x[k]-1e-8).length
 const open=$('plSummary')
 if(open){open.remove();return}
 const div=document.createElement('div');div.id='plSummary';div.className='wv-stack'
 div.innerHTML='<h3>内置试验 · 固定三次预算</h3><div class="wv-caption">按默认协议离线复算的历史结果，独立于当前控制项。联合选点在 '+main.length+' 组中有 '+wins('random')+' 组优于随机均值，'+wins('even')+' 组优于等间隔均值，'+wins('base')+' 组优于不加测。每行在同一试验内比较，误差越低越好。</div>'+table(['物种','试验','后段读数','联合','随机均值','等间隔均值','不加测','只看分歧','只看参数'],main.map(t=>[t.name,t.id,t.points,...['rmse','random','even','base','onlyD','onlyP'].map(k=>t[k].toFixed(2))]))+'<p class="wv-caption">单位为 g/m²。各试验使用整季实测叶面积和天气，同站或相似品种可能重复，不能视为完全独立的现场试验。另有一组排程期不足三天，未计入。完整报告收录在解压包的复算目录。</p>'
 $('plBody').before(div)
}
function start(){if(location.hash==='#plan'&&!started)reset()}
G.openForDesign=(input,name)=>{load(input);$('plPlant').value=name;selectTrial();location.hash='plan';run()}
window.addEventListener('hashchange',start);start()
})(window)
