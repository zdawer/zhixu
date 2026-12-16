(function(G){
'use strict'
// Seven independent dimensions: time, dry mass, C, carbohydrate, temperature, energy, photons.
// Every extensive quantity is per ground area. CO2 mass has its own dimension.
const one='1',err=m=>{throw Error(m)},eq=(x,y)=>x.every((v,i)=>Math.abs(v-y[i])<1e-9),add=(x,y,k=1)=>x.map((v,i)=>v+k*y[i]),z=[0,0,0,0,0,0,0,0]
const names=['d','DM','C','G','T','MJ','mol','CO2']
function unit(s){
 if(s===one)return z
 const u=z.slice()
 for(const part of s.split(' ')){
  const [key,p=1]=part.split('^'),i=names.indexOf(key)
  if(i<0||!Number.isFinite(+p))err('无效单位 '+s)
  u[i]+=+p
 }
 return u
}
function read(text,units){
 const seq=[],lex=/(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?|[A-Za-z][A-Za-z0-9_]*|[-+*/^(),]|\s+/y
 if(!text||text.length>650)err('式子缺失或过长')
 for(let i=0;i<text.length;){
  lex.lastIndex=i;const s=lex.exec(text)?.[0];if(!s||seq.length>260)err('不支持的数学符号 '+text.slice(i,16))
  if(s.trim())seq.push(s);i=lex.lastIndex
 }
 const deps=new Set()
 let i=0
 const take=s=>seq[i]===s&&!!(++i),need=s=>{if(!take(s))err('缺少 '+s)}
 const align=(a,b,op)=>{if(!eq(a.u,b.u)&&a.n!==0&&b.n!==0)err('量纲不一致 '+op+' '+text);return a.n===0?b.u:a.u}
 function atom(){
  const s=seq[i++]
  if(!s)err('缺少操作数')
  if(s==='('){const y=sum();need(')');return y}
  if(Number.isFinite(+s))return {u:z,f:()=>+s,n:+s}
  if(take('(')){
   const x=sum()
   if(['max','min'].includes(s)){need(',');const y=sum();need(')');return {u:align(x,y,s),f:d=>Math[s](x.f(d),y.f(d))}}
   if(!['exp','ln','log'].includes(s)||!eq(x.u,z))err('函数或量纲不合要求 '+s)
   need(')');return {u:z,f:d=>(s==='exp'?Math.exp:Math.log)(x.f(d))}
  }
  if(!Object.hasOwn(units,s))err('缺少变量声明 '+s)
  deps.add(s);return {u:unit(units[s]),f:d=>d[s]}
 }
 function unary(){
  if(take('+'))return unary()
  if(take('-')){const x=unary();return {u:x.u,f:d=>-x.f(d)}}
  const x=atom()
  if(!take('^'))return x
  const y=unary()
  if(!eq(y.u,z)||(!eq(x.u,z)&&!Number.isFinite(y.n)))err('指数需要无量纲，变指数的底数也应无量纲')
  return {u:x.u.map(v=>v*(y.n??1)),f:d=>x.f(d)**y.f(d)}
 }
 function chain(next,ops){
  let cur=next()
  while(ops.includes(seq[i])){
   const x=cur,op=seq[i++],y=next()
   if(op==='*')cur={u:add(x.u,y.u),f:d=>x.f(d)*y.f(d)}
   if(op==='/')cur={u:add(x.u,y.u,-1),f:d=>x.f(d)/y.f(d)}
   if(op==='+'||op==='-')cur={u:align(x,y,op),f:op==='+'?d=>x.f(d)+y.f(d):d=>x.f(d)-y.f(d)}
  }
  return cur
 }
 const product=()=>chain(unary,['*','/']),sum=()=>chain(product,['+','-'])
 const x=sum()
 if(i!==seq.length)err('多余符号 '+seq[i])
 return {inputs:[...deps],u:x.u,run:x.f}
}
function compile(def,units){
 const item=read(def.expr,units)
 if(!eq(unit(units[def.out]),item.u))err(def.out+' 输出量纲冲突 '+def.expr)
 return {...def,...item}
}
function enumerate(targets,inputs,defs,limit=256){
 const by=new Map,solutions=[],issues=new Set
 for(const d of defs){if(!by.has(d.out))by.set(d.out,[]);by.get(d.out).push(d)}
 function explore(todo,chosen){
  if(solutions.length>=limit)err('候选过多，请缩小文献范围')
  if(todo.length){
   const [goal,...tail]=todo
   if(inputs.has(goal)||chosen.has(goal))return explore(tail,chosen)
   const providers=by.get(goal)
   if(!providers){issues.add('变量 '+goal+' 缺少来源');return}
   for(const d of providers){
    const n=new Map(chosen);n.set(goal,d)
    explore([...d.inputs,...tail],n)
   }
   return
  }
  const order=[],done=new Set(inputs)
  while(order.length<chosen.size){
   const ready=[...chosen.values()].filter(d=>!done.has(d.out)&&d.inputs.every(i=>done.has(i)))
   if(!ready.length){issues.add('同一步循环依赖 '+[...chosen.keys()].filter(k=>!done.has(k)).join('/'));return}
   for(const d of ready){done.add(d.out);order.push(d)}
  }
  solutions.push(order)
 }
 explore(targets,new Map)
 return {solutions,issues:[...issues]}
}
function evaluate(program,state){
 for(const node of program){
  const v=node.run(state)
  if(!Number.isFinite(v))err('非有限值 '+node.out)
  state[node.out]=v
 }
 return state
}
G.PlantGraph={read,compile,enumerate,evaluate,unit}
})(globalThis)
// @next-script
(function(G){
'use strict'
const tidy=t=>t.replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/[·×]/g,'*').replace(/[[{]/g,'(').replace(/[\]}]/g,')')
const rhs=t=>{if(typeof t!=='string'||!t.includes('='))throw Error('原式不完整');return tidy(t.slice(t.indexOf('=')+1))}
function replace(t,map){
 let s=t
 for(const [k,v] of Object.entries(map).sort((a,b)=>b[0].length-a[0].length))s=s.split(k).join(v)
 return s
}
const same=(p,name)=>p.names?.some(w=>w.toLowerCase()===name.toLowerCase())
const locate=(arr,n)=>arr.find(v=>v.label===n||v.name===n||same(v,n))
function library(db,name){
 const profile=locate(db.plants,name)
 if(!profile)throw Error('缺该物种的证据映射及试验。可加载新的证据与试验文件。')
 const isTransfer=profile.scope!==db.parameterScope
 const set=db.settings
 const papers=db.papers.filter(d=>!d.disabled)
 const get=id=>papers.find(q=>q.id===id),mat=get('mat'),code=get('code'),rice=get('rice'),spa=get('spa'),chi=get('chi'),du=get('du'),ma=get('malek'),th=get(profile.thermo)
 const issues=[],log=[],variables=Object.create(null),units=Object.create(null),defs=[]
 const U='1',R='C d^-1',M='DM d^-1',J='G d^-1',X='DM G^-1'
 const describe=(names,u)=>{for(const n of names.split(' '))units[n]=u}
 describe('T','T');describe('LAI pressure eta','1');describe('rad','MJ d^-1');describe('before cap dt','d')
 describe('leaf stem root pod starch','DM')
 const param=(key,value,unit,doc,loc,raw)=>{
  if(!Number.isFinite(value))throw Error('缺少参数 '+key)
  describe(key,unit);variables[key]=value;log.push({key,value,unit,id:doc?.id||'method',loc,raw})
 }
 const add=(out,unit,expr,role,doc,loc,raw,variant,tag)=>{
  if(units[out]&&units[out]!==unit)throw Error(out+' 输出量纲冲突')
  describe(out,unit)
  defs.push({out,expr,role,id:doc?.id||'method',loc,raw,variant,tag,unit})
 }
 const attempt=(label,fn)=>{
  const len=defs.length
  try{fn()}catch(e){defs.length=len;issues.push(label+' · '+e.message)}
 }
 const need=(ok,label)=>{if(!ok)throw Error('缺少可核对的'+label)}
 const from=(id,k,key,u)=>{const item=id?.parameters.find(p=>p.key===k);need(item,k);param(key,item.value,u,id,item.location,item.raw)}
 const formula=(d,k)=>{const x=d?.formulas?.find(x=>x.key===k);need(x,k+' 原式');return x}
 const stage=(n)=>{need(mat?.eq[n],'发育及分配式 '+n);return mat.eq[n]}
 const cite=(n)=>'式 ('+n+')'
 const mval=(k,key,unit=U)=>{const it=mat?.params[k];need(it,k);param(key,it.value,unit,mat,it.loc,it.raw)}
 const codeval=(k,key,u=U)=>{const it=code?.params[k];need(it,k);param(key,it.value,u,code,it.loc,it.raw)}
 const input=(k,u,v,t)=>param(k,v,u,null,t)
 input('dt','d',set.dt,'按日积分');input('gluc','G C^-1',set.ratios[0]/set.ratios[1],'碳转葡萄糖当量 30/12')
 input('carbon','C CO2^-1',set.ratios[1]/set.ratios[2],'二氧化碳转碳 12/44')
 input('sec','1',set.seconds,'每天秒数，原始衰老速率按秒计')
 input('deg','T',1,'温差单位 1 ℃')
 const link=(out,u,x,why)=>add(out,u,x,'接口',null,why)
 attempt('温度范围',()=>{
  need(th,'物种三基点温度')
  if(th.params){for(const [s,n] of [['b','Tb'],['o','To'],['h','Th']])mval('T_('+s+')',n,'T')}
  else{
   const v=th.raw.match(/base\s*=\s*(-?\d+(?:\.\d+)?)\D+optimum\s*=\s*(-?\d+(?:\.\d+)?)\D+maximum\s*=\s*(-?\d+(?:\.\d+)?)/i)
   need(v,'基点值')
   ;['Tb','To','Th'].forEach((n,i)=>param(n,+v[i+1],'T',th,th.loc,th.raw))
  }
  need(variables.Tb<variables.To&&variables.To<variables.Th,'递增温度区间')
 })
 attempt('积温',()=>{
  const src=stage(4),parts=src.match(/^\S+=\(0 , [^ ]+ ([^ ]+) , [^ ]+ ([^ ]+) , [^ ]+ \)$/)
  need(parts&&src.includes('T_(b)<T_(t)<T_(o)')&&src.includes('T_(o)<T_(t)<T_(h)'),'分段温度式')
  const h=x=>replace(tidy(x),{'T_(t)':'T','T_(b)':'Tb','T_(o)':'To','T_(h)':'Th'}).replace(/\)\(/g,')*(')
  add('rate',U,'max(0,min('+h(parts[1])+','+h(parts[2])+'))/(To-Tb)','物候',mat,cite(4)+' · 峰值归一化',src,'三角热时','thermal')
 })
 if(spa)attempt('非线性温度',()=>{
  const src=spa.eq.find(s=>s.startsWith('f(T)=')),power=spa.eq.find(s=>s.startsWith('α='))
  need(src&&power,'非线性响应式')
  const alias={Tmax:'Th',Topt:'To',T0:'Tb','α':'alpha'}
  add('alpha',U,replace(rhs(power),alias),'物候',spa,'形状指数',power)
  const x=replace(rhs(src.split('if')[0]),alias).replaceAll('2alpha','2*alpha').replaceAll('2(','2*(').replaceAll(')(',')*(')
   .replaceAll('(T-Tb)','((min(Th,max(T,Tb))-Tb)/deg)').replaceAll('(To-Tb)','((To-Tb)/deg)')
  add('rate',U,'max(0,'+x+')','物候',spa,'温度响应 · 仅借用温度项，未含日长',src,'非线性热时','thermal')
 })
 attempt('发育尺度',()=>{
  need(stage(2).includes('DVR')&&stage(3).includes('DVR'),'热时积分关系')
  add('acc','d','before+rate*dt','物候',mat,'式 (2–3) 按日离散',stage(2))
  add('DVS',U,'min(1,'+replace(rhs(stage(1)),{'GDD_(t)':'acc','GDD_(m)':'cap'})+')','物候',mat,cite(1),stage(1))
 })
 // Distinct physical units for PAR in energy and in mol photons prevent accidental mixing.
 const ks=papers.filter(t=>t.scope===profile.label&&Number.isFinite(t.value))
 if(ma&&!isTransfer){
  const pk=ma.parameters.find(p=>p.key==='k')
  if(pk)ks.push({...ma,loc:pk.location,raw:pk.raw,value:pk.value,basis:'绿叶 PAR'})
 }
 ks.forEach((d,i)=>{
  if(!(d.value>0&&d.value<5))return
  param('k'+i,d.value,U,d,d.loc,d.raw)
  add('k',U,'k'+i,'光合',d,d.loc,d.raw,'k '+d.value,'light')
 })
 if(ma)attempt('冠层截光',()=>{
  const x=formula(ma,'APAR'),q=rhs(x.raw),prefix='PAR_(in)*'
  need(q.startsWith(prefix)&&q.includes('gLAI'),'截光比例')
  add('frac',U,q.slice(prefix.length).replaceAll('gLAI','LAI'),'光合',ma,x.location+' · 提取截光项',x.raw)
 })
 if(du)attempt('能量光合',()=>{
  const d=du
  for(const [k,u] of [['Tmin','T'],['Tmax','T'],['Topt','T'],['epsMax','C MJ^-1'],['parFraction',U],['neutralFactor',U]])from(d,k,k,u)
  const x=formula(d,'FT'),y=formula(d,'GPP'),b=formula(d,'APAR')
  add('tempE',U,'max(0,'+replace(rhs(x.raw),{'T_(min)':'Tmin','T_(max)':'Tmax','T_(opt)':'Topt'})+')','光合',d,x.location,x.raw)
  add('energy','MJ d^-1','rad*parFraction','光合',d,'短波辐射转 PAR')
  add('absorbed','MJ d^-1',replace(rhs(b.raw),{FAPAR:'frac',PAR:'energy'}),'光合',d,b.location,b.raw)
  add('potential',R,replace(rhs(y.raw),{APAR:'absorbed','ε_(max)':'epsMax','F_(T)':'tempE','F_(VPD)':'neutralFactor','F_(W)':'neutralFactor'}),'光合',d,y.location+' · 水分和 VPD 修正取中性',y.raw,'能量 LUE','assimilation')
 })
 if(ma)attempt('光子光合',()=>{
  const d=ma,x=formula(d,'Tscalar'),y=formula(d,'GPP'),b=formula(d,'APAR'),z=formula(d,'PAR'),v=formula(d,'Pscalar')
  for(const [k,u] of [['Tmin','T'],['Tmax','T'],['Topt','T'],['eps0','C mol^-1'],['sigmaP',U],['gLAImax',U],['parFactor','mol MJ^-1']])from(d,k,k==='gLAImax'?'mLAImax':'m'+k,u)
  input('sky',U,1,'缺散射光和 VPD，云和水分响应取中性')
  const tf=replace(rhs(x.raw),{'T_(avg)':'T',['-'+variables.mTmin]:'-mTmin',['-'+variables.mTmax]:'-mTmax',['-'+variables.mTopt]:'-mTopt'})
  add('tempM',U,'max(0,'+tf+')','光合',d,x.location,x.raw)
  add('season',U,replace(rhs(v.raw),{'gLAI_(max)':'mLAImax','σ_(Pscalar)':'msigmaP','gLAI':'LAI'}),'光合',d,v.location,v.raw)
  add('photons','mol d^-1',rhs(z.raw).replace('Rg','rad').replace(String(variables.mparFactor),'mparFactor'),'光合',d,z.location,z.raw)
  add('photonAPAR','mol d^-1','photons*frac','光合',d,b.location,b.raw)
  add('potential',R,replace(rhs(y.raw),{'ε_(0)':'meps0','C_(scalar)':'sky','T_(scalar)':'tempM','W_(scalar)':'sky','P_(scalar)':'season',APAR:'photonAPAR'}),'光合',d,y.location+' · 使用雨养参考绿叶峰值',y.raw,'光子 LUE','assimilation')
 })
 link('gpp',R,'potential*eta','在训练段拟合一个统一比例系数')
 attempt('维持呼吸',()=>{
  const raw=formula(chi,'Rm'),rate=rhs(raw.raw)
  need(rate.includes('C_(m)')&&rate.includes('W'),'器官呼吸关系')
  for(const s of ['cmLeaf','cmStemStorage','cmRoot'])from(chi,s,s,'CO2 DM^-1 d^-1')
  for(const [s,u] of [['Q10',U],['Tref','T'],['dT','T']])from(chi,s,s,u)
  const calc=(w,c)=>rate.replace('W','('+w+')*').replace('C_(m)',c)
  add('baseResp','CO2 d^-1',[calc('leaf','cmLeaf'),calc('root','cmRoot'),calc('stem+pod+starch','cmStemStorage')].join('+'),'呼吸',chi,raw.location+' / 表 2 · 豆科',raw.raw)
  add('rm',R,'baseResp*carbon*Q10^((T-Tref)/dT)','呼吸',chi,'Q₁₀ 定义 · 日均气温代替组织温度')
 })

 attempt('分配曲线',()=>{
  const alias={'P_(root)':'root0','DVS_(m)':'mature','DVS_(leaf1)':'lx','DVS_(leaf2)':'ly','P_(leaf0)':'L0','P_(leaf1)':'L1','P_(leaf2)':'L2','DVS_(pod1)':'px','DVS_(pod2)':'py','DVS_(deadleaf1)':'onset','P_(deadleaf2)':'lossMax'}
  for(const [k,v] of Object.entries(alias))if(v!=='root0')mval(k,v==='px'?'pxTable':v)
  codeval('RTY','root0');codeval('PNCLX1','pxArchive');codeval('hDVS','releaseAt')
  mval('DVS_(f)','flowerAt')
  add('px',U,'pxTable','分配',mat,'表 2 · 结荚分配起点',null,'论文起点','partition')
  add('px',U,'pxArchive','分配',code,'参数文件 PNCLX1',null,'归档起点','partition')
  const branch=(n)=>stage(n).split('=(')[1]?.split(' , if ').slice(0,-1).map((v,i)=>replace(tidy(i?v.split(' ').at(-1):v),alias).replace(/([A-Za-z0-9)])\(/g,'$1*('))
  const shoot=branch(25),leaf=branch(26),pod=branch(27)
  need(shoot.length===3&&leaf.length===3&&pod.length===3&&variables.mature===1&&variables.L2===0,'物候分段和端点值')
  add('ps',U,shoot[1],'分配',mat,cite(25)+' · 端点取连续极限',stage(25))
  add('pl',U,'max(0,min('+leaf[0]+','+leaf[1]+'))','分配',mat,cite(26)+' · 取上升段与下降段的较小值',stage(26))
  add('pp',U,'min(1,max(0,'+pod[1]+'))','分配',mat,cite(27),stage(27))
  const time=+code.lines.find(x=>x.raw.includes('LSTT ='))?.raw.split('=')[1].trim().replace(/D0/,'')
  param('mobilDays',time,'d',code,'LSTT · 淀粉动员时长')
  const loss=replace(rhs(stage(29)),alias).replace('lossMax(','lossMax*(')
  add('death',U,'max(0,'+loss+')*sec','器官',mat,cite(29)+' · 每日损失比例',stage(29))
  need(stage(28).includes('W_(leaf)+W_(glu)'),'叶片损失项')
  add('shed','DM','min(leaf,leaf*death)','器官',mat,cite(28)+' · 日末游离糖按零处理',stage(28))
 })
 attempt('糖与淀粉',()=>{
  mval('F_(glu-starch)','cRes',X)
  mval('f_(starch)','reservePart')
  need(code.lines.some(l=>l.raw.includes('WSR')&&l.raw.includes('LSTT')),'淀粉动员')
  add('mobil',M,'starch*pressure/mobilDays','分配',code,'SUB_CROP.f90 · 达释放期后按储量动员',code.lines.find(l=>l.raw.includes('WSR')).raw)
  link('net',J,'(gpp-rm)*gluc+mobil/cRes','统一为葡萄糖当量，减一次维持呼吸')
  link('pool',J,'max(0,net)','仅正余额用于生长。负余额另记呼吸缺口')
 })
 attempt('器官生长',()=>{
  for(const [k,key] of [['leaf','cL'],['stem','cS'],['pod','cP'],['root','cR']])mval('F_(glu-'+k+')',key,X)
  const map={'G_(glu)':'pool','P_(shoot)':'ps','P_(leaf)':'pl','P_(pod)':'pp','F_(glu-leaf)':'cL','F_(glu-stem)':'cS','F_(glu-root)':'cR','F_(glu-pod)':'cP','F_(glu-starch)':'cRes','f_(starch)':'reservePart',
   'G_(p,glu)':'pool','P_(r,sh)':'ps','P_(r,lef)':'pl','P_(r,pnc)':'pp','C_(glu,stm)':'cS','C_(glu,stc)':'cRes','f_(stc)':'reservePart'}
  const growth=s=>replace(rhs(s),map).replace(/(pool|ps|pl|pp|\)|reservePart)(?=ps|pl|pp|\(|c[LSPR]|cRes|reservePart)/g,'$1*')
  for(const [i,out] of [[20,'addLeaf'],[22,'addPod'],[23,'addRoot']])add(out,M,growth(stage(i)),'器官',mat,cite(i),stage(i))
  for(const [i,out,num] of [[21,'addStem',123],[24,'addStarch',126]]){
   add(out,M,growth(stage(i)),'器官',mat,cite(i)+' · 原刊',stage(i),'原刊','stemSource')
   if(rice?.eq[num]&&code?.lines.some(l=>/CAGSS\s*-\s*CAGLF\s*-\s*CAGSO/.test(l.raw)))add(out,M,growth(rice.eq[num]),'器官',rice,cite(num)+' · 穗映射为荚，作者归档 L728 交叉核对',rice.eq[num],'守恒','stemSource')
  }
 })
 // Additional blocks are ordinary constrained expressions with a declared output and unit.
 for(const d of (db.extras||[]).slice(0,18))if(get(d.id)&&(!d.scope||d.scope===profile.label)){
   if(!/^[a-zA-Z][a-zA-Z0-9_]{0,30}$/.test(d.out)||typeof d.expr!=='string')continue
   if(!Object.hasOwn(units,d.out))describe(d.out,d.unit)
   defs.push({...d,variant:d.variant||'导入关系',tag:d.tag||d.out})
 }
 const compiled=[]
 for(const d of defs){
  try{compiled.push(G.PlantGraph.compile(d,units))}catch(e){issues.push(d.out+' · '+e.message)}
 }
 const goals=['addLeaf','addStem','addPod','addRoot','addStarch','shed','mobil']
 const inputs=new Set([...Object.keys(variables),'T','LAI','eta','rad','before','cap','pressure','leaf','stem','root','pod','starch'])
 const result=G.PlantGraph.enumerate(goals,inputs,compiled)
 return {profile,isTransfer,variables,units,log,issues:[...issues,...result.issues],solutions:result.solutions,defs}
}
G.AssemblyLibrary={library,locate}
})(globalThis)
// @next-script
(function(G){
'use strict'
const {evaluate}=G.PlantGraph
const mean=a=>a.reduce((v,t)=>v+t,0)/a.length,rmse=vs=>vs.length?Math.sqrt(mean(vs.map(v=>v*v))):null
const check=(v,msg)=>{if(!v)throw Error(msg)}
const organs=['shoot','leaf','stem','fruit']
const avg=d=>(d.tmin+d.tmax)/2
function prepare(trial,minRows=6){
 const {days,obs,phenology}=trial
 check(days?.length&&days.length<=1000&&days.every((w,i)=>w.day===i&&[w.tmin,w.tmax,w.rad].every(Number.isFinite)&&w.rad>=0&&w.tmin<=w.tmax),'天气缺失、日序断开或输入无效')
 check(obs.length<=600&&obs.every((o,i)=>Number.isInteger(o.day)&&o.day>=0&&o.day<days.length&&(!i||obs[i-1].day<o.day)&&organs.concat('lai').every(k=>o[k]==null||(Number.isFinite(o[k])&&o[k]>=0))),'观测日序或单位异常')
 const cover=obs.filter(o=>Number.isFinite(o.lai))
 check(cover.length>=2&&Number.isInteger(phenology.maturity)&&phenology.maturity<days.length,'缺少叶面积序列或成熟记录')
 const end=Math.min(cover.at(-1).day,phenology.maturity)
 const rows=obs.filter(o=>o.day<=end&&o.day>=cover[0].day&&Number.isFinite(o.shoot))
 check(rows.length>=minRows,'成熟前没有足够的有叶面积覆盖的干重日期')
 const a=rows[0]
 check([a.leaf,a.stem].every(Number.isFinite)&&a.shoot>0,'首日缺少器官干重')
 const lai=[]
 for(let i=1;i<cover.length;i++){
  const l=cover[i-1],r=cover[i]
  for(let d=l.day;d<=r.day;d++)lai[d]=l.lai+(r.lai-l.lai)*(d-l.day)/(r.day-l.day)
 }
 return {trial,days,rows,a,lai,last:rows.at(-1).day}
}
function closure(program,key){
 const needed=new Set([key])
 for(const d of [...program].reverse())if(needed.has(d.out))for(const s of d.inputs)needed.add(s)
 return program.filter(d=>needed.has(d.out))
}
function checkStructure(p,v){
 const subset=p.filter(d=>!['rate','DVS','acc','pool','net','potential','gpp','mobil','death','shed','tempM','tempE','rm','baseResp','frac','k'].includes(d.out)&&['分配','器官'].includes(d.role))
 for(let i=0;i<=100;i++){
  const d=evaluate(subset,{...v,pool:1,DVS:i/100})
  const shares=[d.addRoot/d.cR,d.addLeaf/d.cL,d.addPod/d.cP,d.addStarch/d.cRes,d.addStem/d.cS]
  if(shares.some(x=>!Number.isFinite(x)||x< -1e-8))throw Error('DVS '+(i/100).toFixed(2)+' 出现负分配或未定义的分配')
  if(Math.abs(shares.reduce((x,y)=>x+y)-1)>1e-8)throw Error('DVS '+(i/100).toFixed(2)+' 糖分配合计为 '+shares.reduce((x,y)=>x+y).toFixed(4))
 }
}
function heat(p,v,field){
 const heatStep=closure(p,'acc'),d={...v,before:0},daily=[]
 for(const w of field.days){
  d.T=avg(w);evaluate(heatStep,d)
  check(d.acc>=d.before&&Number.isFinite(d.acc),'发育进程倒退')
  daily.push(d.acc);d.before=d.acc
 }
 return daily
}
function simulate(p,v,f,cap,eta,cfrac,accum){
 const {days,rows,lai,a,last}=f,d={...v,eta,cap}
 const dt=v.dt, start=a.day
 check(cap>0&&cfrac>0&&cfrac<1&&dt===1,'检查碳分数、成熟热时或步长')
 const ps0=evaluate(closure(p,'ps'),{...d,before:accum[start-1]||0,T:avg(days[start])}).ps
 check(ps0>0&&ps0<=1,'初始地上比例不合法')
 let leaf=a.leaf,stem=a.stem,pod=a.fruit??Math.max(0,a.shoot-leaf-stem),starch=0,root=(leaf+stem+pod)*(1-ps0)/ps0
 const mass=()=>cfrac*(leaf+stem+pod+root)+starch/v.cRes/v.gluc
 const series=[{day:start,lai:lai[start],shoot:leaf+stem+pod,leaf,stem,fruit:pod,root,starch,DVS:Math.min(1,accum[start]/cap),carbon:mass()}]
 let maxErr=0,unmet=0,netCarbon=0,maintenance=0,conversionCost=0,litter=0
 for(let i=start+1;i<=last;i++){
  const w=days[i],prev=series.at(-1),initial=mass()
  d.T=avg(w);d.rad=w.rad;d.before=accum[i-1];d.pressure=Number(prev.DVS>=d.releaseAt)
  d.leaf=leaf;d.stem=stem;d.root=root;d.pod=pod;d.starch=starch;d.LAI=lai[i]
  evaluate(p,d)
  check(d.frac>=0&&d.frac<=1&&d.gpp>=0&&d.rm>=0&&d.DVS>=prev.DVS-1e-9&&d.DVS<=1,'截光、呼吸或发育范围异常')
  const portions=[d.addLeaf/d.cL,d.addStem/d.cS,d.addRoot/d.cR,d.addPod/d.cP,d.addStarch/d.cRes]
  check(portions.every(v=>v>=-1e-10)&&Math.abs(portions.reduce((x,y)=>x+y)-d.pool)<1e-7,'当日分配冲突')
  const loss=d.shed*cfrac,respDeficit=Math.max(0,-d.net/d.gluc)
  const paid=d.rm-respDeficit,growth=portions.slice(0,4).reduce((x,y)=>x+y,0)/v.gluc-(d.addLeaf+d.addStem+d.addPod+d.addRoot)*cfrac
  check(growth>=-1e-9&&paid>=-1e-9,'碳当量与干物质转换冲突')
  leaf+=dt*d.addLeaf-d.shed;stem+=dt*d.addStem;root+=dt*d.addRoot;pod+=dt*d.addPod;starch+=dt*(d.addStarch-d.mobil)
  check([leaf,stem,root,pod,starch].every(x=>Number.isFinite(x)&&x>=-1e-8),'器官干重范围异常')
  const error=mass()-initial-dt*(d.gpp-paid-growth)+loss
  maxErr=Math.max(maxErr,Math.abs(error));unmet+=dt*respDeficit
  check(maxErr<1e-7,'碳收支未闭合')
  netCarbon+=dt*d.gpp;maintenance+=dt*paid;conversionCost+=dt*growth;litter+=loss
  series.push({day:i,DVS:d.DVS,lai:d.LAI,rad:d.rad,T:d.T,frac:d.frac,gpp:d.gpp,rm:paid,demand:d.rm,unmet:respDeficit,growth,litter:loss,carbon:mass(),error,root,leaf,stem:stem+starch,structuralStem:stem,starch,fruit:pod,shoot:leaf+stem+starch+pod,
   allocation:{leaf:portions[0],stem:portions[1],root:portions[2],fruit:portions[3],starch:portions[4]},gain:{leaf:d.addLeaf,stem:d.addStem,fruit:d.addPod,root:d.addRoot,starch:d.addStarch}})
 }
 const flowering=accum.findIndex(vv=>vv/cap>=v.flowerAt),maturity=accum.findIndex(vv=>vv/cap>=1)
 return {series,flowering,maturity,maxErr,unmet,netCarbon,maintenance,conversionCost,litter,measured:rows,anchor:start}
}
function assess(result,data){
 const delta=k=>data.filter(o=>Number.isFinite(o[k])).map(o=>result.series[o.day-result.anchor][k]-o[k])
 const errors=Object.fromEntries(organs.map(k=>[k,rmse(delta(k))]))
 const components=[...delta('leaf'),...delta('stem'),...delta('fruit')]
 check(components.length&&Number.isFinite(errors.shoot),'干重验证点不足')
 const organ=rmse(components)
 return {...errors,organ,score:Math.sqrt((errors.shoot**2+organ**2)/2),days:data.length,points:components.length}
}
function run(db,trials,name,calOnly=false){
 const lib=G.AssemblyLibrary.library(db,name)
 const {profile,variables:v,log,issues}=lib
 const pairs=trials.filter(x=>profile.names.some(n=>[x.name,...x.names].some(k=>k.toLowerCase()===n.toLowerCase())))
 const first=pairs[0],second=pairs[1]
 const base={name:profile.label,transfer:lib.isTransfer,first,second,issues,log,generated:lib.solutions.length}
 if(!first||!second||first.id===second.id)return {...base,issues:[...issues,'缺少两个独立试验。请导入筛选试验及留出试验。']}
 const f=prepare(first)
 const rest=f.rows.slice(1),cut=Math.floor(rest.length*2/3),train=rest.slice(0,cut),val=rest.slice(cut)
 const scoreList=[],programs=new Map(),rejects={},syms=(p)=>Object.fromEntries(p.filter(z=>z.tag).map(t=>[t.tag,t.variant]))
 const [lo,hi,step]=db.settings.scale
 check(lo>0&&hi>=lo&&step>0&&(hi-lo)/step<=75,'校准范围无效')
 for(const [i,p] of lib.solutions.entries()){
  const id='M'+String(i+1).padStart(3,'0')
  try{
   checkStructure(p,v)
   const heat1=heat(p,v,f),cap=heat1[first.phenology.maturity]
   let selected
   for(let j=0;j<=Math.round((hi-lo)/step);j++){
    const eta=+(lo+step*j).toFixed(6)
    const result=simulate(p,v,{...f,last:train.at(-1).day},cap,eta,db.settings.dryCarbon,heat1)
    const calibration=assess(result,train)
    if(!selected||calibration.score<selected.calibration.score)selected={eta,calibration}
   }
   const complete=simulate(p,v,f,cap,selected.eta,db.settings.dryCarbon,heat1)
   const validation=assess(complete,val)
   const sources=[...new Set([...p.map(d=>d.id),profile.thermo,'code'])].filter(id=>id!=='method')
   scoreList.push({id,...selected,validation,cap,sources,tags:syms(p),maxErr:complete.maxErr,unmet:complete.unmet})
   programs.set(id,p)
  }catch(e){const r=rejects[e.message]??={count:0,example:id};r.count++}
 }
 scoreList.sort((x,y)=>x.validation.score-y.validation.score||x.id.localeCompare(y.id))
 const out={...base,rejects,models:scoreList,train:train.map(o=>o.day),val:val.map(o=>o.day)}
 if(calOnly||!scoreList.length)return out
 // Do not touch held-out outcome data until the selected structure and both calibrated values are frozen.
 const best=scoreList[0],p=programs.get(best.id)
 const locked=f0=>simulate(p,v,f0,best.cap,best.eta,db.settings.dryCarbon,heat(p,v,f0))
 const development=locked(f),holdout=prepare(second),external=locked(holdout)
 const learned=assess(external,holdout.rows.slice(1))
 const used=new Set(p.flatMap(d=>d.inputs))
 for(const s of ['releaseAt','flowerAt','gluc','cRes'])used.add(s)
 const chosen=log.filter(row=>used.has(row.key))
 const bundle=p.map(({run,u,...r})=>r)
 return {...out,top:best.id,bundle,development,external,test:learned,params:chosen}
}
function study(db,trials,name){
 const a=run(db,trials,name)
 if(!a.top)return a
 const champion=a.models[0]
 a.evidence=db.papers.filter(d=>!d.disabled)
 a.settings=db.settings
 const group=Object.fromEntries(a.evidence.map(d=>[d.id,d]))
 a.selectedEvidence=champion.sources.map(id=>group[id]).filter(Boolean)
 const reasons=[]
 if(a.transfer){
   reasons.push('跨物种试算。保留目标作物温度与截光系数，大豆分配、衰老及部分光合参数按假设借用。总辐射系数代理 PAR。')
   const donor=G.AssemblyLibrary.locate(db.plants,db.parameterScope)
   if(donor){
    try{
     const origin=run(db,trials,donor.label)
     if(origin.top){
      const fixed=G.AssemblyLibrary.library(db,donor.label)
      const w=origin.models[0],target=prepare(a.second)
      const prog=fixed.solutions[+w.id.slice(1)-1]
      const x=simulate(prog,fixed.variables,target,w.cap,w.eta,db.settings.dryCarbon,heat(prog,fixed.variables,target))
      a.frozen={from:donor.label,id:w.id,eta:w.eta,cap:w.cap,test:assess(x,target.rows.slice(1)),unmet:x.unmet}
     }
    }catch(ex){a.issues.push('整套参数迁移无法执行 · '+ex.message)}
   }
 }
 if(a.models[1]&&a.models[1].validation.score<=1.01*champion.validation.score)reasons.push('前两名验证分数相差不足 1%，先并列看待。表中按未舍入分数列出顺序。')
 if(a.external.unmet>1e-8)reasons.push('留出期有维持呼吸需求未满足。负余额单列，未从结构性干物质继续扣款。')
 a.warnings=reasons
 return a
}
G.Weave={run,prepare,simulate,assess,study,heat,checkStructure}
})(globalThis)
// @next-script
(function(G){
'use strict'
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const n=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):'—'
const link=(href,t)=>/^https:\/\/[^<>"\s]+$/i.test(href)?`<a href="${esc(href)}" rel="noreferrer" target="_blank">${esc(t)} ↗</a>`:esc(t)
const table=(head,rows)=>`<div class="wv-table"><table><thead><tr>${head.map(t=>'<th>'+esc(t)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const fold=(title,info,body,open='')=>`<details class="wv-fold" ${open}><summary>${esc(title)}<span>${esc(info)}</span></summary><div class="wv-content">${body}</div></details>`
const fields={shoot:'地上部',leaf:'叶',stem:'茎',fruit:'荚',root:'根'}
function plot(r,key){
 const list=r.series,obs=key==='root'?[]:r.measured.filter(o=>Number.isFinite(o[key]))
 const raw=[...list,...obs].map(t=>t[key]),hi=Math.max(1,...raw),s=10**Math.floor(Math.log10(hi/4)),dy=Math.ceil(hi*1.05/4/s)*s
 const start=r.anchor,stop=list.at(-1).day,X=d=>52+590*(d-start)/(stop-start),Y=v=>200-178*v/(dy*4)
 const label=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" font-size="12" text-anchor="${align}" fill="#67796e">${t}</text>`
 let grid=''
 for(let i=0;i<=4;i++)grid+=`<path d="M52 ${Y(i*dy)}H642" stroke="#dbe5de" stroke-dasharray="4 5"/>`+label(42,Y(i*dy)+4,+n(i*dy,2),'end')
 for(let i=0;i<=5;i++){const d=Math.round(start+i*(stop-start)/5);grid+=label(X(d),222,d)}
 const points=list.map(o=>n(X(o.day))+','+n(Y(o[key]))).join(' ')
 const dots=obs.map(o=>`<circle cx="${X(o.day)}" cy="${Y(o[key])}" r="3.7" fill="${o.day===start?'#afc2b2':'#ad7436'}" stroke="white" stroke-width="1.2"><title>第 ${o.day} 天 · ${n(o[key])} g/m²</title></circle>`).join('')
 return `<svg viewBox="0 0 665 236" role="img" aria-label="${fields[key]}干重曲线"><defs><linearGradient id="shadeW" x2="0" y2="1"><stop stop-color="#399577" stop-opacity=".19"/><stop offset="100%" stop-color="#399577" stop-opacity="0"/></linearGradient></defs>${grid}<polygon points="52,200 ${points} 642,200" fill="url(#shadeW)"/><polyline points="${points}" stroke="#137056" stroke-width="3.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`
}
const tags=m=>[m.tags.thermal,m.tags.assimilation,m.tags.light,m.tags.partition].join(' · ')
function content(a){
 if(!a.top)return `<div class="wv-note"><h3>本轮未形成完整模型</h3><p>${esc(a.issues.join('　')||'候选未通过分配与数值检查。')}</p>${Object.keys(a.rejects||{}).slice(0,4).map(z=>'<p>'+esc(z)+'</p>').join('')}</div>`
 const w=a.models[0],q=a.external,t=a.test,E=q.measured.at(-1),last=q.series.at(-1)
 const paper=id=>a.evidence.find(v=>v.id===id),src=id=>paper(id)?link(paper(id).url,id):'工作台'
 const subtitle=[a.first,a.second].map(v=>v.title.split(' · ').slice(1,3).join(' / ')).join('　→　')
 const note=`<div class="wv-caption"><b>${a.transfer?'跨物种迁移':'留出试验'}　</b>${esc(subtitle)}　·　${t.days} 个评估日，首日只作初始化</div>`
 const roles=['物候','光合','呼吸','分配','器官']
 const steps=[w.tags.thermal,w.tags.assimilation+' / '+w.tags.light,'器官维持 · Q₁₀',w.tags.partition,'根 · 茎 · 叶 · 荚']
 const display=`<div class="wv-intro"><div><h2>${esc(a.name)} <i>${esc(a.first.names.find(v=>/^[A-Z][a-z]+ [a-z]+$/.test(v)))}</i></h2>${note}</div><div class="wv-figures"><b>${a.generated}</b> 组装　 /　<b>${a.models.length}</b> 通过　 /　<b>${w.sources.length}</b> 项首选来源</div></div>
 <div class="wv-path">${steps.map((t,i)=>`<button data-jump="${i}"><span>0${i+1}　${['物候发育','冠层光合','呼吸消耗','碳分配','器官生长'][i]}</span><b>${esc(t)}</b></button>`).join('')}</div>
 <div class="wv-result"><div class="wv-choice"><div>验证段首选　${w.id}</div><h3>${esc(w.tags.thermal)}<br>${esc(w.tags.assimilation)}</h3><p>${esc(w.tags.light)}　·　${esc(w.tags.partition)}<br>训练系数 η = ${n(w.eta)}　·　验证分数 ${n(w.validation.score)}</p><small>留出试验 · 地上干重 RMSE</small><strong>${n(t.shoot)} <small>g/m²</small></strong></div>
 <div class="wv-chart"><div class="wv-flex"><b>器官干重</b><div class="wv-tabs">${Object.entries(fields).map(([k,v])=>`<button data-tissue="${k}" class="${k==='shoot'?'on':''}">${v}</button>`).join('')}</div></div>
 <div class="wv-caption" data-legend>—　模型　　　 <span style="color:#a36d2f">●　观测</span>　　 播种后天数 / g/m²</div>
 <div data-graph>${plot(q,'shoot')}</div></div></div>
 <div class="wv-insight"><b>第 ${E.day} 天</b>　地上干重计算 ${n(last.shoot,1)}，实测 ${n(E.shoot,1)} g/m²。荚干重计算 ${n(last.fruit,1)}，实测 ${n(E.fruit,1)} g/m²。${a.transfer?'器官误差可能相互抵消，不能据总量判断荚产量。':'当天的荚干重包含荚壳和种子。'}<br>${esc(a.warnings.join(' '))}</div>`
 const ranks=table(['候选','物候','光合','截光','分配起点','η','训练分数','验证地上','验证器官','验证分数'],a.models.map(m=>[m.id,m.tags.thermal,m.tags.assimilation,m.tags.light,m.tags.partition,n(m.eta),n(m.calibration.score),n(m.validation.shoot),n(m.validation.organ),n(m.validation.score)]))
 const compare=`<p>${esc(a.first.title)}。首日用实测器官量初始化。训练用第 ${a.train.join('、')} 天，验证用第 ${a.val.join('、')} 天，单位 g/m²。只在训练段搜索 η，验证分数最小者锁定，第二组试验不参与选型。</p>
 <pre>分数 = √[(地上干重 RMSE² + 器官合并 RMSE²) / 2]</pre>
 <p>器官合并误差覆盖所有非缺测的叶、茎、荚观测值。η 为光合总量校准系数，可吸收未模拟因素的影响。两项权重相等是本版研究设定，不代表预测置信度。</p>${ranks}
 <p>${a.models[1]?'前两名验证分数差 '+n(a.models[1].validation.score-w.validation.score,4)+' g/m²。':''}同一参数集的多个组合相互关联。</p>`
 const matchTest=`<p>${esc(a.second.title)}。保留首选结构与所有拟合参数，用第二组试验的天气、首日器官观测及同期 LAI 驱动。根干重由初始分配关系反推。干重评估到实测成熟日之前最后一个有效采样日，缺少实测的器官不计分。</p>
 ${table(['比较','地上','叶','茎','荚','器官合并','综合分数'],[['本物种组装',t.shoot,t.leaf,t.stem,t.fruit,t.organ,t.score],...(a.frozen?[['整套沿用'+a.frozen.from,a.frozen.test.shoot,a.frozen.test.leaf,a.frozen.test.stem,a.frozen.test.fruit,a.frozen.test.organ,a.frozen.test.score]]:[])].map(row=>row.map((z,i)=>i?n(z):z)))}
 <p>以上为 RMSE 或综合分数，单位 g/m²。根无独立实测。${a.frozen?'整套迁移对照冻结了大豆首选的结构、物种参数、成熟热量和 η。两行共用鹰嘴豆留出试验的初始观测、气象及叶面积。':''}</p>
 ${table(['物候事件','模拟日','观测日','偏差（天）'],[['开花',q.flowering,a.second.phenology.flower],['成熟',q.maturity,a.second.phenology.maturity]].map(([k,v,x])=>[k,v<0?'天气期内未达到':v,x,v<0?'—':v-x]))}
 <p>${esc(a.second.note)}</p>
 ${table(['天数','地上实测','地上模拟','叶实测','叶模拟','茎实测','茎模拟','荚实测','荚模拟','根模拟'],q.measured.map(o=>{const r=q.series[o.day-q.anchor];return [o.day,...['shoot','leaf','stem','fruit'].flatMap(k=>[n(o[k],1),n(r[k],1)]),n(r.root,1)]}))}`
 const eqs=roles.concat('接口').map((role,i)=>{
  const steps=a.bundle.filter(r=>r.role===role)
  return `<details class="wv-sub" id="weaveStep${i}"><summary>${role}　·　${steps.length} 项关系</summary>${steps.map(r=>`<article><div>${src(r.id)}　${esc(r.loc)}　·　${esc(r.unit)}</div><pre>${esc(r.out+' = '+r.expr)}</pre>${r.raw?'<div class="wv-caption">原文转写　'+esc(r.raw)+'</div>':''}</article>`).join('')}</details>`
 }).join('')
 const evidence=`<p>从器官增量与衰老损失反查输入，按变量和单位匹配，排除同一步内的环。每个方程显示实际执行的表达式，参数取自论文表格、作者归档或明确标出的计算约定。</p>
 ${eqs}<p>量纲简写中 DM 表示干物质，C 表示碳，G 表示葡萄糖当量，T 表示温度，d 表示天，mol 表示光子物质的量。各总量均按单位地面积计算。</p>
 ${fold('首选参数与来源',a.params.length+' 项',table(['符号','参数','使用单位','来源','位置','取值依据'],a.params.map(x=>[x.key,x.value,x.unit,x.id,x.loc,x.raw??'—'])))}
 <p>下方列出保留的来源。式子在上方标有来源编号，首选外的文献可提供替代结构或参数。</p>
 <ol>${a.evidence.map(p=>`<li>${w.sources.includes(p.id)?'<b>首选　</b>':''}${esc(p.id)}　${link(p.url,p.title)}</li>`).join('')}</ol>`
 const balance=`<p>${src('mat')} 原文式 21、24 使用叶份额减荚份额，早期不能完整分配，后期可能为负。${src('code')} 的 SUB_CROP.f90 第 728 行取地上剩余量，${src('rice')} 式 123、126 提供相同结构。采用后一组表达式并将穗映射为荚。程序在 101 个发育阶段网格点和逐日计算时检查分配。</p>
 ${table(['不通过原因','组合数','首个编号'],Object.entries(a.rejects).map(([k,v])=>[k,v.count,v.example]))}
 <p>器官干重碳分数按 ${n(a.settings.dryCarbon)} 作统一假设，淀粉按葡萄糖转换关系计碳。生长转换消耗由各器官投入糖量与新增组织碳量之差计算。闭合是记账结果，实测碳通量仍待核对。</p>
 <pre>碳库变化 = 总固定碳 − 已支付维持呼吸 − 生长转换消耗 − 落叶带出碳</pre>
 ${table(['留出期合计（g C/m²）','固定碳','支付维持','生长转换','落叶','未满足需求','最大日残差'],[['从首日观测后计算',n(q.netCarbon),n(q.maintenance),n(q.conversionCost),n(q.litter),n(q.unmet),q.maxErr.toExponential(2)]])}
 <p>维持呼吸按日干重基准解释，日均气温代理器官温度。缺少散射和水分限制数据时将修正因子设为 1。用实测叶面积指数线性插值代理绿色 LAI，未另行预测叶面积。首日淀粉设为零，后续储备并入茎干重。第一组试验的实测成熟日确定归一化热量上限 ${n(w.cap)} 天。试验间迁移依赖上述假设。</p>
 ${[a.first,a.second].map(d=>'<p>'+esc(d.title)+'<br>'+d.source.map(h=>link(h,h.split('/').pop())).join('　')+'</p>').join('')}
 <p>${esc(a.issues.join('　'))}</p>`
 return display+'<div class="wv-stack">'+fold('候选模型比较',a.models.length+' 组通过检查',compare)+fold('跨试验检验','器官误差与物候日期',matchTest)+fold('论文方程与参数',a.bundle.length+' 项关系',evidence)+fold('守恒检查与适用范围',(a.generated-a.models.length)+' 组淘汰',balance)+'</div>'
}
function bind(root,a){
 if(!a.top)return
 root.querySelectorAll('[data-tissue]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.tissue
  root.querySelectorAll('[data-tissue]').forEach(v=>v.classList.toggle('on',v===b))
  root.querySelector('[data-graph]').innerHTML=plot(a.external,k)
  root.querySelector('[data-legend]').textContent='—　模型　　'+(k==='root'?'根无独立观测':'●　观测')+'　　 播种后天数 / g/m²'
 })
 root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  const section=root.querySelector('#weaveStep'+b.dataset.jump)
  section.closest('.wv-fold').open=true;section.open=true;section.scrollIntoView({block:'start',behavior:'smooth'})
 })
}
G.WeaveView={content,bind,esc,link,n,fold,table}
})(globalThis)
// @next-script
(function(G){
const {esc,content}=G.WeaveView
function report(a,css,ui){
 const safe=t=>t.replace(/<\/script/ig,'<\\/script')
 const data=JSON.stringify({top:a.top,external:a.external})
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>植序 · ${esc(a.name)}跨论文组装报告</title><style>${css}</style></head>
 <body class="wv-print"><main class="wv"><div class="wv-overline">植序　／　跨论文组装研究　　1.7</div><h1>${esc(a.name)}的器官生长与碳分配</h1>
 <p class="wv-caption">按文献关系组装，第一组试验估参和排序，第二组更换年份与品种检验。植株首日器官干重和生长季叶面积指数来自实测，结果适用于条件重建。单击下方过程查看原式和来源。</p>
 ${content(a)}<p class="wv-caption">植序 · 本地研究报告　　误差与干重单位 g/m²，碳通量单位 g C/m²/d。仅供科研复核。</p></main>
 <script>${safe(ui)}\nWeaveView.bind(document.querySelector('.wv'),${safe(data)})<\/script></body></html>`
}
const quoted=v=>{let s=String(v??'');if(typeof v==='string'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
const csv=rows=>'\uFEFF'+rows.map(row=>row.map(quoted).join(',')).join('\r\n')
const ranking=a=>csv([['作物','候选','温度响应','光合关系','消光系数','分配','成熟归一热时','拟合比例η','训练分数','验证地上RMSE','验证叶RMSE','验证茎RMSE','验证荚RMSE','验证器官RMSE','验证综合分数','锁定首选','留出地上RMSE','留出器官RMSE','留出综合分数','来源'],...a.models.map((m,i)=>[a.name,m.id,m.tags.thermal,m.tags.assimilation,m.tags.light,m.tags.partition,m.cap,m.eta,m.calibration.score,...['shoot','leaf','stem','fruit','organ','score'].map(k=>m.validation[k]),i?'':'是',...['shoot','organ','score'].map(k=>i?null:a.test[k]),m.sources.join(' / ')])])
const daily=a=>csv([['试验','阶段','播种后天数','发育进度','叶面积指数','日均温','日辐射','截光比例','总固定碳','需求维持呼吸','已付维持呼吸','未满足呼吸','转换消耗','落叶碳','碳库','收支残差','根干重','叶干重','茎干重含淀粉','淀粉','荚干重','地上干重','观测叶','观测茎','观测荚','观测地上','分给根的糖','分给叶的糖','分给茎的糖','分给荚的糖','分给淀粉的糖'],...[a.development,a.external].flatMap((r,i)=>r.series.map((o,j)=>{
 const b=r.measured.find(v=>v.day===o.day)
 return [i?a.second.id:a.first.id,!j?'初始化':i?'留出':o.day<=a.train.at(-1)?'训练':'验证',...['day','DVS','lai','T','rad','frac','gpp','demand','rm','unmet','growth','litter','carbon','error','root','leaf','stem','starch','fruit','shoot'].map(k=>o[k]),...['leaf','stem','fruit','shoot'].map(k=>b?.[k]),...['root','leaf','stem','fruit','starch'].map(k=>o.allocation?.[k])]
}))])
const trace=a=>csv([['类型','过程','变量','量纲','计算式或值','直接输入','来源','位置','原文摘取或转写','链接'],...[...a.bundle,...a.params].map(d=>[d.expr?'关系':'参数',d.role,d.out||d.key,d.unit,d.expr||d.value,d.inputs?.join(', '),d.id,d.loc,d.raw,a.evidence.find(q=>q.id===d.id)?.url])])
G.WeaveExport={report,ranking,daily,trace}
})(globalThis)
// @next-script
(function(G){
'use strict'
const $=id=>document.getElementById(id),{esc,content,bind}=G.WeaveView
let input=structuredClone(G.weaveInput),out,epoch=0
const status=t=>$('wvStatus').textContent=t
const token=document.querySelector('meta[name="plant-session"]')?.content
const current=()=>$('wvSpecies').value
const save=(title,data,mime='text/plain')=>{
 const el=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}))
 el.href=url;el.download='植序-'+(out?.name||current())+'-'+title;el.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function methods(ok){for(const k of ['wvDaily','wvReport','wvRank','wvTrace','wvJson','wvPlan','wvSeq','wvChoice'])$(k).disabled=!ok}
function checkboxes(){
 const name=current()
 const info=G.weaveCoverage.find(t=>t.label===name)
 $('wvExplain').textContent=info?'三库题录回查共 '+info.queries+' 项，收录 '+info.size+' 条去重题录。上述来源来自另行核过原文的证据库。候选清单与命中核对见程序的检索目录。':'新导入的方案。'
 $('wvChecks').innerHTML=input.db.papers.map((p,i)=>p.scope&&p.scope!==name?'':'<label><input type="checkbox" data-doc="'+i+'" '+(p.disabled?'':'checked')+'><span title="'+esc(p.title)+'">'+esc(p.id+'　'+(p.title||p.id).slice(0,47))+'…</span></label>').join('')
}
function init(name){
 $('wvSpecies').innerHTML=input.db.plants.map(x=>'<option>'+esc(x.label)+'</option>').join('')
 if(input.db.plants.some(x=>x.label===name))$('wvSpecies').value=name
 checkboxes()
}
function run(msg=''){
 const ticket=++epoch
 for(const item of $('wvChecks').querySelectorAll('input'))input.db.papers[Number(item.dataset.doc)].disabled=!item.checked
 methods(false);status('正在匹配方程、检查分配并计算候选…')
 $('wvStudy').style.opacity='.45'
 setTimeout(()=>{
 if(ticket!==epoch)return
 try{
  out=G.Weave.study(input.db,input.trials,current())
  $('wvStudy').innerHTML=content(out);bind($('wvStudy'),out);methods(!!out.top)
  status([msg,...out.top?out.issues:[]].filter(Boolean).join('　'))
 }catch(err){out=null;$('wvStudy').textContent='未能组装 · '+err.message;status('请检查导入记录或恢复内置资料。')}
 finally{$('wvStudy').style.opacity='1'}
 },35)
}
$('wvChoice').onclick=()=>G.sendToChoice(structuredClone(input),current())
 $('wvSeq').onclick=()=>G.sendToSequence(structuredClone(input),current())
 $('wvPlan').onclick=()=>G.openForDesign(structuredClone(input),current())
 $('wvGo').onclick=()=>run()
$('wvSpecies').onchange=()=>{input.db.papers.forEach(p=>p.disabled=false);checkboxes();run()}
$('wvRank').onclick=()=>save('候选排名.csv',WeaveExport.ranking(out),'text/csv')
$('wvDaily').onclick=()=>save('逐日收支.csv',WeaveExport.daily(out),'text/csv')
$('wvTrace').onclick=()=>save('方程依赖.csv',WeaveExport.trace(out),'text/csv')
$('wvReport').onclick=()=>save('跨论文报告.html',WeaveExport.report(out,G.weaveStyle,G.weaveUI),'text/html')
$('wvJson').onclick=()=>save('复算记录.json',JSON.stringify(out,null,2),'application/json')
$('wvSave').onclick=()=>save('研究输入.json',JSON.stringify(input,null,2),'application/json')
$('wvReset').onclick=()=>{input=structuredClone(G.weaveInput);init(current());run()}
$('wvImport').onclick=()=>$('wvFile').click()
$('wvFile').onchange=async()=>{
 try{
  const f=$('wvFile').files[0];if(!f)return
  if(f.size>5000000)throw Error('研究 JSON 请限制在 5 MB 内')
  const v=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
  if(!Array.isArray(v.trials)||!v.trials.length||!v.db?.plants?.length||!Array.isArray(v.db?.papers)||v.db.papers.length>150||!v.db.plants.every(t=>typeof t.label==='string'&&Array.isArray(t.names))||v.db.papers.some(t=>!/^[a-zA-Z0-9._-]{1,70}$/.test(t.id)))throw Error('请核对 db.plants、db.papers 和 trials 的格式')
  input=v;init();run('已载入本机文件 '+f.name)
 }catch(e){status(e.message)}
 finally{$('wvFile').value=''}
}
$('wvSearch').onclick=()=>{$('nxPlant').value=current();$('nxPlant').dispatchEvent(new Event('change'));location.hash='studio'}
$('wvFind').disabled=!(token&&location.hostname==='127.0.0.1')
$('wvFind').onclick=async()=>{
 const name=current(),ticket=epoch
 $('wvFind').disabled=true
 status('正在通过三库补查当前作物的开放全文…')
 try{
  const response=await fetch('/api/papers',{method:'POST',redirect:'error',credentials:'omit',headers:{'X-Plant-Session':token,'Content-Type':'application/json'},body:JSON.stringify({species:name,target:'light interception',depth:24})})
  const json=await response.json()
  if(ticket!==epoch||current()!==name)return
  if(!response.ok)throw Error(json.error||'检索未完成')
  let count=0
  for(const art of json.records.filter(v=>v.origin==='在线全文')){
   if(input.db.papers.some(d=>d.id===art.id||d.doi&&d.doi===art.doi))continue
   const cards=art.cards.filter(c=>c.kind==='beer-par'&&c.sourceExpression&&c.parameters[0]?.key==='k')
   if(cards.length!==1)continue
   const c=cards[0],v=c.parameters[0]
   input.db.papers.push({id:art.id,scope:name,url:art.url,doi:art.doi,title:art.title,basis:'PAR',sourceExpression:c.sourceExpression,value:v.value,loc:c.formulaLoc+' / '+v.loc,raw:c.rawFormula+' · '+v.raw,hash:art.sha256});count++
  }
  checkboxes();run('本轮取得 '+json.stats.bodies.length+' 篇正文，新增 '+count+' 篇可直接绑定的截光关系。已有论文按编号去重。'+(json.cached?'本次使用短时缓存。':''))
 }catch(e){if(ticket===epoch)status('保留现有证据。'+e.message)}
 finally{$('wvFind').disabled=false}
}
init()
function onPage(){if(location.hash==='#assembly'&&!out)run()}
window.addEventListener('hashchange',onPage);onPage()
})(window)
