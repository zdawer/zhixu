;(function(G){
'use strict'
// Standalone example for the local TXT importer. It carries no observations or paper identifiers.
const example = [
 '合成自测 · 燕麦 oat · 仅演示数学结构，全部参数虚构',
 'Y = A * (1 - exp(-k * t)) ^ b',
 't: 播种后天数 [d]',
 'Y: 地上部干物质 [g/m²]',
 '0 <= t <= 80',
 '',
 'Parameter,Value,Unit,Description',
 'A,400,g/m²,渐近上限',
 'k,0.03,d⁻¹,速率系数',
 'b,1.5,1,形状系数',
 '',
 '这份 TXT 只供导入自测。检索物种填燕麦或 oat。每行写一个公式、变量定义或区间。',
 '变量和参数区分大小写，乘法请写 *。单位用方括号，表列依次为符号、数值、单位、说明。',
 '可替换公式、作物和参数后重新导入。此处结果不能作为田间建议。'
].join('\n')

const num = /(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/
const numeric = new RegExp('^[+-]?'+num.source+'$')
const symbol = /^[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]{0,39}$/u
const functions = new Map([['exp',Math.exp],['ln',Math.log],['sqrt',Math.sqrt]])
const validKey = s => symbol.test(s) && !functions.has(s) && !/^(?:constructor|prototype|Infinity|NaN)$/i.test(s)
const norm = s => String(s??'').replace(/[−–]/g,'-').replace(/[·⋅×\u2062]/g,'*').replace(/÷/g,'/').replace(/\u2061/g,'').replace(/≤/g,'<=').replace(/：/g,':').trim()
const fail = () => {throw Error('unsupported expression')}

// Recursive descent. Power binds more tightly than unary minus and associates to the right.
function compile(text){
 const scanner=new RegExp(num.source+'|[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]*|[()+*/^\\-]|\\s+','uy')
 const tokens=[],vars=new Set()
 for(let i=0;i<text.length;){
  scanner.lastIndex=i
  const token=scanner.exec(text)?.[0]
  if(!token||tokens.length>=160)fail()
  i=scanner.lastIndex
  if(token.trim())tokens.push(token)
 }
 let i=0
 const take=t=>tokens[i]===t && !!(++i)
 function atom(){
  const t=tokens[i++]
  if(!t)fail()
  if(numeric.test(t)&&Number.isFinite(+t))return {op:'number',value:+t}
  if(t==='('||functions.has(t)){
   if(t!=='('&&!take('('))fail()
   const a=sum()
   if(!take(')'))fail()
   return t==='('?a:{op:t,a}
  }
  if(!validKey(t))fail()
  vars.add(t)
  return {op:'variable',key:t}
 }
 function unary(){
  if(take('+'))return unary()
  if(take('-'))return {op:'neg',a:unary()}
  const a=atom()
  return take('^')?{op:'^',a,b:unary()}:a
 }
 function chain(parse,ops){
  let a=parse()
  while(ops.includes(tokens[i]))a={op:tokens[i++],a,b:parse()}
  return a
 }
 const product=()=>chain(unary,['*','/'])
 const sum=()=>chain(product,['+','-'])
 const tree=sum()
 if(i!==tokens.length||vars.size<2||vars.size>20)fail()
 return {tree,vars:[...vars]}
}
function compute(node,scope){
 const {op}=node
 if(op==='number')return node.value
 if(op==='variable')return scope.get(node.key)
 const a=compute(node.a,scope),b=node.b?compute(node.b,scope):null
 let y
 switch(op){
  case 'neg': y=-a;break
  case '+': y=a+b;break
  case '-': y=a-b;break
  case '*': y=a*b;break
  case '/': if(b===0)fail();y=a/b;break
  case '^': if(a===0&&b===0)fail();y=a**b;break
  default: y=functions.get(op)(a)
 }
 if(!Number.isFinite(y))fail()
 return y
}

// TXT importers may supply only lines. Do not combine different tables or different documents.
const paramHead=/^(?:parameter|symbol|coefficient|参数|参数名|符号)$/i
const valueHead=/^(?:value|estimate|estimated value|parameter value|数值|取值|估计值|值)$/i
function tablesOf(paper,lines){
 const tables=[...(paper.tables||[])].slice(0,32)
 for(let i=0;i<lines.length;i++){
  const sep=lines[i].text.includes('\t')?'\t':','
  const cells=s=>s.split(sep).map(v=>v.trim())
  const headers=cells(lines[i].text)
  if(!headers.some(h=>paramHead.test(h))||!headers.some(h=>valueHead.test(h)))continue
  const rows=[]
  for(let j=i+1;j<lines.length&&lines[j].text.trim()&&rows.length<=500;j++){
   const row=cells(lines[j].text)
   if(row.length!==headers.length)break
   rows.push(row)
  }
  const loc=lines[i].loc
  if(rows.length&&!tables.some(t=>t.loc===loc))tables.push({loc,headers,rows})
 }
 return tables
}
function parameters(t,keys){
 if(!t?.loc||!Array.isArray(t.headers)||!Array.isArray(t.rows)||t.headers.length>60||t.rows.length>500)return
 const col=re=>t.headers.map((h,i)=>re.test(String(h).trim())?i:-1).filter(i=>i>=0)
 const names=col(paramHead),vals=col(valueHead),units=col(/^(?:units?|单位)$/i),labels=col(/^(?:meaning|description|definition|说明|含义)$/i)
 if(names.length!==1||vals.length!==1||units.length>1||labels.length>1)return
 const found=new Map()
 for(const [i,row] of t.rows.entries()){
  if(!Array.isArray(row)||row.length!==t.headers.length)return
  const key=String(row[names[0]]).trim()
  if(!keys.includes(key))continue
  const raw=String(row[vals[0]]).trim(),s=norm(raw)
  if(found.has(key)||s.length>60||!numeric.test(s)||!Number.isFinite(+s))return
  const label=String(row[labels[0]]||key).slice(0,100),unit=String(row[units[0]]||'未标注').slice(0,60)
  found.set(key,{key,label,unit,value:+s,raw,loc:t.loc+' · 数据行 '+(i+1)+' · '+t.headers[vals[0]]})
 }
 if(found.size===keys.length)return keys.map(k=>found.get(k))
}

function definitions(lines){
 const labels=new Map(),ranges=new Map()
 function add(map,key,v){
  if(!map.has(key))map.set(key,v)
  else if(map.get(key)?.data!==v.data)map.set(key,null)
 }
 const n='([+-]?'+num.source+')',id='([a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω_0-9]{0,39})'
 const bounds=new RegExp('^'+n+'\\s*<=\\s*'+id+'\\s*<=\\s*'+n+'$')
 const range=new RegExp('^'+id+'\\s*(?:∈\\s*\\[|(?:values )?(?:ranges?|ranged|varies|varied) from\\s+|范围\\s*)'+n+'\\s*(?:,|to|至)\\s*'+n+'\\]?$','i')
 for(const {text,loc} of lines){
  const part=norm(text).replace(/[.。]$/,'')
  const m=part.match(bounds),r=part.match(range)
  if(m||r){
   const key=m?m[2]:r[1],min=+(m?m[1]:r[2]),max=+(m?m[3]:r[3])
   add(ranges,key,{data:[min,max].join(','),min,max,loc,raw:text})
  }
  for(const seg of text.trim().replace(/[.。]$/,'').split(/\s*(?:[,;，；]|\band\b)\s*/i)){
   const desc=seg.trim().match(/^(?:where\s+|其中\s*)?([a-zA-Zα-ωΑ-Ω][\wα-ωΑ-Ω]*)\s*(?:[:：]|为|是|\s+(?:is|denotes|represents)\s+)\s*([^()[\]]{1,90}?)\s*(?:\[([^\]]{1,50})\]|\(([^()]{1,50})\))$/i)
   if(!desc)continue
   const key=desc[1],label=desc[2].trim(),unit=(desc[3]||desc[4]).trim()
   if(label&&unit)add(labels,key,{data:label+' '+unit,label,unit,loc})
  }
 }
 return {labels,ranges}
}
function extract(paper,names){
 if(!paper?.id||!Array.isArray(paper.lines)||!Array.isArray(names))return []
 const lines=paper.lines.slice(0,6000).filter(l=>l?.loc&&typeof l.text==='string'&&l.text.length<=1000)
 const title=String(paper.title||'')
 const synthetic=title.includes('合成自测')||lines.some(l=>l.text.includes('合成自测'))
 if(/retract(?:ion|ed)|withdrawn/i.test(title))return []
 const first=lines.find(l=>l.text.trim())?.text.trim()||''
 const scope=/^(?:合成自测|(?:title|题名|标题|作物|crop)\s*[:：])/i.test(first)?first:title
 if(!names.some(s=>typeof s==='string'&&s.trim()&&s.length<100&&new RegExp('(?:^|[^a-zA-Z])'+s.trim().replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'(?:$|[^a-zA-Z])','i').test(scope)))return []
 const {labels,ranges}=definitions(lines)
 if(!ranges.size||labels.size<2)return []
 const tables=tablesOf(paper,lines),cards=[]
 for(const {text,loc} of lines){
  if(cards.length>=16)break
  const formula=norm(text).replace(/^(?:Eq\.?\s*)?\(\d+\)\s*/i,'').replace(/[.。]$/,'')
  const m=formula.match(/^([\wα-ωΑ-Ω]+)(?:\(([\wα-ωΑ-Ω]+)\))?\s*=\s*([^=]+)$/u)
  if(!m||!validKey(m[1])||!labels.get(m[1]))continue
  try{
   const {tree,vars}=compile(m[3])
   const inputs=vars.filter(k=>ranges.has(k))
   if(inputs.length!==1||vars.includes(m[1]))continue
   const x=inputs[0],y=m[1],domain=ranges.get(x),xd=labels.get(x),yd=labels.get(y)
   if(!xd||!domain||!(domain.min<domain.max)||m[2]&&m[2]!==x)continue
   const keys=vars.filter(k=>k!==x)
   const matches=tables.map(t=>parameters(t,keys)).filter(Boolean)
   if(matches.length!==1)continue
   const params=matches[0],env=new Map(params.map(p=>[p.key,p.value]))
   const points=[]
   for(let i=0;i<=100;i++){
    const z=i===100?domain.max:domain.min+(domain.max-domain.min)*i/100
    if(!Number.isFinite(z)||i&&z<=points[i-1].x)fail()
    env.set(x,z)
    points.push({x:z,y:compute(tree,env)})
   }
   const prefix=synthetic?'合成自测':'结构试算'
   cards.push({source:paper.id,kind:'expression',group:prefix+' · '+loc,name:prefix+' · '+yd.label,
    formula,rawFormula:text,formulaLoc:loc,parameters:params,domain,points,synthetic,
    xLabel:xd.label+' '+x,xUnit:xd.unit,yLabel:yd.label+' '+y,yUnit:yd.unit,
    summary:prefix+'。在 '+domain.min+' 至 '+domain.max+' '+xd.unit+' 内按来源公式等距计算 '+points.length+' 点。',
    assumptions:[synthetic?'公式和参数均为虚构，仅用于验证导入流程。':'仅使用本篇资料的公式和表列参数。','未校验量纲、连续性和田间预测精度，不能用作生产建议。'],
    checks:['自变量与因变量定义见 '+xd.loc+'、'+yd.loc+'。',domain.loc+' · '+domain.raw,'全部参数匹配同一张表，所有采样点和中间结果均为有限实数。']})
  }catch{/* A malformed or numerically undefined equation is not runnable. */}
 }
 return cards
}
// Isolate a symbol that occurs once. Inversions are algebraic operations on the parsed source tree.
function fraction(source){
 const [left,right,...tail]=norm(source).replace(/\s/g,'').split('=')
 if(tail.length||!right||right.length>360||!['k','F'].includes(left))fail()
 const {tree,vars}=compile(right)
 const target=left==='F'?'k':'F'
 if(vars.length!==2||!vars.includes(target)||!vars.includes('LAI'))fail()
 const leaf=key=>({op:'variable',key})
 const contains=n=>!!n&&(n.key==='F'||contains(n.a)||contains(n.b))
 function isolate(lhs,rhs){
  if(lhs.key==='F')return rhs
  const {op,a,b}=lhs,aa=contains(a),bb=contains(b)
  if(aa===bb)fail()
  const next=aa?a:b,other=aa?b:a,bin=(op,a,b)=>({op,a,b})
  if(op==='neg')return isolate(a,{op:'neg',a:rhs})
  if(op==='ln')return isolate(a,{op:'exp',a:rhs})
  if(op==='exp')return isolate(a,{op:'ln',a:rhs})
  if(op==='+')return isolate(next,bin('-',rhs,other))
  if(op==='-')return isolate(next,aa?bin('+',rhs,b):bin('-',a,rhs))
  if(op==='*')return isolate(next,bin('/',rhs,other))
  if(op==='/')return isolate(next,aa?bin('*',rhs,b):bin('/',a,rhs))
  fail()
 }
 const forward=left==='F'?tree:isolate(tree,leaf('k'))
 const format=n=>n.op==='variable'?n.key:n.op==='number'?String(n.value):n.op==='neg'?'−'+format(n.a):n.b?'('+format(n.a)+' '+({'*':'×','-':'−'}[n.op]||n.op)+' '+format(n.b)+')':n.op+'('+format(n.a)+')'
 function at(k,lai){
  if(!(Number.isFinite(k)&&Number.isFinite(lai)&&k>=0&&lai>=0))fail()
  const m=new Map([['k',k],['LAI',lai]])
  const v=compute(forward,m)
  if(!Number.isFinite(v)||v<0||v>1)fail()
  if(left==='k'&&lai>1e-5&&v<.9999999){
   m.set('F',v)
   if(Math.abs(compute(tree,m)-k)>1e-6)fail()
  }
  return v
 }
 return {at,formula:'F = '+format(forward),forward}
}
G.GenericEquation={extract,example,fraction}

if(typeof module!=='undefined'&&module.exports)module.exports=G.GenericEquation
})(globalThis)
