function balance(){
 const r=last(b.rows),A=last(a.rows),initial=b.rows[0].total
 const vals=[['植株留存',r.total,'#247d64'],['呼吸',r.resp,'#7b9eb9'],['去叶',r.removed,'#d3944b'],['其他损失',r.lost-r.removed,'#afbaa4']]
 $('balance').innerHTML=`<div class="between wrap"><h2>一季的碳去了哪里？</h2>${badge('处理组　g C / 株')}</div>
 <p>起点带入 ${f(initial,3)}，光合作用新增 ${f(r.fixed,3)}。下图按去向分解两者之和。</p>
 <div class="carbonBar">${vals.map(([n,v,c])=>`<div style="width:${Math.max(0,100*v/(initial+r.fixed||1))}%;background:${c}"></div>`).join('')}</div><div class="row wrap">${vals.map(([n,v,c])=>key(n+' '+f(Math.max(0,v),3),c)).join('')}</div>
 <p class="sub">整株留存包含储备，器官间转移在整株相加时抵消。与对照相比，累计固碳差为 ${f(r.fixed-A.fixed,3)} g C/株。直接摘下的叶碳另计。绿原酸属于花内物质，不再额外计入总碳。</p>
 <details><summary>核对两组的碳收支与器官终值</summary>${table(['组别','起始碳','累计固定','累计呼吸','脱落与去叶','留存碳','残差'],[a,b].map((s,i)=>{let v=last(s.rows);return [i?'处理':'对照',...[s.rows[0].total,v.fixed,v.resp,v.lost,v.total].map(k=>f(k,5)),v.error.toExponential(2)]}))}${table(['采收时','根干重 g','茎干重 g','叶干重 g','花干重 g','储备 g C'],[a,b].map((s,i)=>[i?'处理':'对照',...['root','stem','leaf','flower','reserve'].map(k=>f(last(s.rows)[k],4))]))}</details>`
}
function sweep(){
 const levels=[.6,.8,1,1.2,1.4], rows=levels.map(x=>{let base=M.run({...p,sourceScale:x,cut:0,shade:0}),treat=M.run({...p,sourceScale:x}),A=last(base.rows),B=last(treat.rows);if(Math.max(base.summary.unfunded,treat.summary.unfunded)>1e-12)return [f(x,1)+' ×','供碳不足','—','—','—','—'];return [f(x,1)+' ×',f(A.flower),f(B.flower),pct(B.flower,A.flower),pct(B.cga,A.cga),pct(B.mg,A.mg)]})
 $('sweep').innerHTML=`<h2>结论对光合能力有多敏感？</h2><p class="sub">固定当前环境与处理，将两组的相对光合能力同时改为下列五档，重新计算适采结果。这五档是人为假设，不能解释为置信区间。</p>${table(['光合能力','对照花重 g','处理花重 g','花重变化','含量变化','绿原酸总量变化'],rows)}<p class="sub">花重按单株干重计。若花重与单位干重含量的变化方向不同，应分别核对二者，单株绿原酸总量等于两者的乘积。</p>`
}
const dataURL='https://xdspkj.alljournals.cn/xdspkj/article/pdf/20251123'
const facts=[
 ['粗脂肪','32.28 ± 0.44','29.35 ± 0.33','9.13 ± 0.22','52.18 ± 0.22'],
 ['粗蛋白','189.50 ± 5.64','171.63 ± 4.58','62.72 ± 3.23','110.47 ± 1.83'],
 ['粗纤维','219.20 ± 3.78','197.50 ± 4.61','459.12 ± 10.86','138.26 ± 11.21'],
 ['绿原酸','10.30 ± 0.46','22.53 ± 1.36','1.36 ± 0.15','4.29 ± 0.72'],
 ['木犀草苷','0.28 ± 0.06','0.99 ± 0.16','0.15 ± 0.03','1.28 ± 0.34'],
 ['蒙花苷','1.62 ± 0.06','1.62 ± 0.17','0.54 ± 0.08','1.58 ± 0.04'],
 ['芹菜素','0.06 ± 0.00','0.08 ± 0.01','0.01 ± 0.00','0.04 ± 0.00'],
 ['槲皮苷','0.13 ± 0.06','0.13 ± 0.06','0.05 ± 0.01','0.04 ± 0.00'],
 ['新绿原酸','17.65 ± 0.63','11.45 ± 0.41','2.32 ± 0.12','2.80 ± 0.07'],
 ['异绿原酸A','17.27 ± 0.14','11.45 ± 0.41','4.94 ± 0.46','4.78 ± 0.72'],
 ['异绿原酸B','1.04 ± 0.24','1.76 ± 0.14','0.17 ± 0.04','1.30 ± 0.17'],
 ['异绿原酸C','2.35 ± 0.12','1.60 ± 0.05','0.37 ± 0.01','3.04 ± 0.63']]
const factTable=rows=>table(['成分 mg/g','苗期','花期叶','花期茎','花期花'],rows)
$('obs').innerHTML=`<div class="between wrap"><h2>福白菊的公开测量值</h2>${badge('论文实测，未用于验模')}</div><p>2022 年 11 至 12 月采花、叶和茎，2023 年 4 至 5 月采苗。以下是不同样品的比较，不能连成同一株的生长曲线，也不能用于估算摘叶效应。</p>${factTable([facts[3]])}<details><summary>查看其余 11 种成分</summary>${factTable(facts.filter((_,i)=>i!==3))}</details><p class="sub">${link(dataURL,'马其华等，2025，《现代食品科技》表 1、表 4')}　n = 3，按原表列示。比较前还需确认样品制备及质量基准一致。</p>`
function audit(){
 let C=[...new Set([...a.checks,...b.checks].map(x=>x.name))].map(n=>[e(n),...[a,b].map(s=>s.checks.find(v=>v.name===n)).map(x=>x?badge(({pass:'通过',fail:'异常',warn:'待核实'})[x.status]||'待核实',x.status)+' '+e(x.detail):'—')])
 let same=b.rows.slice(0,p.day).every((v,i)=>['total','root','stem','leaf','flower','fixed','resp'].every(k=>Math.abs(v[k]-a.rows[i][k])<1e-10))
 $('auditBody').innerHTML=`<div class="box pad"><div class="between wrap"><h2>本次运行的检验　${e(M.variants[p.variant].name)}</h2>${badge('处理前一致性 '+(same?'通过':'异常'),same?'':'fail')}</div><p>${p.start==='seed'?'种子萌发':'扦插苗定植'}，${p.temp} ℃，日光量 ${p.light} mol/m²/d，第 ${p.day} 天摘叶 ${p.cut}%，此后遮阴 ${p.shade}%。</p>${table(['检查项','对照组','处理组'],C,'')}<p class="sub">计算检查只对当前输入和预设关系有效。实测缺口仍然存在，未执行 Lean 证明。切换物种后请在「文献检索」查看该物种的缺口。</p></div>
 <div class="box pad"><h2>日步长模型的计算依据</h2><p>${e(b.difference)}</p><p class="sub">每株单独计算。以下为原型的简化方程，借鉴论文中的生理机制。下方可下载本次使用的实际求解代码。</p>
 ${b.equations.map((q,i)=>`<article class="eq"><h3>${i+1}　${e(q.title)}</h3><div class="formula">${e(q.formula)}</div><p>${e(q.detail)}</p><p class="sub">${e(q.source)}</p></article>`).join('')}
 <details><summary>主要来源与证据边界</summary><ul><li>${link('https://doi.org/10.1007/s11104-020-04668-0','Berghuijs 等，2020，M³')} 发育积温与光截获。</li><li>${link('https://doi.org/10.1093/insilicoplants/diz004','Holland 等，2019')} 碳分配与呼吸限制。</li><li>${link('https://doi.org/10.1093/insilicoplants/diaf004','Holland 等，2025，图 1')} 营养期碳氮反馈。</li><li>${link('https://doi.org/10.1016/j.jtbi.2025.112071','Rostami 等，2025')} 组织损失与底物修正。</li><li>${link('https://nph.onlinelibrary.wiley.com/doi/10.1111/j.1469-8137.2012.04177.x','Kang 等，2012，菊花模型，式 2–3')} 供碳与库强框架，实验品种为 Splendid Reagan。</li><li>${link('https://academic.oup.com/insilicoplants/article/4/1/diab032/6453473','Matthews 等，2022，大豆发育与分配，式 1、8–11')} 跨物种机制对照。</li><li>${link('https://pmc.ncbi.nlm.nih.gov/articles/PMC5055822/','Barillot 等，2016，CN-Wheat，图 2')} 提供储藏与动员的参照，研究时段为小麦花后。</li><li>${link(dataURL,'马其华等，2025，福白菊成分')} 分部位观察，未提供模拟中的合成速率。</li><li>${link('https://arxiv.org/pdf/2611.41809v1','FormalGen，图 1 与方法')} 参考其方程接口与适用条件检查方法。</li></ul></details></div>
 <div class="box pad"><div class="between wrap"><h2>参数与假设</h2><button class="btn" id="saveModel">下载模型 JS</button></div>${table(['实验输入','本次设置','单位'],controls.map(([k,n,lo,hi,step,u])=>[n,p[k],u||'无量纲']),'')}${table(['模型项','默认值或表达式','单位','来源与说明'],b.params.map(x=>[x.name,x.value,x.unit,x.source].map(e)),'')}</div>`
 $('saveModel').onclick=()=>save('福白菊模型.js',document.querySelector('script').textContent,'text/javascript')
}


let chosenOrgan='',extras=[],net=[],view,querySpecies='',queryTarget='',request=0,filter='全部',limit=7,notice='',tried=false,aiSeq=0
const ful=s=>/^(麻城)?福白菊$|^fubaiju$/i.test(s.trim())
const isCGA=s=>/^(绿原酸|chlorogenic acid|cga)$/i.test(s.trim())
const lists=arr=>'<ul>'+arr.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>'
function pushPreset(label,s,t){let el=document.createElement('button');el.className='tag';el.textContent=label;el.onclick=()=>{$('organ').value='';$('species').value=s;$('target').value=t;discover()};$('examples').append(el)}
for(const [s,tg] of [['福白菊','绿原酸'],['大豆','油脂'],['小麦','淀粉'],['玉米','蔗糖'],['拟南芥','']])pushPreset(s,s,tg)
function allRecords(){
 filter='全部';limit=7
 view=S.combine(querySpecies,queryTarget,extras,net)
 renderReview()
}
function showRefs(){
 const scopes=['全部',...new Set(view.records.map(x=>x.scope))]
 $('filters').innerHTML=scopes.map((v,i)=>`<button data-i="${i}" class="tag ${filter===v?'on':''}">${e(v)}</button>`).join('')
 all('#filters button').forEach(btn=>btn.onclick=()=>{filter=scopes[+btn.dataset.i];limit=7;showRefs()})
 const rr=view.records.map((x,i)=>({...x,seq:i+1})).filter(x=>filter==='全部'||x.scope===filter)
 $('refTitle').textContent=`检索结果　${rr.length} 条`
 $('refs').innerHTML=rr.slice(0,limit).map(x=>`<div class="ref">${badge(x.scope,/跨物种|题录|用户|摘录|候选/.test(x.scope)?'amber':'')} <small>　[${x.seq}]　${e(x.year)}</small><h3>${e(x.title)}</h3><p>${e(x.note)}</p>${x.url?link(x.url,'核对来源'):''}</div>`).join('')+(rr.length>limit?`<button class="btn wide" id="more">再看 ${Math.min(10,rr.length-limit)} 条</button>`:'')+(!rr.length?'<p>尚无匹配条目。试试学名、成分英文名或加入自己的论文摘录。</p>':'')
 if($('more'))$('more').onclick=()=>{limit+=10;showRefs()}
}
function renderReview(){
 const knownF=ful(querySpecies),chosen=$('organ').value
 const organ=chosen||(knownF||/菊花|chrysanthemum/i.test(querySpecies)?'花':/大豆|小麦|玉米|水稻|soybean|wheat|maize|rice|glycine max|zea mays/i.test(querySpecies)?'籽粒':/拟南芥|Arabidopsis|茶树/i.test(querySpecies)?'叶':'目标器官')
 chosenOrgan=organ
 const canRun=knownF&&isCGA(queryTarget)&&organ==='花',target=queryTarget||'未指定成分'
 const cs=view.components,match=cs.some(v=>v.name===target),sample=knownF?facts.find(x=>x[0]===queryTarget.replaceAll(' ','')):null
 const pos=({花:4,叶:2,茎:3})[organ]
 const organGap=({花:'核实现蕾、开花与采收判据，区分花数和单花干重。',叶:'注明叶龄与叶位，区分采下叶和留存叶。',根:'明确取根范围，区分根干重、根长与根系分泌。',茎:'区分节间结构碳、可溶性糖储存及再动员。',籽粒:'核实结实率、粒数及灌浆进程，避免以整荚代替籽粒。',果实:'核实坐果率、果数、果实含水率和成熟判据。',种子:'区分播种用储备和新形成种子，核查种重、粒数与成分。',全株:'按各器官含量和相应干重求和，不直接平均浓度。'})[organ]||'先确定目标器官和有效的取样时期。'
 $('searchInfo').textContent=`${querySpecies}　/　${target}　　${notice}　　内置索引 ${S.count} 条。`+(view.query?' 检索词 '+view.query:'')
 $('review').innerHTML=`<div class="box pad"><h3>${e(querySpecies)}的成分线索</h3>`+
 (cs.length?`<div class="row wrap">${cs.map((v,i)=>`<button data-c="${i}" class="tag ${v.name===queryTarget?'on':''}" title="${e(v.source)}">${e(v.name)}</button>`).join('')}</div><p class="sub">按物种列出候选，须核实是否在目标器官中检出。选择成分可继续检索。</p><details><summary>逐项核对来源</summary>${cs.map(v=>`<p class="sub"><b>${e(v.name)}</b>　${e(v.source)}</p>`).join('')}</details>`:'<p>当前资料不足以识别常见成分，请添加该物种资料。</p>')+
 `</div><div class="box pad"><h3>可复用的候选机制</h3>${lists(view.reuse)}</div><div class="box pad"><h3 class="warnText">仍需补齐的参数</h3>${lists(view.gaps)}</div>`
 all('[data-c]').forEach(el=>el.onclick=()=>{$('target').value=cs[+el.dataset.c].name;$('species').value=querySpecies;discover()})
 $('candidate').innerHTML=`<div class="between wrap"><h2>候选模型</h2>${badge(canRun?'可运行假设':'待检验',canRun?'':'amber')}</div>
 <p><b>${e(querySpecies)}　/　${e(organ)}　/　${e(target)}</b></p>
 <div class="formula">${knownF?'扦插苗或种子':'待定繁殖起点'} → 固碳与呼吸 → 器官分配 → ${e(organ)}干重${queryTarget?' × '+e(queryTarget)+'含量 → 单株总量':''}</div>
 <p><b>器官核查</b>　${e(organGap)}</p><p>${canRun?'已匹配福白菊生长与绿原酸积累的假设方程，可计算摘叶前后两条轨迹。':knownF?'可运行福白菊基础生长模型。本次器官与成分组合没有已接入的动态方程，不套用花中绿原酸的参数。':'当前仅评估机制能否迁移。先核实起点、发育事件、目标器官和物种参数，避免直接套用福白菊的数值。'}</p>
 ${sample&&pos?`<p>${e(sample[0])}在花期${e(organ)}样品中的报告值为 ${e(sample[pos])} mg/g。${link(dataURL,'查看原表')}</p>`:queryTarget&&!canRun?`<p class="sub">${match?'检索命中该成分，仍需核对定量依据。':'尚无足够依据确认该成分的积累规律。'}</p>`:''}
 <p class="sub">按规则检查接口。干重以 g/株计，成分以 mg/g 同一质量基准计，乘积为 mg/株。器官、时期、干鲜重基准有一项不匹配，就需另行换算或补测。</p>
 ${knownF?`<a class="btn wide" href="#sim">${canRun?'进入福白菊与绿原酸实验':'查看福白菊原案例'}</a>`:''}`
 const formulas=extras.flatMap((x,i)=>x.note.split(/[\n。；]/).filter(v=>/[=＝→∝]/.test(v)).slice(0,5).map(v=>({i,v:v.slice(0,300)})))
 $('extras').innerHTML=`<h2>从论文提取关系</h2><p>粘贴带有物种名、公式或单位的论文段落。系统会筛选等式与反应关系，保留原文并提示核查。</p><button class="link" id="add2">＋ 添加摘录</button>
 ${extras.map((x,i)=>`<div class="ref"><div class="between"><b>${e(x.title)}</b><button class="link" data-delete="${i}">移除</button></div>${formulas.filter(m=>m.i===i).map(m=>`<div class="formula">${e(m.v)}</div><small>${/(?:mg|kg|mol|\bg\b|克|毫克|天|d⁻)/i.test(m.v)?'发现单位线索，仍需核实单位与尺度':'缺少明确单位'}</small>`).join('')||'<p>未发现显式等式，可继续作文本证据。</p>'}<details><summary>查看原文</summary><p>${e(x.note)}</p></details></div>`).join('')}
 <p class="sub">所有摘录只保留在本次页面。新关系进入候选清单，不能未经核对替换运行中的方程。</p>`
 $('add2').onclick=addRef;all('[data-delete]').forEach(el=>el.onclick=()=>{extras.splice(+el.dataset.delete,1);clearAI();allRecords()})
 showRefs();refreshLiterature()
}
function clearAI(){window.clearCloud?.("literature");aiSeq++;$('reply').textContent='';$('ask').disabled=false}
async function discover(offline=false){
 let id=++request
 querySpecies=$('species').value.trim()||'福白菊';$('species').value=querySpecies
 queryTarget=$('target').value.trim();clearAI()
 const useNet=!offline&&$('network').checked
 net=[];notice=useNet?'正在查询在线题录，先展示本地结果。':'使用本地资料。';allRecords()
 if(!useNet)return
 tried=true
 try{
 const res=await S.online(querySpecies,queryTarget);if(id!==request)return
 clearAI();net=res.records||[];notice=res.notice||(net.length?`在线返回 ${net.length} 条题录。`:'暂无在线匹配，使用本地资料。')
 }catch(err){if(id!==request)return;net=[];notice='在线查询未完成，已回退至本地资料。'}
 allRecords()
}
$('search').onsubmit=ev=>{ev.preventDefault();discover()}
$('network').onchange=()=>discover()
$('organ').onchange=()=>{clearAI();renderReview()}
let debounce
$('species').onchange=()=>{clearTimeout(debounce);if($('species').value.trim()&&$('species').value.trim()!==querySpecies)debounce=setTimeout(()=>{if($('species').value.trim()!==querySpecies)discover()},350)}
function addRef(){
 modal('加入一段论文证据',`<form id="excerpt"><label>作者、年份和页码或图表号<input id="citation" maxlength="160" required placeholder="如作者（2023）第 4 页式 2"></label>
 <label>文献原文或自行整理的摘录<textarea id="quotation" maxlength="8000" required placeholder="写明植物、部位、时期、成分、公式及单位。"></textarea></label>
 <p class="sub">保存后仅加入本地候选证据，可在「导出检索记录」中保留。</p><button class="primary wide" type="submit">加入并重新分析</button></form>`)
 $('excerpt').onsubmit=ev=>{ev.preventDefault();if(!$('quotation').value.trim()||!$('citation').value.trim())return;extras.unshift({title:$('citation').value.trim(),note:$('quotation').value.trim(),url:''});$('modal').close();clearAI();allRecords();toast('已更新本地证据')}
}
$('newref').onclick=addRef
window.makeLitPayload=()=>{
 const list=S.combine(querySpecies,queryTarget,[],net).records
 const sources=($('share').checked?[...extras,...list]:list).slice(0,8).map((v,i)=>({编号:i+1,标题:String(v.title||'').slice(0,280),摘录或摘要:String(v.note||'').slice(0,900),范围:v.scope||'用户提供',来源网址:/^https?:[/][/]/i.test(v.url||'')?String(v.url).slice(0,280):undefined}))
 return {物种:querySpecies,目标:queryTarget,器官:chosenOrgan,来源:sources}
}
function save(name,body,type){
 const url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
 const dl=document.createElement('a');dl.href=url;dl.download=name;dl.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const json=(file,v)=>save(file+'.json',JSON.stringify(v,null,2),'application/json')
function saveRefs(){json('植物文献检索记录',{说明:'候选文献与迁移假设须核实，不表示已拟合。',时间:new Date().toISOString(),植物:querySpecies,目标:queryTarget,器官:chosenOrgan,检索状态:notice,关键词:view.query,成分:view.components,复用:view.reuse,缺口:view.gaps,依据:view.records,摘录:extras,辅助评阅:$('reply').textContent,参考模型比较:litReview,读者选用:litPick,判断依据:userNotes.refs})}
$('exportRefs').onclick=saveRefs
function csv(name,rows){const q=x=>'"'+String(x??'').replaceAll('"','""')+'"';save(name+'.csv','\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n'),'text/csv')}
function daily(){
 const fields={day:'天',stage:'阶段',root:'根干重_g',stem:'茎干重_g',leaf:'叶干重_g',flower:'花干重_g',cga:'花中绿原酸_mg每g干重',mg:'花中绿原酸总量_mg',total:'在株总碳_gC',reserve:'储备碳_gC',seed:'种子剩余_gC',assim:'日固碳_gC',seedUse:'种子动员_gC',remobilized:'动员储备_gC',toRoot:'日分配根_gC',toStem:'日分配茎_gC',toLeaf:'日分配叶_gC',toFlower:'日分配花_gC',maintenance:'维持呼吸_gC',growthResp:'生长呼吸_gC',litter:'当日凋落_gC',cutC:'当日去叶_gC',fixed:'累计固定_gC',resp:'累计呼吸_gC',lost:'累计移出与凋落_gC',removed:'累计去叶_gC',error:'累计收支残差_gC',dailyError:'当日收支残差_gC'}
 csv('福白菊_假设模拟_单株逐日结果',[['来源','模型','组别','起点','温度_C','初始光量_mol每平方米每天','相对供水','相对供氮','相对光合能力','计划处理日','摘叶百分比','遮阴百分比',...Object.values(fields)],...[a,b].flatMap((s,i)=>s.rows.map(r=>['福白菊未校准情景',M.variants[p.variant].name,i?'处理':'对照',p.start==='seed'?'种子':'扦插苗',p.temp,p.light,p.water,p.nitrogen,p.sourceScale,i?p.day:'',i?p.cut:0,i?p.shade:0,...Object.keys(fields).map(k=>r[k])]))])
}
const actions=[
 ['两组逐日模拟结果　CSV','含输入、器官干重、绿原酸、碳流和残差，可用 Excel 打开。',daily],
 ['完整实验记录　JSON','保存假设、轨迹、方程、检查结果、模型比较、已提交的配对观测和判断依据，可重新载入。',()=>json('福白菊_模拟实验',{version:'plant-1',type:'未校准假设模拟',settings:p,control:a,treatment:b,equations:b.equations,parameters:b.params,review:trialReview,observation,rationale:userNotes.trial})],
 ['公开实测数据　CSV','福白菊 12 项成分的 4 类样品数据，含原表链接。',()=>csv('福白菊_文献观测',[['成分','苗2023年4-5月','叶2022年11-12月','茎2022年11-12月','花2022年11-12月','单位','样本数n','表号','来源'],...facts.map((r,i)=>[...r,'mg/g',3,i<3?1:4,dataURL])])],
 ['当前文献检索记录　JSON','保留来源、证据缺口、模型比较、判断依据和自行加入的摘录。',saveRefs],
 ['模型比较报告　HTML','包含系统推荐、读者选用、分歧和来源。',()=>openReport(location.hash==='#find'?'refs':location.hash==='#report'?reportKind:'trial')],
 ['打印当前页面','在打印对话框中可选择另存为 PDF。',()=>setTimeout(()=>window.print(),150)]
]
document.querySelector('[data-export]').onclick=()=>{if(location.hash==='#design'){window.trialDownload?.();return}if(location.hash==='#mine'){window.mineDownload?.();return}
 modal('导出研究记录',actions.map(([name,desc],i)=>`<button data-action="${i}" class="exportBtn">${name}<small>${desc}</small></button>`).join('')+'<div class="rule"></div><button id="load" class="link">载入之前保存的实验设置</button><input id="loader" type="file" accept=".json" hidden>')
 all('[data-action]').forEach(el=>el.onclick=()=>{$('modal').close();actions[+el.dataset.action][2]()})
 $('load').onclick=()=>$('loader').click()
 $('loader').onchange=async ev=>{
 try{
 let file=ev.target.files[0];if(!file||file.size>6000000)throw 0
 let obj=JSON.parse(await file.text());if(obj.version!=='plant-1')throw 0
 let val={variant:'dynamic',...obj.settings}
 if(!['cutting','seed'].includes(val.start)||controls.some(([k,n,lo,hi,step])=>!Number.isFinite(val[k])||val[k]<lo||val[k]>hi||Math.abs((val[k]-lo)/step-Math.round((val[k]-lo)/step))>1e-6))throw 0
 let opts=Object.fromEntries(Object.keys(M.defaults).map(k=>[k,val[k]]))
 if(typeof opts.variant!=='string'||!Object.hasOwn(M.variants,opts.variant))throw 0
 M.run(opts)
 const validReview=R.experiment(opts,obj.observation)
 const restored=validReview.pairs.length?{label:String(obj.observation.label??'').slice(0,120),...Object.fromEntries(validReview.pairs.map(x=>[x.key,[x.control,x.treated]]))}:null
 p=opts;expContext=trialKey();observation=restored;userNotes.trial=String(obj.rationale??'').slice(0,2000)
 focusLast=true;$('modal').close();location.hash='sim';update();toast('已按保存的输入重新计算')
 }catch{$('modal').close();toast('无法载入，请选择本原型保存的完整实验 JSON')}}
}
$('help').onclick=()=>modal('使用说明',`<details class="zy-help"><summary>研究对话</summary><p>先说“大豆摘叶前最少测什么”，之后可以问“为什么”“换成鹰嘴豆呢”或“容限改为 5，预算 6”。本地计算采用中文意图识别和原有求解器。单次 AI 答疑仅在本机服务中可选，负责解释。对话只在当前页面，刷新前请保存。</p><p>也可以直接说“帮我查大豆文献”或“打开逐次采样”。点击回答中的入口即可进入对应页面。切换页面时保留当前对话。</p></details><details class="zy-help"><summary>文献与建模</summary><h3>自动研究</h3><p>输入植物名，点击开始研究。默认示例仅在本机运行。调节按钮可填写学名、环境、观测或指定参照作物。公开演示采用结构化示例。使用本机服务时可勾选公开检索，查询开放论文与试验数据。默认取观测日较多的单组数据，研究依据下拉框可更换。展开结果查看曲线、方程与验证过程。页面数据只保留到刷新，先导出报告或 JSON。</p><h3>文献检索</h3><p>在「文献检索」输入植物中文名或学名和可选成分。可点示例，或添加论文文本。勾选联网时，仅用检索关键词查公开题录，网络受限时保留本地结果。未知中文名可改用拉丁学名或英文名。内置题名索引不包含论文全文。</p><h3>作物建模</h3><p>输入作物名后点击「检索并建模」。系统会从本地资料中查找品种表及相关式，扫描可连接的日步长方程。用下拉框切换品种，点击「选用」改变曲线显示。可导入有效格式的文献包、粘贴天气、录入同条件收获干重并下载比较报告。</p><h3>跨论文组装</h3><p>选择研究输入和文献来源，组装并校核方程。展开「用于实验」，把本次组装的研究数据传给采样或决策页面。也可直接导入其他作物的预测和参数扰动模板。</p></details><details class="zy-help"><summary>实验与决策</summary><h3>摘叶决策</h3><p>选择机理模拟或田间回放。点不同观测窗口查看最少测什么。输入读数判断行动，或回放无解证明。可修改容限、价格、可用预算与误差。先导小区处理后取得的信息只能指导后续相似批次。模拟假设与论文处理分开核算。</p><h3>固定采样</h3><p>选择作物、目标试验和次数。每次在一个日期测一个指标。页面展示播种后采样日和模型预测范围，右侧用固定后段实测比较预测误差。下方可展开所有模型对、参数诊断及逐点实测。调整设计偏好时，跨试验汇总仍按默认设置显示。已知全季叶面积和天气是本次历史回放的条件。</p><h3>逐次采样</h3><p>选择作物、试验与预算，逐次读取对应实测值，模型会更新并重新安排后续日期。也可一次回放至结束。录入手动读数后不再用历史实测评分。“保存进度”导出的文件可通过“环境与新物种”恢复。风险评分用于筛查，不能解释为已校准的错误概率。</p><h3>情景比较</h3><p>先看三种机制下的两次测叶方案，再补入第四种组合，检查方案是否仍然有效。切换大豆田间数据可逐年留出。作物建模完成后可将本次文献模型传给设计页。选项、误差和门槛可修改。录入本批观测可检查相容性及下一批行动。请保存 JSON，刷新后用「导入情景」恢复。</p><h3>福白菊实验</h3><p>按播放键回放生长过程，也可以拖动时间轴、点生育阶段或按左右方向键定位。放大图中可切换两组形态。1 倍速时每秒前进 6 天。在「实验条件」中选择起点、调整处理和环境。默认从扦插苗定植开始，在第 55 天一次摘去 30% 叶片。两组环境一致，对照全程无处理。修改滑块即可重算。光量表示每日每平方米的光合有效光子总量。遮阴从处理日持续到适采。</p><p>点击曲线、切换碳源或碳分配，查看各天的数值。切换到种子可观察早期储备动员。种子和处理响应是未经校准的简化假设。适采按积温判定，未模拟实际采花后的再生。</p><p>在「方程检验」查阅模型和参数。可在「导出与恢复」下载逐日结果或可重新载入的实验记录。论文观测与模拟单独导出。</p></details><details class="zy-help"><summary>报告、数据与 AI 设置</summary><p>从模拟页比较三种可执行模型，从文献页查看参考模型排序。报告保留系统首选和读者选用两栏。可填写同一次实验的成对观测以比较误差，改动实验条件后需要重新输入。下载的 HTML 报告独立可读，读者能在报告内重新选择模型并打印。</p><p>免密钥模式按规则查资料、匹配已有机制和排查缺口。福白菊与绿原酸有预设示例。使用本机服务时，可通过「设置与帮助」里的 OpenAI 设置核验模型，在三处预览后发送材料，不能直接运行其生成的代码。所有页面数据在刷新后重置。</p></details>`)
function route(){
 const id=['find','audit','report','mine','design','studio','assembly','plan','loop','choice','chat'].includes(location.hash.slice(1))?location.hash.slice(1):'sim'
 all('.view').forEach(v=>v.hidden=v.id!==id)
 window.PlantSections.select(id,reportKind)
 if(id==='design')window.startTrial?.();if(id==='mine')window.startMine?.();if(id==='sim')draw();if(id==='report')paintReport()
 window.scrollTo(0,0)
}
window.getGrowthInputs=()=>({...p});window.onhashchange=route
window.addEventListener('resize',()=>{if(!$('sim').hidden)draw()})




function reason(){
 let A=last(a.rows),B=last(b.rows)
 const skipped=p.cut>0&&b.rows[p.day]?.stage==='播种',insufficient=Math.max(a.summary.unfunded,b.summary.unfunded)>1e-12
 const notices=[]
 if(skipped)notices.push('指定日尚未出苗，未执行摘叶。若设置了遮阴，仍会从该日开始。')
 if(insufficient)notices.push('当前供碳不足以维持呼吸，模型未描述植株死亡。下方轨迹仅用于排查收支，不能解读为采收预测。')
 if(a.checks.concat(b.checks).some(z=>z.status==='fail'))notices.push('检测到计算异常，请先检查方程和参数。')
 $('problem').hidden=!notices.length;$('problem').className='pad box warn';$('problem').textContent=notices.join(' ')
 const rf=ratio(B.flower,A.flower),rc=ratio(B.cga,A.cga),rm=ratio(B.mg,A.mg)
 const direction=v=>Math.abs(v)<.005?'基本不变':(v<0?'降低':'提高')+f(Math.abs(v),2)+'%'
 let can=A.flower>1e-12&&B.flower>1e-12&&A.cga>0&&!insufficient
 let breaking=can?A.mg/B.flower:null
 $('infer').innerHTML=`<div class="between wrap"><h2>怎样检验这一解释？</h2>${badge('模型推论','amber')}</div>`+
 (can?`<p>与对照相比，花干重${direction(rf)}，花中绿原酸含量${direction(rc)}，因此单株绿原酸总量${direction(rm)}。</p>
 <p>若处理组保持当前花干重，使两组绿原酸总量相等所需的含量为 <b>${f(breaking,3)} mg/g</b>。处理组当前模拟含量为 ${f(B.cga,3)} mg/g。</p>
 <details><summary>如何检验当前模型？</summary>
 <p>${e(M.variants[p.variant].test)}</p>
 ${table(['假设','处理组含量 mg/g','处理组总量 mg/株','相对对照'],trialReview.results.filter(item=>item.valid).map(item=>[e(item.name),f(item.values.cga.alt,3),f(item.values.mg.alt),R.fmt(item.values.mg.delta)]))}
 <p>总量持平阈值 = 对照组总量 ÷ 处理组花干重。若处理同时改变含量与花重，分别测量才能区分这两条路径。实测阈值需用同一批次的对照总量和处理花干重重算。</p>
 <p>在相同发育阶段比较两组花干重、单位干重含量和单株总量。若独立重复中，处理组相对于对照组的总量变化方向与本模型相反，且差异超出观测误差，应复核分配与成分假设。</p>
 ${p.cut&&p.shade?'<p class="warnText">此处叠加了摘叶和遮阴。分开运行仅摘叶、仅遮阴两组，才能检查各自的贡献。</p>':''}</details>`:'<p>本次条件下无法稳健比较含量和花重。请先核查维持呼吸和花部生长。</p>')
}
$('command').onclick=()=>{
 modal('用一句话设置福白菊实验',`<p>本地规则可识别起点、处理日、摘叶比例、持续遮阴比例和日均温度。未提及的设置保留原值，其他植物与成分请到文献页检索。</p>
 <label>实验描述<textarea id="question">扦插苗，第 55 天摘叶 30%，遮阴 0%，日均温度 23 ℃</textarea></label>
 <div class="row wrap"><button class="tag" id="ex1">轻度摘叶</button><button class="tag" id="ex2">种子与遮阴</button><button class="tag" id="ex3">无干预对照</button></div>
 <div id="mapped"></div><button class="primary wide" id="apply">应用识别到的设置</button>`)
 let opts
 function parse(){
  let text=$('question').value.normalize('NFKC').replace(/\s+/g,'')
  const fields={},errors=[]
  if(/扦插|种苗/.test(text))fields.start='cutting'
  else if(/种子|播种|萌发/.test(text))fields.start='seed'
  const patterns={day:/第(-?\d+(?:\.\d+)?)[天日]/,cut:/(?:摘叶|去叶|移除|摘除)(?:比例|率)?(?:为)?(-?\d+(?:\.\d+)?)%/,shade:/(?:遮阴|遮光|遮荫)(?:比例|率)?(?:为)?(-?\d+(?:\.\d+)?)%/,temp:/(?:气温|温度|日均温|温度为|均温)(?:为)?(-?\d+(?:\.\d+)?)/}
  for(const [k,pat] of Object.entries(patterns)){let m=text.match(pat);if(m)fields[k]=Number(m[1])}
  if(/不(?:摘叶|去叶)/.test(text))fields.cut=0
  if(/不(?:遮阴|遮荫|遮光)/.test(text))fields.shade=0
  if(/不处理|无干预/.test(text))fields.cut=fields.shade=0
  for(const [k,n,lo,hi,step] of controls)if(k in fields&&(fields[k]<lo||fields[k]>hi||Math.abs((fields[k]-lo)/step-Math.round((fields[k]-lo)/step))>1e-6))errors.push(n+'需在 '+lo+' 到 '+hi+' 之间，步长 '+step+'。')
  if(!Object.keys(fields).length)errors.push('尚未识别条件，请参考上方示例。')
  opts={...p,...fields}
  $('mapped').innerHTML='<div class="rule"></div><h3>请核对将要运行的条件</h3><p>'+[opts.start==='cutting'?'扦插苗':'种子',`第 ${opts.day} 天摘叶 ${opts.cut}%`,`持续遮阴 ${opts.shade}%`,`${opts.temp} ℃`].join('，')+'。</p><p class="sub">只应用上面列出的条件。光量、水氮和相对光合能力沿用左栏数值。</p><p class="warnText">'+errors.join('')+'</p>'
  $('apply').disabled=!!errors.length
 }
 $('question').oninput=parse
 ;['扦插苗，第 45 天摘叶 15%，不遮阴','种子，第 60 天遮阴 20%，不摘叶','扦插苗，不摘叶，不遮阴'].forEach((x,i)=>$('ex'+(i+1)).onclick=()=>{$('question').value=x;parse()})
 $('apply').onclick=()=>{p=opts;focusLast=true;$('modal').close();update();toast('已按识别结果运行')}
 parse()
}
