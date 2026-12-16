/* Two independent comparisons. Only the three Fubaiju hypotheses run numerically.
   Scope matching orders references, never turns citations into observations. */
(function(G){
 'use strict'
 const metrics=[['flower','花干重','g/株'],['cga','绿原酸含量','mg/g 干重'],['mg','绿原酸总量','mg/株']]
 const fmt=x=>(Math.abs(x)<.005?'0.00':(x>0?'+':'')+x.toFixed(2))+'%'
 const end=r=>r.rows[r.rows.length-1]
 function experiment(input,obs=null){
   const settings={...G.PlantModel.defaults,...input}
   const pairs=[]
   for(const [key,name] of metrics.slice(0,2)){
    const x=obs?.[key]
    if(x==null)continue
    if(!Array.isArray(x)||x.length!==2||!Number.isFinite(x[0])||!Number.isFinite(x[1])||x[0]<=0||x[1]<0||!Number.isFinite(x[1]/x[0]*100))throw Error('请为'+name+'填入正的对照值与非负的处理值。')
    pairs.push({key,name,control:x[0],treated:x[1],delta:100*(x[1]/x[0]-1)})
   }
   let results=[]
   for(const [id,info] of Object.entries(G.PlantModel.variants)){
    const a=G.PlantModel.run({...settings,variant:id,cut:0,shade:0}),b=G.PlantModel.run({...settings,variant:id})
    let issues=[]
    if([...a.checks,...b.checks].some(x=>x.status==='fail'))issues.push('未通过计算检验')
    if(Math.max(a.summary.unfunded,b.summary.unfunded)>1e-12)issues.push('供碳不足以维持呼吸')
    if(settings.cut>0&&b.rows[settings.day].stage==='播种')issues.push('计划摘叶早于出苗')
    if(!metrics.every(([k])=>end(a)[k]>1e-12&&Number.isFinite(end(b)[k])))issues.push('缺少可比较的花部数据')
    const valid=!issues.length
    const values=Object.fromEntries(metrics.map(([k])=>[k,{base:end(a)[k],alt:end(b)[k],delta:valid?100*(end(b)[k]/end(a)[k]-1):null}]))
    const coverage=['供碳与器官分配']
    if(id!=='simple'&&settings.cut>0)coverage.push('叶片不足后的补偿')
    if(id!=='fixed'&&(settings.shade||settings.cut))coverage.push('处理引起的含量变化')
    const mae=(pairs.length&&valid)?pairs.reduce((x,v)=>x+Math.abs(v.delta-values[v.key].delta),0)/pairs.length:null
    results.push({id,...info,valid,issues,coverage,values,mae,maxError:Math.max(a.summary.maxError,b.summary.maxError),day:end(b).day})
   }
   const all=results.filter(x=>x.valid)
   const score=x=>pairs.length?-x.mae:x.coverage.length
   results.sort((x,y)=>Number(y.valid)-Number(x.valid)||(x.valid?score(y)-score(x):0))
   const top=results.filter(x=>x.valid&&Math.abs(score(x)-score(results[0]))<1e-8)
   const contrasts=metrics.map(([key,label,unit])=>{
     if(all.length<2)return {key,label,unit,state:'缺少对照',line:'至少需要两个可比较模型。'}
     const vals=all.map(x=>x.values[key].delta),lo=Math.min(...vals),hi=Math.max(...vals)
     const down=lo<-.005,up=hi>.005,flat=vals.some(x=>Math.abs(x)<=.005)
     const state=down&&up?'方向相反':(down||up)&&flat?'部分无变化':down?'一致下降':up?'一致上升':'均无明显变化'
     const line=(hi-lo<.000001?fmt(lo):fmt(lo)+' 至 '+fmt(hi))
     return {key,label,unit,state,line,lo,hi}
   })
   return {results,top:top.map(x=>x.id),pairs,contrasts,rule:pairs.length?'实测误差':'机制覆盖',maxCoverage:1+(settings.cut>0?1:0)+(settings.cut||settings.shade?1:0)}
 }
 const references=[
  ['kang','04177.x','菊花 GreenLab','菊花',['花','叶','茎'],'从扦插苗到开花，比较光温条件和器官间的同化物分配。','研究对象是 Splendid Reagan，不能沿用品种级参数，也未测去叶后的绿原酸动态。'],
  ['soy','diab032','Soybean-BioCro','大豆',['叶','茎','根','荚'],'用发育阶段组织根、茎、叶和荚的碳分配及衰老。','荚干重不能直接代表籽粒或油脂。根部生物量在该试验中未直接测量。'],
  ['wheat','mcw143','CN-Wheat','小麦',['籽粒','根','叶','茎'],'区分花后新同化、营养器官储备动员和籽粒积累。','适用于小麦花后，萌发和开花前生长需另外建模。'],
  ['ara','0080-1','拟南芥昼夜碳分配','拟南芥',['根','叶'],'分析光照下糖、淀粉的昼夜变化以及地上部和根的资源分配。','需转换昼夜尺度，不能直接代表全季产量或完整繁殖过程。'],
  ['green','0118','GreenLab 框架','通用',['花','茎','叶','根','果实','籽粒','种子'],'用器官发生和相对需求连接形态与同化物分配。','该资料是框架综述。需选择物种模块并确定器官生长参数。'],
  ['season','2019.01.009','SIMPLE','通用',['全株'],'用逐日天气与辐射利用效率估计生物量和收获量，适合作为整季基线。','收获指数不能替代分器官碳流。单独使用时不能预测特定化合物。']
 ]
 function literature(species,organ,target,view){
   const alias=[['菊花',/^福白菊$|^麻城福白菊$|^菊花$|^chrysanthemum( morifolium)?$|^fubaiju$/i],['小麦',/^(小麦|冬小麦|春小麦|wheat|triticum aestivum)$/i],['大豆',/^(大豆|黄豆|soybean|glycine max)$/i],['拟南芥',/^(拟南芥|arabidopsis( thaliana)?)$/i],['玉米',/^(玉米|maize|corn|zea mays)$/i],['水稻',/^(水稻|稻|rice|oryza sativa)$/i]]
   const group=alias.find(([,rx])=>rx.test(species))?.[0]
   const results=[]
   for(const [id,suffix,name,plant,parts,why,limit] of references){
    const at=view.records.findIndex(x=>['模型','综述'].includes(x.type)&&x.url.endsWith(suffix))
    if(at<0)continue
    const source=view.records[at]
    const local=plant===group,common=plant==='通用',part=parts.includes(organ)
    const chem=!!(target&&source.chem?.some(x=>x.toLowerCase()===target.trim().toLowerCase()))
    const sameCrop=id==='season'&&['玉米','水稻','大豆','小麦'].includes(group)
    const basis=[local?(group==='菊花'?'菊花品种参照':'同种机制'):sameCrop?'有作物参数示例':common?'通用框架':'跨物种参照']
    if(part)basis.push('覆盖目标器官')
    if(chem)basis.push('涉及目标成分')
    const score=(local?4:sameCrop?2:common?1:0)+(part?2:0)+(chem?1:0)
    results.push({id,name,plant,source,at:at+1,parts,why,limit,basis,score,local,common,chem,part})
   }
   results.sort((x,y)=>y.score-x.score)
   let top=results.filter(r=>r.score===results[0].score).map(r=>r.id)
   const notes={
    '菊花':[['摘心与摘叶的效果不能合并','摘心同时改变顶端生长和分枝，摘叶主要移除叶面积。用摘心后的花数验证等比例摘叶，会混淆两种处理。',['2024.05.05','04177.x']],['不同年份的样品不能连成一条生长曲线','福白菊花期样品来自 2022 年，苗期材料来自 2023 年。可比较器官成分，不能据此拟合摘叶后的恢复速度。',['20251123']]],
    '大豆':[['不同去叶试验给出的收益方向并不相同','多雨条件下初荚期去掉顶部少量叶片曾观察到增产。另一个试验考察 R4 和 R5 期，较轻的损伤影响较小，重度去叶则可减产。建模时分别保留时期、叶位和强度。',['10081497','70105']]],
    '小麦':[['器官储备贡献和籽粒浓度分开核算','花前储备对灌浆的贡献来自收支推算。籽粒内测出的淀粉浓度只能约束成分，不能单独识别花前储备的贡献。',['erae310','12047074']]],
    '玉米':[['去叶程度可能改变效应方向','高密度试验中移除顶部两片叶可改善冠层光合。不能用固定的去叶比例线性推算产量，需保留密度、叶位和原始叶面积。',['09.015']]],
    '拟南芥':[['萌发与昼夜分配对应不同碳源','储油动员与叶片昼夜光合模型的起点不同。连接时需核实子叶展开、储备余量与光合输入，防止重复计入。',['3192569','0080-1']]],
    '水稻':[['同一穗的含量也可能不同','强弱势粒的糖变化不同。整株收获量不能代替各穗位的分期含量，需按粒重汇总。',['8477532']]]
   }
   const conflicts=(notes[group]||[]).map(([title,detail,ids])=>({title,detail,refs:view.records.filter(x=>!['在线题录','用户摘录'].includes(x.type)&&ids.some(i=>x.url?.includes(i)))}))
   return {results,group,top,conflicts}
 }
 G.TrialReview={metrics,experiment,literature,fmt}
})(globalThis)
