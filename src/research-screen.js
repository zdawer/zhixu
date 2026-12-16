(function(G){
'use strict'
const $=id=>document.getElementById(id),val=id=>$(id).value.trim()
const esc=NxShow.esc
let latest=null,context=null,ctl,version=0,currentName='大豆'
const token=document.querySelector('meta[name="plant-session"]')?.content,host=token&&location.hostname==='127.0.0.1'&&location.protocol==='http:'
const data=G.StudyData
const message=(s='')=>{$('nxNotice').hidden=!s;$('nxNotice').textContent=s}
const mode=()=>{$('nxMode').textContent=$('nxOnline').checked?'免 API 费用':'浏览器计算';$('nxOnline').title=host?'检索公开全文与田间观测，仅发送物种和检索词。':'请通过node server/proxy.cjs 开启网络检索。'}
$('nxOnline').disabled=!host;$('nxOnline').checked=!!host;$('nxOnline').onchange=mode;mode()
if(!host)$('nxScope').textContent='演示版使用内置题录、已整理的方程和观测数据。可在文献检索页查询公开题录，或自行导入研究数据。'
function adjust(open){$('nxOptions').hidden=!open;$('nxAdjust').setAttribute('aria-expanded',String(open))}
$('nxAdjust').onclick=()=>adjust($('nxOptions').hidden)
$('nxPlant').onfocus=()=>$('nxPlant').select()
function checkName(){
 const name=val('nxPlant')
 if(!name||name===currentName)return
 if(val('nxRows')||$('nxText').files.length||val('nxAlias')||val('nxBorrow')){
  if(!confirm('切换物种将清空旧物种的观测、补充学名、导入全文和参照作物。是否切换？')){$('nxPlant').value=currentName;return false}
  for(const id of ['nxAlias','nxBorrow','nxRows','nxText','nxLabel'])$(id).value=''
 }
 currentName=name
}
$('nxPlant').onchange=checkName
function readInput(demo){
 const name=val('nxPlant'),alias=val('nxAlias'),target=val('nxTarget'),borrow=val('nxBorrow')
 const ok=/^[\p{L}][\p{L} .'-]{0,74}$/u
 if(!ok.test(name)||(alias&&!ok.test(alias))||(borrow&&!ok.test(borrow))||[name,alias,target,borrow].some(v=>/sk-|bearer /i.test(v))||target&&!/^[\p{L}0-9][\p{L}0-9 .'-]{0,49}$/u.test(target))throw Error('请只填植物名与简短的检索词。')
 const weather={t:$('nxTemp').valueAsNumber,rad:$('nxRad').valueAsNumber,arid:$('nxDry').valueAsNumber}
 if(!Object.values(weather).every(Number.isFinite))throw Error('请完整填写情景环境。')
 return {name,alias,target,borrow,depth:Number($('nxDepth').value),weather,rows:GrowthStudy.parseUser(val('nxRows')),label:val('nxLabel'),online:!demo&&!!host&&$('nxOnline').checked}
}
async function retrieve(path,input,signal){
 try{
 const resp=await fetch('/api/'+path,{method:'POST',redirect:'error',credentials:'omit',headers:{'Content-Type':'application/json','X-Plant-Session':token},body:JSON.stringify({species:input.alias||input.name,depth:input.depth,target:path==='papers'?input.target:''}),signal})
 const result=await resp.json()
 if(!resp.ok)return {notice:result.error}
 if(result.cached)result.notice='本次启动内 15 分钟缓存。'+result.notice
 return result
 }catch{return {notice:(path==='papers'?'全文':'观测')+'网络检索未完成。'}}
}
function extractFile(raw,file,i,labels){
 const name=file.name,id='本机资料 '+(i+1)
 const paper={id,title:name,lines:[],tables:[],excerpt:''}
 if(name.toLowerCase().endsWith('.xml')){
  if(/<!ENTITY/i.test(raw))throw Error('不支持含自定义实体的 XML。')
  const xml=new DOMParser().parseFromString(raw,'application/xml')
  if(xml.querySelector('parsererror')||!xml.querySelector('article'))throw Error('请提供有效 JATS XML 文章。')
  const clean=t=>(t?.textContent||'').replace(/\s+/g,' ').trim()
  paper.title=clean(xml.querySelector('article-title'))||name
  paper.cards=G.parseLocalPaper(raw,labels,paper.id,paper.title)
  paper.excerpt=clean(xml.querySelector('abstract')).slice(0,1800)
  const doi=clean(xml.querySelector('article-id[pub-id-type="doi"]'))
  if(/^10\.\d+\//.test(doi))paper.doi=doi
  paper.lines=[...xml.querySelectorAll('body p,body disp-formula')].slice(0,1400).map((t,i)=>({loc:'正文 '+(i+1),text:clean(t).slice(0,1000)}))
  for(const [j,t] of [...xml.querySelectorAll('table-wrap')].slice(0,25).entries()){
   if(t.querySelector('[rowspan],[colspan]'))continue
   const cols=r=>[...r.querySelectorAll('th,td')].slice(0,60).map(clean)
   const tr=[...t.querySelectorAll('tr')].slice(0,500)
   if(tr.length>1)paper.tables.push({loc:clean(t.querySelector('label'))||'表 '+(j+1),headers:cols(tr[0]),rows:tr.slice(1).map(cols)})
  }
 }else{
  const lines=raw.replace(/\r/g,'').split('\n')
  paper.excerpt=raw.slice(0,1800)
  paper.lines=lines.slice(0,6000).map((text,i)=>({text:text.slice(0,700),loc:'第 '+(i+1)+' 行'}))
  for(let j=0;j<lines.length&&paper.tables.length<24;j++){
   const sep=lines[j].includes('\t')?'\t':','
   if(!/(day|das|dap|天|日)/i.test(lines[j])||!lines[j].includes(sep))continue
   const headers=lines[j].split(sep).map(x=>x.trim()),rows=[]
   for(let k=j+1;k<lines.length&&rows.length<500;k++){
    const r=lines[k].split(sep).map(x=>x.trim())
    if(r.length!==headers.length)break
    rows.push(r)
   }
   if(rows.length)paper.tables.push({loc:'第 '+(j+1)+' 行',headers,rows})
  }
 }
 return paper
}
function bindLibrary(a){
 const s=a.screen
 if(!s)return
 const first=$('nxBody').querySelector('.nx-counts')
 if(!first)return
 const actions=document.createElement('div')
 actions.className='nx-lib-actions'
 const btn=(label,handler)=>{
  const b=document.createElement('button')
  b.textContent=label;b.type='button';b.onclick=handler
  actions.append(b)
 }
 const next=[4,12,24,48].find(n=>n>s.limit)
 if(next&&s.attempted.length<s.rank.length)btn('继续读取至 '+Math.min(next,s.rank.length)+' 篇',()=>start(false,next))
 if(s.catalog.length)btn('导出 '+s.catalog.length+' 条题录 ↓',()=>{
  const safe=x=>/^[=+@\-\t\r]/.test(String(x))?"'"+x:x
  csv('植序-'+a.query+'-主题题录',[['论文编号','题名','年份','链接','通过题名初筛','取得正文','取得证据片段','参与时间拟合','执行原文关系','参与截光比较','数据库','检索日期','主题','DOI','全文处理结果'],...s.catalog.map(p=>[p.id,safe(p.title),p.year,p.url,...[s.rank,s.bodies,s.usable,s.inFit,s.executed||[],s.compared||[]].map(g=>g.includes(p.id)?'是':'否'),safe(p.dbs?.join(" / ")||s.source),s.at,safe((p.topics||[]).map(k=>s.topics.find(x=>x.id===k)?.label||k).join(" / ")),safe(p.doi||""),safe(s.disposition?.[p.id]?.state||(s.failed.includes(p.id)?'全文未取得':'仅题录'))])])
 })
 first.after(actions)
}

async function start(demo=false,more=0){
 const id=++version
 ctl?.abort();ctl=new AbortController()
 const {signal}=ctl
 const notice=t=>{if(id===version)$('nxProgressMsg').textContent=t}
 let input
 try{
  message()
  input=more?{...context.input,depth:more}:readInput(demo)
  const files=more?[]:[...$('nxText').files]
  if(files.length>5||files.some(f=>f.size>5000000||!/\.(xml|txt)$/i.test(f.name)))throw Error('一次最多导入 5 篇，单篇不超过 5 MB，格式为 TXT 或 JATS XML。')
  const extra=more?context.extra:[]
  for(const [i,f] of files.entries())extra.push(extractFile(await f.text(),f,i,GrowthStudy.names(input.alias||input.name)))
  if(id!==version)return
  $('nxGo').disabled=true;$('nxProgress').hidden=!!demo
  $('nxWork').hidden=true
  $('nxForm').querySelectorAll('input,button,textarea,select').forEach(x=>x.disabled=true)
  notice(more?'继续读取同一检索的开放全文并复算模型…':input.online?'正在按主题检索 PMC、PubMed 和 Crossref，筛选后最多读取 '+input.depth+' 篇…':'正在匹配文献、参数表和生长记录…')
  const [docs,pub,obs]=await Promise.all([more?context.docs:G.nxDocs(),input.online?retrieve('papers',input,signal):{notice:'仅使用本机资料，未查询公开数据库。'},more?context.obs:input.online&&!input.rows.length?retrieve('observations',input,signal):{}])
  if(signal.aborted||id!==version)return
  const key=GrowthStudy.names(input.alias||input.name)[1]
  const stock=Object.hasOwn(G.OfflineCards,key)?G.OfflineCards[key]:undefined
  if(stock&&!pub.records?.length){
   pub.records=G.parseLibrary(stock.names);pub.names=stock.names
   pub.notice=(pub.notice||'')+' 已在本机载入 '+pub.records.length+' 篇原文摘录。'
  }
  if(stock&&!input.rows.length&&!obs.series?.length){
   obs.series=stock.series
   obs.notice=(obs.notice||'')+' 本机留存的 DSSAT 同物种观测。'
  }
  notice('正在提取关系、运行候选模型并检验结果…')
  await new Promise(resolve=>setTimeout(resolve,20))
  if(signal.aborted||id!==version)return
  if(more&&(!pub.stats||!latest.screen.bodies.every(id=>pub.stats.bodies.includes(id))))throw Error('补充检索未能完整保留首轮证据，原结果已保留。请稍后重试。')
  const prior=more?latest.choices[latest.selected]:null
  latest=GrowthStudy.study({input,docs,files:extra,publications:pub,observed:obs,example:data})
  if(prior){
   const n=latest.choices.findIndex(x=>x.kind===prior.kind&&(x.kind==='mech'?x.cultivar===prior.cultivar:x.record.source===prior.record.source&&x.record.title===prior.record.title))
   if(n>=0)latest.selected=n
  }
  context={docs,extra,input,obs}
  if(more)$('nxDepth').value=String(more)
  latest.demo=demo
  draw()
  if(!demo){
   adjust(false)
   $('nxProgress').hidden=true
   requestAnimationFrame(()=>{
    if(version!==id||location.hash!=='#studio')return
    const box=more?$('nxBody').querySelector('.nx-counts')?.closest('details'):null
    if(box)box.open=true
    const y=window.scrollY+(box||$('nxWork')).getBoundingClientRect().top-document.querySelector('header').getBoundingClientRect().height-12
    window.scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
   })
  }
 }catch(ex){if(version===id){message(ex.message);if(!demo)adjust(true);$('nxWork').hidden=!latest}}
 finally{
 if(version===id){
  $('nxForm').querySelectorAll('input,button,textarea,select').forEach(x=>x.disabled=false)
  $('nxOnline').disabled=!host;$('nxProgress').hidden=true
  if(signal.aborted){$('nxWork').hidden=!latest;message('检索已停止。保留上次完成的研究。')}
 }}
}
$('nxForm').onsubmit=ev=>{ev.preventDefault();if(checkName()!==false)start()}
$('nxStop').onclick=()=>ctl?.abort()
for(const b of document.querySelectorAll('[data-sample]'))b.onclick=()=>{$('nxPlant').value=b.dataset.sample;if(checkName()!==false)$('nxForm').requestSubmit()}
function draw(){
 const a=latest,u=a.choices[a.selected],field=u?.kind==='fit'
 G.clearCloud?.('auto')
 $('nxWork').hidden=false
 $('nxType').textContent=(a.demo?'内置示例':u?(u.bridge?'论文与田间对照':field?'观测拟合':u.borrow?'跨物种假设':'机制模拟'):'待补资料')+'　/　'+NxShow.scopeText(a)
 $('nxTitle').innerHTML=esc(a.query)+(a.labels[2]&&!/[\u4e00-\u9fa5]/.test(a.labels[2])?'<em>'+esc(a.labels[2])+'</em>':'')
 const warnings=[...(u?.warnings||[]).filter(t=>!u.bridge||!t.startsWith('测试误差明显'))]
 if(a.input.online&&!a.screen)warnings.push(a.fulltext||'未检得可处理的开放全文。')
 if(a.input.alias&&a.query!==a.input.alias)warnings.push('本次按所填别名 '+a.input.alias+' 检索。请核实其与 '+a.query+' 对应。')
 if(a.input.online&&!field&&/超时|未完成|下载失败|未能下载/.test(a.observations||''))warnings.push(a.observations)
 $('nxNote').innerHTML=warnings.length?'<details class="nx-caution" '+(u?.borrow||a.input.alias||!u?'open':'')+'><summary>'+esc((warnings.some(v=>v.includes('极差'))?'重复观测差异较大':u?.borrow?'跨物种借用，仅作假设':warnings.some(v=>v.includes('检索'))?'检索提醒':'数据与适用范围')+'　·　'+warnings.length+' 条提示')+'</summary><ul>'+warnings.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul></details>':''
 let switcher=''
 if(a.choices.length>1){
  switcher='<label class="nx-switch">研究依据<select id="nxSelect">'+a.choices.map((c,i)=>'<option value="'+i+'" '+(i===a.selected?'selected':'')+'>'+esc(c.kind==='fit'?('观测 · '+c.rows.length+' 个日期　'+c.record.title.slice(0,54)):('机制 · '+(c.borrow||a.query)+' '+c.cultivar))+'</option>').join('')+'</select></label>'
 }
 $('nxBody').innerHTML=switcher+NxShow.render(a)+'<div class="nx-actions"><button id="nxRefs">查看文献检索 ↗</button>'+(u?.kind==='mech'?'<button id="nxDeep">进入作物建模 ↗</button>':'')+'<button id="nxJson">保存复算记录 ↓</button></div>'
 bindLibrary(a)
 if($('nxSelect'))$('nxSelect').onchange=()=>{a.selected=+$('nxSelect').value;draw()}
 $('nxRefs').onclick=()=>{$('species').value=a.query;$('target').value=a.input.target;discover(true);location.hash='find'}
 if(a.screen){
   $('nxRefs').textContent='查看本次检索与题录 ↑'
   $('nxRefs').onclick=()=>{const box=$('nxBody').querySelector('.nx-counts').closest('details');box.open=true;box.scrollIntoView({block:'start',behavior:'smooth'})}
  }
 if($('nxDeep'))$('nxDeep').onclick=()=>G.nxDeep(u.borrow||a.input.alias||a.query,u.weather,u.cultivar)
 $('nxJson').onclick=()=>save('植序-'+a.query+'-研究记录.json',JSON.stringify(a,null,2),'application/json')
}
G.makeAutoPayload=()=>{
 const a=latest,selection=a.choices[a.selected],u=selection?.bridge||selection,m=u?NxShow.best(u):null
 return {研究物种:a.query,检索名:a.input.alias||a.query,已执行原文:a.articles.filter(d=>!d.cards.some(c=>c.synthetic)).slice(0,6).map(d=>[d.id,d.doi,d.origin,d.cards.slice(0,3).map(c=>[c.formula,c.formulaLoc,c.parameters.map(p=>[p.key,p.value,p.unit])])]),模式:u?.conditional?'以实测 LAI 为输入的条件重建，无逐日辐射，不宜视作未来预报':u?(u.kind==='fit'?'观测拟合':'机制模拟'):'证据缺口',参照作物:u?.borrow,
 推荐:m?.name,规则:u?.scoreRule,候选摘要:u?.models.map(z=>({名称:z.name,有结果:z.valid,验证误差:z.validationRMSE,总分:z.score,保留关系:z.count,模拟收获干重:z.harvest,扰动通过:z.passed})),单位:'干重和误差以 g/m² 计',
 选定方程:u?.equation||m?.equation||u?.equations?.map(q=>({页:q.page,左:q.lhs,右:q.rhs})),参数:m?.params||u?.parameters,留出测试误差:u?.testRMSE,样本数:u?.rows?.length,验证:u?.rounds?.map(r=>r.summary),注意:u?.warnings,
 论文:u?.reference?.doi,观测来源:u?.record?.source,来源:[...a.sources,...a.refs].slice(0,6).map(v=>[v.id,v.title,v.doi]),方程线索:a.evidence.equations.slice(0,5),缺口:a.gaps.slice(0,5)}
}
$('nxSave').onclick=()=>{
 const box=document.createElement('div')
 box.innerHTML=NxShow.render(latest)
 box.querySelectorAll('.nx-list>details').forEach(d=>d.open=true)
 const title=esc(latest.query)+' · 植序研究报告'
 const extra=$('autoReply').querySelector('article')?'<h2>附录 · AI 复核，未更改排名</h2><p>'+esc($('autoReply').querySelector('small').textContent)+'</p><article style="white-space:pre-wrap">'+$('autoReply').querySelector('article').innerHTML+'</article>':''
 const info=esc($('nxType').textContent+'　/　'+new Date(latest.time).toLocaleString('zh-CN')+'　'+$('nxNote').textContent)
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title}</title><style>${document.querySelector('style').textContent}</style></head><body><main class="nx-report"><h1>${title}</h1><p>${info}</p>${box.innerHTML}${extra}<p>仅供研究讨论。报告保留导出时所选资料及模型，其他序列另见 JSON。可用浏览器打印或另存为 PDF。</p></main></body></html>`
 save('植序-'+latest.query+'-研究报告.html',html,'text/html')
}
$('nxAI').onclick=()=>G.nxAI()


function home(){document.body.classList.toggle('nx-home',location.hash==='#studio');if(location.hash==='#studio'&&!latest&&!ctl)start(true)}
window.addEventListener('hashchange',home);home()
})(window)
