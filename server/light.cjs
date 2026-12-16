'use strict'
const {all,parse,plain,elements,render,plainLabel,clean,value}=require('./xml.cjs')
const compact=s=>s.normalize('NFKC').replace(/\s/g,'').replace(/[×⋅·]/g,'*').replace(/−/g,'-')
const positive=v=>Number.isFinite(v)&&v>0
const has=(name,meta)=>(meta.names||[]).some(n=>n.toLowerCase()===name.toLowerCase())
function extract(xml,meta={}){
 const a=all(parse(xml),'article')[0]
 if(!a)return []
 const body=all(a,'body')[0]
 const pars=all(body,'p').map(plain).filter(Boolean)
 const prose=pars.join(' ')
 const eq=all(body,'disp-formula').map((t,i)=>{
  const text=clean(t.children.map(render).join(''))
  return {text,code:compact(text),loc:plainLabel(t)?'式 '+plainLabel(t):'按正文顺序第 '+(i+1)+' 个陈列式'}
 })
 let k,eqn,context,basis
 // Read paired crop names and paired coefficient symbols in the same order.
 const symbols=prose.match(/extinction coefficient of ([a-z]+) \(k_\((\w+)\)\) and ([a-z]+) \(k_\((\w+)\)\)/i)
 const pair=prose.match(/k_\((\w+)\) and k_\((\w+)\) were ([0-9.]+) and ([0-9.]+) based on measured data/i)
 const inv=eq.find(q=>/^k=-\(ln\(1-F\)\)\/\(LAI\)$/i.test(q.code))
 if(inv&&symbols&&pair&&symbols[2]===pair[1]&&symbols[4]===pair[2]&&/PAR intercepted fraction/i.test(prose)){
  const which=[symbols[1],symbols[3]].findIndex(s=>has(s,meta))
  if(which>=0){k=Number(pair[which+3]);eqn=inv;context=symbols[0]+' … '+pair[0];basis='PAR'}
 }
 const p=prose.match(/values of k for ([a-z]+) and ([a-z]+) were (\d+(?:\.\d+)?)(?: \([^)]*\))? and (\d+(?:\.\d+)?)(?: \([^)]*\))?, respectively/i)
 const directs=eq.filter(q=>/^F(?:_\(\w+\))?=/.test(q.code)&&/\bk\b/.test(q.code)&&q.code.includes('LAI'))
 const direct=directs.length===1?directs[0]:null
 if(direct&&p&&/extinction coefficient for total solar radiation/i.test(prose)){
  const i=[p[1],p[2]].findIndex(s=>has(s,meta))
  if(i>=0){k=Number(p[i+3]);eqn=direct;context=p[0];basis='总太阳辐射'}
 }
 const mono=prose.match(/LAI and k value of the ([a-z]+) monocropping [^.:]{0,45}where the extinction coefficient is (\d+(?:\.\d+)?)/i)
 const monoEq=eq.find(q=>/^F_\(\w+\)=1-e\^\(-k_\(mon\)LAI_\(mon\)\)$/i.test(q.code))
 if(mono&&monoEq&&has(mono[1],meta)&&/\bPAR\b/.test(prose)){k=Number(mono[2]);eqn=monoEq;context=mono[0];basis='PAR'}
 const cards=[]
 if(eqn&&positive(k)&&k<5){
  try{
  const sourceExpression=eqn.code.replace(/^F_\(\w+\)=/,'F=').replace('e^(-k_(mon)LAI_(mon))','exp(-k*LAI)')
  const expression=(globalThis.GenericEquation||require('./generic.js')).fraction(sourceExpression)
  const points=Array.from({length:81},(_,i)=>({x:i/10,y:expression.at(k,i/10)}))
  if(points[0].y===0&&points[10].y>0&&points.every(({x,y},i)=>expression.at(0,x)===0&&expression.at(k*1.01,x)>=y&&(!i||y>=points[i-1].y))){
   cards.push({name:'冠层截光 · '+basis,kind:basis==='PAR'?'beer-par':'beer-solar',group:meta.names[0]+' · '+(monoEq?'单作':'均质冠层假设'),formula:expression.formula,sourceExpression,tree:expression.forward,formulaLoc:eqn.loc,rawFormula:eqn.text,
    parameters:[{key:'k',label:'消光系数',value:k,unit:'1',loc:'消光系数定义与取值段',raw:context}],
    xLabel:'叶面积指数 LAI',xUnit:'1',yLabel:'截光比例 F',yUnit:'1',points,
    summary:eqn===inv?'从原文对数式反解截光比例，用符号下标匹配作物。':'由消光系数和叶面积指数计算截光比例。',
    assumptions:['0 至 8 是演示输入范围。原试验的品种和群体结构不能代表所有种植条件。','该参数对应 '+basis+'。跨试验使用属于待验证假设。'],checks:['物种与消光系数绑定检查',eqn===inv?'逐点代回原式检查 k':'零系数截光为零，截光比例随 LAI 单调不减','截光比例在 0 与 1 之间']})
  }
  }catch{}
 }
 const rue=eq.find(q=>/^RUE=\(ADM\)\/\([Σ∑]I_\(0\)F\)$/.test(q.code))
 if(!rue)return cards
 for(const table of all(a,'table-wrap')){
  const rows=all(table,'tr').map(t=>elements(t).filter(e=>/^(td|th)$/.test(e.tag)).map(plain))
  if(rows.length<6||rows[0][0]!=='Year'||rows[0][1]!=='Treatment')continue
  const j=rows[0].slice(2).findIndex(t=>has(t,meta));if(j<0)continue
  const crop=rows[0][j+2]
  const grp=[...prose.matchAll(/sole (\w+) \(([A-Z]+)\)/gi)].find(m=>m[1].toLowerCase()===crop.toLowerCase())?.[2]
  if(!grp||rows[1].slice(3*j,3*j+3).join('/')!=='Dry matter/Intercepted PAR/RUE')continue
  if(rows[2].slice(3*j,3*j+3).map(compact).join('/')!=='gm^(-2)/MJm^(-2)/gMJ^(-1)')continue
  const series=[]
  let year=''
  for(const row of rows.slice(3)){
   const r=row.slice()
   if(r.length===2+rows[1].length)year=r.shift()
   if(!/^\d{4}$/.test(year)||r.shift()!==grp)continue
   const cells=r.slice(j*3,j*3+3)
   const [dry,ipar,eff]=cells.map(t=>Number(t.match(/^(\d+(?:\.\d+)?)[a-z]*$/i)?.[1]))
   if(![dry,ipar,eff].every(positive)||Math.abs(dry-ipar*eff)>Math.max(.02*dry,1.5))continue
   series.push({year:+year,dry,ipar,eff,cells})
  }
  series.sort((a,b)=>a.year-b.year)
  if(series.length<2||series[1].year<=series[0].year)continue
  const [first,future]=series,r=first.eff,loc=plainLabel(table)+' · '+crop+' · '+grp
  const forecast=future.ipar*r
  cards.push({name:'辐射利用效率 · 跨年复算',kind:'rue',formula:'ADM = RUE × 累积截获 PAR',formulaLoc:rue.loc,rawFormula:rue.text,
   group:grp+' · '+first.year+' → '+future.year,
   parameters:[{key:'RUE',label:'前一年辐射利用效率',value:r,unit:'g/MJ',loc:loc+' · '+first.year,raw:first.cells.join(' / ')},{key:'IPAR',label:'次年累积截获 PAR',value:future.ipar,unit:'MJ/m²',loc:loc+' · '+future.year,raw:future.cells.join(' / ')}],
   xLabel:'累积截获 PAR',xUnit:'MJ/m²',yLabel:'地上干重',yUnit:'g/m²',points:series.map(s=>({x:s.ipar,y:s.ipar*r})),
   observed:future.dry,predicted:forecast,relative:(forecast/future.dry-1)*100,
   summary:'取 '+first.year+' 年系数固定不动，代入 '+future.year+' 年截获辐射，和该年干重比较。',
   assumptions:['按年度单作处理均值跨年复算，使用目标年的实测截获辐射。该推算由植序完成。'],checks:['作物、处理代码和辐射口径匹配','逐年核对 ADM / IPAR 与表列效率']})
 }
 return cards
}
module.exports={extract}
