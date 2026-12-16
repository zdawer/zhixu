(function(G){
'use strict'
const V=G.LeafView,{esc,grid,fold,label}=V
const para=t=>'<p>'+t+'</p>'
const emph=t=>'<strong>'+t+'</strong>'
const pretty=x=>{
 if(!Number.isFinite(x))return '—'
 let d=Math.abs(x)<.01?6:2
 return String(Number(x.toFixed(d)))
}
const change=x=>x===0?'不变':(x>0?'增加 ':'减少 ')+pretty(Math.abs(x))+'%'
const range=p=>[Math.min(...p.scenarios.map(x=>x.gain)),Math.max(...p.scenarios.map(x=>x.gain))]
const cap=(s,cost)=>s.budget==null?'':cost>s.budget?'按目前的预算，还差 '+(cost-s.budget)+' 个成本单位。':'预算 '+s.budget+' 可以覆盖这项方案。'
const escAction=(s,i)=>esc(s.p.actions[i])
function project(j){
 const p=G.DecisionPipeline.legacy(j)
 // Preserve the endpoint and experimental timeline that the legacy numeric matrix omits.
 const meta=j.provenance,params=meta?.settings
 const target=j.title.split(' · ').slice(1).join(' · ')
 const product=target.match(/^单株花中(.+?)总量$/)
 if(meta?.kind==='flower'&&meta.goal==='mg'&&params&&product){
  const last=j.tests.find(x=>x.label.includes(product[1]+'总量')&&Number.isFinite(x.day))
  const organTests=j.tests.filter(x=>x.label.includes('叶干重')&&Number.isFinite(x.day))
  if(last&&Number.isFinite(params.day)&&Number.isFinite(params.cut)&&organTests.length){
   p.study={target,component:product[1],cutDay:params.day,percent:params.cut,harvest:last.day,
    endpoint:last.id,leaf:organTests.map(x=>x.id),start:Math.min(...organTests.map(x=>x.day)),end:Math.max(...organTests.map(x=>x.day)),
    assumption:Object.fromEntries(j.scenarios.map(x=>[x.id,x.label||x.id]))}
  }
 }
 return p
}
function conflict(p){
 const m=p.study
 const leaf=m.leaf.map(id=>p.items.findIndex(t=>t.id===id)).filter(i=>i>=0)
 if(!leaf.length)return null
 for(const a of p.scenarios)for(const b of p.scenarios){
  if(a.gain<=0||b.gain>=0||!leaf.every(i=>a.values[i]===b.values[i]))continue
  return {a,b,count:leaf.length}
 }
 return null
}
function math(s,r=s.r){
 const {p,full,bound}=r
 const basis=full.cost===null?para('在当前模型和测量误差范围内，测完所有指标后，最坏情况下仍可能损失 '+bound.threshold+' 个百分点。'):
  para('满足损失要求的最低相对成本为 '+full.cost+'。'+(full.cost?'已排除成本更低的 '+full.cheaper+' 种组合。':'两种方案中至少有一种无需新增观测即可满足要求。'))
 const prior=r.prior
 const explain=para('每种情景都以其中收益较高的方案为参照。选错方案少获得的收益就是决策损失。收益门槛为 '+p.hurdle+' 个百分点，可接受的损失上限为 '+p.delta+' 个百分点。')
 const losses=para('不增加观测时，选择“'+esc(p.actions[0])+'”最多损失 '+prior.loss[0]+' 个百分点，选择“'+esc(p.actions[1])+'”最多损失 '+prior.loss[1]+' 个百分点。')
 return fold('查看决策损失与成本计算',explain+losses+basis)
}
function flower(s,intent){
 const {p,d,r}=s,m=p.study
 const target=esc(m.target),c=esc(m.component),control=escAction(s,0)
 const end=d.p.items.find(t=>t.id===m.endpoint)
 const [lo,hi]=range(p),pair=conflict(d.p),day='定植后第 '+m.cutDay+' 天',cut='摘叶 '+m.percent+'%'
 const trial='将条件相近的小区随机分成两组，一组在'+day+cut+'，另一组不摘叶。'
 const assay='定植后第 '+m.harvest+' 天采花，分别测定两组的单株花干重（g/株）和花中'+c+'浓度（mg/g，干基）。两者相乘即可得到'+target+'（mg/株）。'
 const next=para(trial+assay)
 const effect=pair?'关键在于摘叶后花中'+c+'浓度如何变化。两组模拟对 '+pair.count+' 次叶干重变化的预测完全一致，但对浓度变化的假设不同，最终一组预测'+target+change(pair.a.gain)+'，另一组预测'+change(pair.b.gain)+'。':'单株花干重和花中'+c+'浓度共同决定最终总量。只观察叶片，无法直接测出这两项的变化。'
 const available=d.stages.find(t=>t.level>0&&t.full.cost!=null&&t.full.indices.some(i=>t.p.items[i].id===m.endpoint))
 const before=!p.items.length&&s.level===0
 const one=available?.full.indices.length===1
 const explanatory=para('判断摘叶是否有利，关键是看'+target+'。'+effect)
 const terms=para('这些结果来自'+p.scenarios.length+' 组机制模拟，尚未用相应的田间摘叶试验校准。')
 const follow=available?para('如果按现有方案开展试验，选择'+esc(label(available.p,available.full))+'，最低相对成本为 '+available.full.cost+'。'+cap(s,available.full.cost)):''
 const calc=math(s)+fold('查看各模型对摘叶效应的预测',
 grid(['模型假设','总量相对对照变化','扣除门槛后的收益（百分点）'],p.scenarios.map(x=>[m.assumption[x.id]||x.id,x.gain+'%',G.LeafGeneration.round(x.gain-p.hurdle)]))+terms+follow)
 if(intent==='loss'){
  const best=r.prior.decision??Number(r.prior.loss[1]<r.prior.loss[0])
  const loss=r.prior.loss[best],action=best?escAction(s,best):'不摘叶'
  return para('这里的损失指选错管理措施后，可能少获得多少收益。'+(p.hurdle===0?'本例用'+target+'相对于对照的变化来衡量收益。':'本例从相对收益中扣除了 '+p.hurdle+' 个百分点的门槛。'))+
   para('如果现在就要决定，选择“'+action+'”最多可能少获得 '+pretty(loss)+' 个百分点的收益，'+(loss>p.delta?'超过设定的 '+p.delta+' 个百分点。':'在设定的损失范围内。')+(p.hurdle===0&&hi>0&&lo<0?'例如，在摘叶能使总量提高 '+pretty(hi)+'% 的模拟中，不摘叶就会放弃这部分增益。':''))+
   para('这个数字衡量的是模型分歧带来的决策风险，不能解释为田间实测的减产幅度。')+calc
 }
 if(intent==='experiment')return para(emph('建议把'+target+'作为主要评价指标。')+'同时记录花干重与浓度，可以判断总量变化主要来自哪一项。')+next+
  para('每个处理设置独立重复，统一采收标准和干燥方法，按小区比较两组的单株总量及其变异。若还要连续取样测叶干重，建议另留植株，避免取样本身改变摘叶强度。')+
  para('采花时得到的结果可用于下一批条件相近的植株。'+(one?'模型把总量比较计作一项指标，实际仍需测定花干重和浓度。':''))+calc
 if(intent==='why'&&pair)return para(emph('仅测叶干重，无法判断单株花中'+c+'总量会增加还是减少。'))+para(effect)+
  para('比较两组的单株花干重和花中'+c+'浓度，才能区分花量变化与成分积累的贡献。'+(before?'本试验最早的叶干重记录也要等到第 '+m.start+' 天，已晚于第 '+m.cutDay+' 天的处理。':''))+calc
 if(r.full.cost===0){
  return para(emph('按目前设定的损失上限，可以选择“'+escAction(s,r.prior.decision)+'”。')+'在这 '+p.scenarios.length+' 组模拟中，即使不补测，该选择最多损失 '+pretty(r.prior.worst)+' 个百分点。')+
   para((lo<0&&hi>0?'各模型对'+target+'的变化方向仍有分歧。':'')+'如果研究目的是确认摘叶的实际效果，仍建议设置不摘叶对照。')+terms+calc
 }
 if(r.full.cost===null){
  let lead=para(emph('以提高'+target+'为目标，目前不建议在'+day+'对'+esc(p.name)+'统一'+cut+'。'))
  if(before)lead+=para('这组试验从第 '+m.start+' 天才开始测叶干重，无法用于决定前期是否摘叶。'+(lo<0&&hi>0?'在 '+p.scenarios.length+' 组未经田间校准的模拟中，与不摘叶相比，摘叶后'+target+'最多增加 '+pretty(hi)+'%，也可能减少 '+pretty(-lo)+'%。':'各模型对摘叶收益的估计分布在设定门槛的两侧。'))
  else lead+=explanatory
  if(available&&one)lead+=para(emph('建议先用小区试验比较摘叶组与不摘叶对照组。')+'第 '+m.harvest+' 天采花时，同步测定单株花干重和花中'+c+'浓度（干基）。把两者相乘，再比较两组的单株总量，就能初步判断摘叶是否有利于'+c+'积累。'+cap(s,available.full.cost))
  else if(available)lead+=follow
  else lead+=para((end?'按目前的误差范围，即使测到第 '+m.harvest+' 天，也可能无法区分两种处理的收益。':'现有测项没有覆盖采花时的目标总量。')+'建议先用重复测定评估分析误差，再确定取样方法。')
  return lead+calc
 }
 if(r.full.indices.length===1&&p.items[r.full.indices[0]].id===m.endpoint)
  return para(emph('目前还不能确定'+day+cut+' 能否提高'+esc(p.name)+'的'+target+'。'))+
   para(effect)+para('建议在摘叶组与不摘叶对照组之间做比较。'+assay+cap(s,r.full.cost)+'试验结果可用于下一批条件相近的植株。')+calc
 return para(emph('在目前允许的误差和损失范围内，建议测'+esc(label(p,r.full))+'。')+'相对成本为 '+r.full.cost+'。'+cap(s,r.full.cost))+
  para('这些指标用于在模型中推断'+target+'的变化。确认实际处理效果仍需要采花时的对照测定。')+terms+calc
}
function fields(s,fieldEval){
 const {p,r}=s,e=fieldEval(p),[lo,hi]=range(p)
 const up=p.scenarios.filter(x=>x.gain>0).length,down=p.scenarios.filter(x=>x.gain<0).length
 const actions=up&&down?'摘叶对产量的影响随试验地点和年份而异。':up===p.scenarios.length?'摘叶组的平均产量均高于不摘叶对照。':down===p.scenarios.length?'摘叶组的平均产量均低于不摘叶对照。':'各组的平均产量变化见下表。'
 const result=up&&down?'摘叶后，'+up+' 组平均产量提高，'+down+' 组降低，变化范围为 '+pretty(lo)+'% 至 '+pretty(hi)+'%。':'与不摘叶对照相比，各组的平均产量变化在 '+pretty(lo)+'% 至 '+pretty(hi)+'% 之间。'
 const held=e.decided===0?'但每次留出一个地点年份，用其余数据选指标，'+e.n+' 次都未能给出可靠建议。':e.safe===e.n?'逐一留出一组试验再检验，全部 '+e.n+' 次的决策损失都在设定范围内。':!e.safe?'逐一留出各组试验再检验，仅有 '+e.decided+' 组能给出建议，且每次建议带来的损失都超过了 '+p.delta+' 个百分点。':'逐一留出各组试验再检验，'+e.n+' 组中有 '+e.decided+' 组可以给出建议，其中 '+e.safe+' 组的损失在设定范围内。'
 const design=r.full.cost===null?'现有指标不足以判断哪些情况下摘叶更有利。':r.full.cost===0?'按当前收益门槛和损失要求，在这些记录里可以选择“'+escAction(s,r.prior.decision)+'”，无需另测其他指标。':'用全部记录分析时，'+esc(label(p,r.full))+'可以区分需要不同处理措施的地点年份。'
 const note=p.note?.includes('未检出')?'原研究未检出初花期摘叶对籽粒产量的显著影响。':''
 const caution=e.safe===0?'因此，暂不建议据此为新地点或新年份制定摘叶方案。':'这些记录只能说明该试验条件下的表现，其他品种或环境仍需另做验证。'
 return para(emph('在这 '+e.n+' 组'+esc(p.name)+'田间试验中，'+actions)+note)+para('研究人员在'+esc(p.treatment)+'。'+result)+para(design+held+caution)+
  fold('查看产量记录与逐站点年份留出结果',grid(['地点与年份','不摘叶 kg/ha','摘叶 kg/ha','产量变化'],p.scenarios.map(x=>[x.id,x.control,x.treated,pretty(x.gain)+'%']))+V.held(p,e)+para(esc(p.note)))+math(s)
}
function agronomy(s,intent){
 const {r,d,p}=s,sim=p.kind==='simulation',what=esc(p.name),pair=r.bound.witness,first=s.level===0
 const name=sim?'末期籽粒干重':'目标指标'
 const treatment=sim?'播后第 '+p.day+' 天摘去 '+pretty(p.settings.amount*100)+'% 的叶干重':esc(p.treatment||p.actions[1])
 const trial=sim?'建议在条件相近的小区随机设置摘叶组和不摘叶组。两组采用相同取样方法，按干重比较处理差异。':'建议对处理组和对照组采用相同的取样方法，比较以下指标。'
 const timing=first||!r.full.cost?'':'这项试验可为下一批作物提供依据。'
 const note=sim?'这是用历史环境驱动的模拟，摘叶效应仍需田间验证。':'判断依据为导入的 '+p.scenarios.length+' 组情景。'
 const plan=t=>'<ol>'+t.full.indices.map(i=>'<li>'+esc(t.p.items[i].label)+'<small>　'+esc(t.p.items[i].unit)+'</small></li>').join('')+'</ol>'
 const early=r.full.cost===null?r:d.stages[s.k-1]
 const w=early?.bound.witness
 const same=w&&w.rows.every(z=>z.muA===z.muB)
 const share=w&&w.rows.find(x=>x.id==='share'&&x.muA!==x.muB)
 let reason=sim&&first?'各模型可以给出相同的处理前生长状态，却对摘叶后的叶面积恢复、光合补偿或籽粒分配作出不同预测。':''
 if(sim&&!first&&early?.full.cost===null&&w){
  if(share&&w.rows.every(z=>z.id==='share'||z.muA===z.muB))reason='分歧来自荚内干物质如何分配。两种模型对籽粒占比变化的预测相差约 '+pretty(Math.abs(share.muA-share.muB))+' 个百分点，现有测量精度还不足以区分它们。'
  else if(same&&early.level>0)reason='即使叶、茎或全荚的干重变化相同，籽粒与荚壁之间的干物质分配仍可能不同。'
  else reason='在允许的测量误差内，两种模型可以给出相同的早期读数，却对最终收益作出相反判断。'
 }
 if(intent==='loss')return para('决策损失指选择某个处理后，相对于同一情景下收益更高的做法，可能少获得的收益。'+(p.hurdle?'这里已扣除 '+p.hurdle+' 个百分点的收益门槛。':''))+
  para('根据当前模型，测完所选时段的全部指标后，最低能把最大潜在损失控制在 '+pretty(r.bound.threshold)+' 个百分点。这个数衡量的是决策风险，不代表实际产量变化。')+math(s)
 let out=''
 if(r.full.cost===null){
  out=para(emph((sim?'就这批'+what+'而言，':'')+(first?'现有资料不足以判断是否应在'+treatment+'。':'仅凭这些指标，还不能可靠判断'+treatment+'是否有利。')))
  if(pair){
   const plus=p.scenarios.find(x=>x.id===pair.a),minus=p.scenarios.find(x=>x.id===pair.b)
   const gap=p.hurdle===0?'一种模型预测'+name+change(plus.gain)+'，另一种预测'+change(minus.gain)+'。':'两种情景下的净收益分别为 '+pretty(pair.netA)+' 和 '+pretty(pair.netB)+' 个百分点，支持相反的选择。'
   out+=para((reason||'不同情景下，处理效果可能有相反的方向。')+gap)
  }
  const later=d.stages.find(t=>t.level>s.level&&t.full.cost!=null)
  if(later)out+=para('建议先做小区对照试验，比较'+esc(label(later.p,later.full))+'，为下一批提供依据。'+cap(s,later.full.cost))
  else out+=para('可以先核对测量误差，或加入能直接反映处理效果的独立指标。单纯提高预算无法使现有指标区分这两种情况。')
 }else if(!r.full.cost){
  out=para(emph('按当前模型和损失要求，可以选择“'+escAction(s,r.prior.decision)+'”，无需新增观测。'))+
  para((r.prior.allowed.length===2?'两种处理都在允许的损失范围内。':'')+'即使在对这一选择最不利的情景下，损失也至多为 '+pretty(r.prior.worst)+' 个百分点。')
 }else{
  const endpoint=sim&&r.full.indices.some(i=>p.items[i].id==='harvest')
  out=para(emph(endpoint?'要评估'+what+'摘叶对籽粒产量的影响，建议在先导试验中直接比较末期籽粒干重。':'建议测量以下 '+r.full.indices.length+' 项指标，再判断是否'+treatment+'。'))+plan(r)+
   para((intent==='experiment'?trial:reason)+'按设定的单价，这套方案的最低相对成本为 '+r.full.cost+'。'+cap(s,r.full.cost))
 }
 return out+para('<span class="tc-note">'+timing+note+'</span>')+math(s)
}
function reading(s){
 const {p,measurements:m}=s,y=m.result
 const msg=m.demo?'下面演示一组可能的读数。':''
 let body=''
 if(y.status==='outside')body=para(emph('这组读数超出了现有模型能够解释的范围。')+'请先确认单位、测量日期以及处理组和对照组的顺序。若数据无误，需要补充能解释这种变化的模型。')
 else if(y.status==='ambiguous')body=para(emph('这组读数仍然支持两种相反的选择。')+'按符合这些读数的模型估算，处理后的净收益可能从 '+pretty(y.range[0])+' 到 '+pretty(y.range[1])+' 个百分点。暂不宜据此改变管理措施。')
 else body=para(emph('在当前模型和损失要求下，'+(m.demo?'这组示例支持':'这组读数支持')+'“'+escAction(s,y.decision)+'”。')+(y.allowed.length===2?'两个方案都在允许范围内。':'')+'这一选择的最大潜在损失约为 '+pretty(y.worst)+' 个百分点。')
 return (msg?para(msg):'')+body+fold('查看读数、单位和判断依据',grid(['指标','读数','单位'],m.indices.map((i,j)=>[p.items[i].label,m.values[j],p.items[i].unit]))+V.answer(p,y))
}
function isFlower(p){
 const m=p.study
 return !!(m&&typeof m.target==='string'&&typeof m.component==='string'&&Array.isArray(m.leaf)&&m.assumption&&[m.cutDay,m.percent,m.harvest,m.start,m.end].every(Number.isFinite))
}
G.LeafResearch={isFlower,project,flower,fields,agronomy,reading,pretty,math}
})(globalThis)
// @next-script
(function(G){
'use strict'
const L=G.LeafGeneration,R=G.Robust,D=G.DecisionPipeline,V=G.LeafView
const {esc,grid,fold,stageTitle,label}=V
const modeName=x=>({simulation:'机理模拟',field:'田间实测回放',external:'外部情景'})[x]
const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k)
const credits=s=>s.budget==null?'不限':s.budget
const inputKeys=['budget','hurdle','scale','stress','delta']
const settings=s=>s.p.kind==='simulation'?'模拟摘叶 '+L.round(100*s.cfg.amount)+'%':s.p.kind==='field'?'论文处理均值':'导入项目'
function create({source,fields,protocol,legacy,fieldEval}){
 const T=G.LeafResearch
 const initialSource=source,initialProject=legacy?T.project(legacy):null
 const make=()=>({source:initialSource,external:initialProject,cfg:protocol,kind:'simulation',name:initialSource.db.plants[0].label,trial:null,delta:protocol.delta,hurdle:protocol.hurdle,budget:null,level:3,scale:1,stress:true,filter:null,measurements:null,lastEdit:null})
 const names=(s,mode=s.kind)=>mode==='simulation'?s.source.db.plants.map(p=>p.label):mode==='field'?[...new Set(fields.map(p=>p.name))]:s.external?[s.external.name]:[]
 const list=(s,mode=s.kind,name=s.name)=>mode==='simulation'?(names(s,mode).includes(name)?D.group(s.source,name).slice(1):[]):mode==='field'?fields.filter(p=>p.name===name):s.external&&s.external.name===name?[s.external]:[]
 function context(s){
  const catalog=['simulation','field','external']
  const all=catalog.flatMap(mode=>names(s,mode).flatMap(name=>list(s,mode,name).map(t=>({id:t.id,name,title:t.title}))))
  return {names:[...new Set(catalog.flatMap(m=>names(s,m)))],aliases:Object.fromEntries(s.source.db.plants.map(t=>[t.label,t.names])),trials:all,currentName:s.name,currentKind:s.kind,currentLevel:s.level,lastEdit:s.lastEdit}
 }
 function validate(s){
  if(s.budget!=null&&(!Number.isSafeInteger(s.budget)||s.budget<0))throw Error('预算请填写非负整数，或说“取消预算限制”。')
  if(!Number.isFinite(s.scale)||s.scale<0||s.scale>1000)throw Error('误差倍率应在 0 到 1000 之间。')
  if(!Number.isFinite(s.cfg?.amount)||s.cfg.amount<=0||s.cfg.amount>=1)throw Error('摘叶强度须在 0% 和 100% 之间。若想对照不摘叶，每个模拟情景已有这个对照。')
 }
 function treatmentDiffers(items,amount){return !items[0]?.study||L.round(amount*100)!==items[0].study.percent}
 function update(prev,cmd={},plant){
  let s={...prev}
  const requested=plant||cmd.species?.[0]
  let name=requested||s.name,kind=cmd.kind||s.kind
  if(cmd.trial&&!cmd.kind)kind=['field','simulation','external'].find(m=>list(s,m,name).some(t=>t.id===cmd.trial))||kind
  if(!cmd.kind&&!names(s,kind).includes(name)){
   kind=['simulation','field','external'].find(m=>names(s,m).includes(name))||kind
  }
  if(!names(s,kind).includes(name))throw Error(name+'在“'+modeName(kind)+'”中没有可用项目。请指定有记录的物种或打开摘叶决策导入数据。')
  const options=list(s,kind,name)
  const changed=kind!==s.kind||name!==s.name
  let trial=cmd.trial||(!changed&&s.trial)||options[0]?.id
  if(has(cmd,'amount')){
   if(kind==='simulation'){if(s.cfg.amount!==cmd.amount)s.cfg={...s.cfg,amount:cmd.amount}}
   else if(kind==='field'){
    const matches=options.filter(p=>p.title.includes(L.round(100*cmd.amount)+'%'))
    if(!matches.length)throw Error('这里是原始试验记录。可选处理有 '+options.map(p=>p.title).join('、')+'。也可以切回机理模拟。')
    trial=matches[0].id
   }else if(treatmentDiffers(options,cmd.amount))throw Error('这份试验只比较了指定摘叶强度和不摘叶对照。改变摘叶强度需要相应的处理数据。')
  }
  const t=options.find(p=>p.id===trial)
  if(!t)throw Error('未找到可用试验。请核对编号，或导入同物种的校准和目标试验。')
  const newRaw=changed||trial!==s.trial||!prev.raw||prev.cfg!==s.cfg||prev.source!==s.source
  if(newRaw){
   if((kind==='external'||prev.kind==='external')&&changed){
    s.delta=kind==='external'?t.delta:protocol.delta;s.hurdle=kind==='external'?t.hurdle:protocol.hurdle
   }
   s.raw=kind==='simulation'?L.grow(L.species(s.source,name,trial),s.cfg):t
   s.filter=null
  }
  Object.assign(s,{name,kind,trial})
  for(const key of inputKeys)if(has(cmd,key))s[key]=cmd[key]
  if(has(cmd,'scaleFactor'))s.scale=L.round(s.scale*cmd.scaleFactor)
  if(has(cmd,'stress')&&kind!=='simulation')throw Error('网格外搜索只适用于机理模拟。当前为'+modeName(kind)+'。')
  validate(s)
  const newD=newRaw||!prev.d||['scale','stress','hurdle','delta'].some(k=>s[k]!==prev[k])
  if(newD){
   const p=L.settings(s.raw,{delta:s.delta,hurdle:s.hurdle,scale:s.scale,...s.filter})
   s.d=D.run(p,kind==='simulation'&&s.stress)
  }
  let lev=cmd.level??(changed&&kind!==prev.kind?s.d.levels.at(-1):s.level)
  if(!s.d.levels.includes(lev)){
   if(has(cmd,'level'))throw Error('当前可用的观测窗口是 '+s.d.levels.map(i=>stageTitle(s.d.p,i)).join('、')+'。')
   lev=s.d.levels.at(-1)
  }
  s.level=lev;s.k=s.d.levels.indexOf(lev)
  s.r=s.d.stages[s.k];s.p=s.r.p
  if(newD||lev!==prev.level||cmd.intent==='clearread')s.measurements=null
  if(cmd.lastEdit)s.lastEdit=cmd.lastEdit
  else if(changed)s.lastEdit=null
  if(cmd.intent==='read'||cmd.intent==='example'){
   const {p,r}=s,plan=r.full
   const indices=plan.cost===null?p.items.map((_,i)=>i):plan.indices
   const demo=cmd.intent==='example'
   if(!indices.length)throw Error('这一窗口没有要填的指标。可以问“当前能决定吗”，或切换观测窗口。')
   const values=demo?(plan.cost===null?plan.witness.rows.map(x=>x.y):indices.map(i=>p.scenarios[0].values[i])):cmd.values
   if(!Array.isArray(values)||indices.length!==values.length)throw Error('需要 '+indices.length+' 个读数，请按顺序填写“'+indices.map(i=>p.items[i].label+'（'+p.items[i].unit+'）').join('、')+'”。若只测到部分指标，请在摘叶决策页逐项录入。')
   s.measurements={demo,values,indices,result:R.infer(p,indices,values)}
  }
  return s
 }
 function external(prev,data){
  if(data?.schema==='trial-design-1')data=T.project(data)
  if(data?.project?.type==='LeafDecision/1')data=data.project
  if(data?.type==='LeafDecision/1'){
   const x=D.validate({...data,kind:'external'})
   return update({...make(),external:x},{kind:'external',species:[x.name],trial:x.id})
  }
  if(!Array.isArray(data?.db?.plants)||!data.db.plants.length||!Array.isArray(data.trials)||!data.db.plants.every(x=>Array.isArray(x.names)&&typeof x.label==='string'))throw Error('未识别这个项目。可导入研究输入、情景模板或导出的核验证书。')
  return update({...make(),name:data.db.plants[0].label,source:data})
 }
 function describe(s){
  const {r,p}=s
  return [p.name,modeName(p.kind),p.id,stageTitle(p,s.level),'容限 '+s.delta,'门槛 '+s.hurdle,'预算 '+credits(s),'误差 ×'+s.scale,...(p.kind==='simulation'?['摘叶 '+L.round(s.cfg.amount*100)+'%',s.stress?'已搜索反例':'仅预设网格']:[])].join(' · ')
 }
 function overview(s,intent='plan'){
  if(s.p.kind==='field'&&intent!=='loss')return T.fields(s,fieldEval)
  if(T.isFlower(s.p)&&s.p.kind==='external')return T.flower(s,intent)
  return T.agronomy(s,intent)
 }
 function why(s,proof){
  const {p,r,d}=s
  if(r.full.cost===null){
   const w=r.bound.witness||r.full.witness
   const diff=w.rows.filter(x=>x.muA!==x.muB)
   const x=diff[0]
   const clue=x?`其中“${esc(p.items[x.index].label)}”在两个情景下分别预测为 ${x.muA} 和 ${x.muB}，考虑误差后都可能读到 <b>${x.y}</b>。`:'两边预测完全相同，单纯提高精度也无法将它们分开。'
   return `<p>这两个情景要求相反的行动，${w.rows.length?'却允许同一组读数。'+clue:'但此时没有可用的测项来区分它们。'}</p>`+
    V.pairBox(p,w,p.items.map((_,i)=>i),false)+
    '<p>任取这些观测的一部分，仍然能得到相同读数。根据前一个读数安排下一项，也会遇到相同的观测历史。</p>'+
    fold('核对这对情景的共同读数',grid(['指标','情景 A','情景 B','共同读数'],w.rows.map(z=>[p.items[z.index].label,z.muA,z.muB,z.y])))+
    (proof?V.details(d,s.k):'')
  }
  let out=''
  if(r.full.cost===0)out='<p>没有任何一对情景强制要求相反的行动，所以可以先不测。</p>'+V.answer(p,r.prior)
  else {
   out=`<p>当前有 <b>${r.full.pairs.toLocaleString('zh-CN')}</b> 对情景需要相反行动。入选指标可以把它们全部区分开。比成本 ${r.full.cost} 更便宜的 ${r.full.cheaper.toLocaleString('zh-CN')} 种组合均有遗漏。</p>`
   const early=d.stages[s.k-1]
   if(early&&early.full.cost===null){
    const w=early.bound.witness||early.full.witness
    out+=`<p>如果只允许“${stageTitle(p,early.level)}”，下面两个情景就无法分开。</p>`+V.pairBox(early.p,w,early.p.items.map((_,i)=>i),false)
   }
  }
  if(p.kind==='simulation'&&r.initial.cost!==r.full.cost)out+='<p>假设籽粒占比不受摘叶影响时，原方案成本为 '+V.amt(r.initial.cost)+'。允许荚内分配变化后，预设网格的最低成本是 '+V.amt(r.grid.cost)+'。'+(d.events.length?'继续搜索发现了 '+d.events.length+' 轮新反例。':'')+'</p>'
  return out+V.details(d,s.k)
 }
 function row(s){
  const r=s.r
  return [s.name,stageTitle(s.p,s.level),s.r.full.cost===null?'无解':s.r.full.cost,s.r.full.cost===0?s.p.actions[r.prior.decision]:r.full.cost===null?'现有指标不能区分不同处理的收益':label(s.p,r.full),s.r.bound.threshold]
 }
 function compare(states){
  const same=states.every(t=>t.kind===states[0].kind)
  const costs=states.map(s=>s.r.full.cost)
  const sameCost=costs.every(x=>x===costs[0])
  const headline=sameCost?(costs[0]===null?'两种作物都还需要更有区分力的指标。':'最低成本相同，均为 '+costs[0]+'。'):states.map(t=>esc(t.name)+(t.r.full.cost===null?'无法保证判定':'成本为 '+t.r.full.cost)).join('，')+'。'
  return '<p><strong>'+headline+'</strong></p><div class="tc-plans">'+states.map(t=>{
   const [name,level,cost,plan,bound]=row(t)
   return '<div><b>'+esc(name)+'</b>　'+esc(level)+'<p>'+esc(plan)+'</p><small>容限 '+t.delta+' · 最低可保证的损失上限 '+T.pretty(bound)+' 个百分点</small></div>'
  }).join('')+'</div>'+
   '<p class="tc-note">'+(same&&states[0].kind==='simulation'?'各作物使用相同的决策规则，生长环境与处理日期不同。处理后取样只对后续相似批次有参考价值。':'不同项目的处理强度、目标或观测成本可能不同，不能直接比较效应大小。')+'后续对话沿用 '+esc(states[0].name)+'。</p>'+
   fold('逐项核对条件',states.map(s=>'<p>'+esc(describe(s))+'</p>'+overview(s)).join(''))
 }
 function responds(s,intent){
  if(intent==='proof')return why(s,true)
  if(intent==='source')return '<p>'+esc(s.p.title)+'。'+(s.p.kind==='simulation'?'模型来自已有论文组合，使用历史试验环境驱动。摘叶补偿与籽粒分配响应是可检验的假设。':s.p.kind==='field'?'以下是各地点年份的论文处理均值及其来源。':T.isFlower(s.p)?'结果来自未校准的机制模拟，不能作为摘叶增产的田间证据。':'这里读取导入的有限情景矩阵。')+'</p>'+V.details(s.d,s.k).replace(/<details class="dc-fold"><summary>来源/,'<details class="dc-fold" open><summary>来源')
  if(intent==='loss'||intent==='experiment')return overview(s,intent)
  if(s.measurements){
   const m=s.measurements,result=m.result
   let extra=''
   if(intent==='why'&&result.status!=='outside'){
    const names=result.ids.slice(0,6).map(id=>esc(id)).join('、')
    extra='<p>有 '+result.ids.length+' 种情景可以解释这些读数。若不摘叶，可能放弃的收益最多是 '+T.pretty(result.loss[0])+' 个百分点。若摘叶，可能承担的损失最多是 '+T.pretty(result.loss[1])+' 个百分点。</p>'+fold('查看兼容情景编号','<p>'+names+(result.ids.length>6?' 等 '+result.ids.length+' 个':'')+'</p>')
   }
   return T.reading(s)+extra+(s.level>0?'<p class="tc-note">这组处理后的读数可为后续相似批次提供依据。</p>':'')
  }
  return overview(s,intent)
 }
 return {make,context,names,list,update,external,describe,responds,compare,settings,modeName}
}
G.LeafTalk={create,modeName}
})(globalThis)
