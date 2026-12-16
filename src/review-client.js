;(function(G){
'use strict'
const el=id=>document.getElementById(id),meta=name=>document.querySelector('meta[name="'+name+'"]')?.content
const token=meta('plant-session'),local=!!token&&location.hostname==='127.0.0.1'&&location.protocol==='http:',ready=local&&meta('plant-key-ready')==='yes'
const info=!local?'当前为文件预览。请双击同目录的「node server/proxy.cjs」，从启动窗口打开本机工作台。':!ready?'本次启动跳过了密钥。请关闭启动窗口，重新双击「node server/proxy.cjs」，只在启动窗口粘贴新的密钥。':'本机服务已载入密钥。核验只查询模型信息，不发送研究材料。'
const target={auto:'autoReply',design:'designReply',models:'modelsReply',literature:'reply'},names={auto:'自动研究',design:'试验方案',models:'模型比较',literature:'文献证据'}
const rev={auto:0,design:0,models:0,literature:0}
let model='gpt-5-nano',verified='',busy=false
G.getLeafTalkModel=()=>model
function update(){
 const btn=el('apiStatus')
 btn.dataset.state=verified===model?'verified':ready?'loaded':'off'
 btn.title=verified===model?'已核验模型 '+model:info
}
function modelValid(m){return /^gpt-[a-z0-9][a-z0-9.-]{0,63}$/i.test(m)}
async function post(route,body){
 if(!ready)throw Error(info)
 if(busy)throw Error('上一项审阅尚未完成。')
 busy=true
 try{
  const r=await fetch('/api/'+route,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(120000),headers:{'Content-Type':'application/json','X-Plant-Session':token},body:JSON.stringify(body)})
  const a=await r.json()
  if(!r.ok)throw Error(a.error||'接口没有返回结果。')
  return a
 }catch(err){if(err.name==='TimeoutError')throw Error('请求超时，未自动重试。');if(err instanceof TypeError||err instanceof SyntaxError)throw Error('无法联系本机服务。请确认启动窗口仍在运行。');throw err}
 finally{busy=false}
}
function settings(){
 modal('OpenAI 设置','<p id="cloudInfo"></p><label>模型 ID<input id="cloudModel" spellcheck="false" autocomplete="off" maxlength="68"></label><p class="sub">默认用 gpt-5-nano，可改为项目有权限的 GPT 模型。设置仅本页有效。模型可见性核验无法保证生成额度或网页检索权限。</p><div class="row wrap"><button id="cloudTest">核验模型访问</button><button id="cloudApply" class="primary">应用设置</button></div><p role="status" id="cloudCheckText"></p><p class="sub">密钥仅由启动服务使用。先在相应页面预览材料，确认后才调用审阅。每次生成和网页检索可能计费。</p><a class="cloudLink" href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">管理密钥 ↗</a>　<a class="cloudLink" href="https://platform.openai.com/usage" target="_blank" rel="noopener noreferrer">查看用量 ↗</a>')
 el('cloudInfo').textContent=info
 const input=el('cloudModel'),test=el('cloudTest'),apply=el('cloudApply'),status=el('cloudCheckText')
 input.value=model;test.disabled=!ready
 if(verified===model)status.textContent='已核验 '+model+' 的模型访问。'
 input.oninput=()=>{status.textContent=''}
 function value(){
  const v=input.value.trim()
  if(!modelValid(v)){status.textContent='请填写以 gpt- 开头的模型 ID。此处无需输入密钥。';return null}
  return v
 }
 apply.onclick=()=>{const v=value();if(v){model=v;update();el('modal').close()}}
 test.onclick=async()=>{
  const v=value();if(!v)return
  test.disabled=apply.disabled=input.disabled=true;status.textContent='正在查询模型…'
  try{await post('check',{model:v});verified=v;model=v;status.textContent='已核验并应用 '+v+'。尚未发送研究材料。'}
  catch(ex){if(verified===v)verified='';status.textContent=ex.message}
  finally{test.disabled=apply.disabled=input.disabled=false;update()}
 }
}
function models(){
 const study=G.litSource()
 if(!study)throw Error('请先在作物建模页计算。')
 const {ref:r,run}=study
 return {物种:r.species,品种:r.cultivar,文献:{标题:r.reference.title,DOI:r.reference.doi,参数表:r.reference.table,页码:r.reference.page},
  参数:r.params,参数注释:r.reference.notes,方程:r.equations.map(({page,no,lhs,rhs,kind})=>({page,no,lhs,rhs,kind})),假设:r.assumptions,
  比较方法:r.method,计量:'收获干重与地上干重为 g/m²，天数为日步长模拟。未提供现场观测原值及逐日天气，无法独立复算。',系统首选:run.top,当前选择:r.pick,
  候选:run.models.map(m=>({编号:m.id,名称:m.name,有效:m.valid,停用关系:m.removed,原因:m.why,天数:m.days,地上干重:m.mass,收获干重:m.harvest}))}
}
G.clearCloud=mode=>{
 rev[mode]++
 const box=el(target[mode]);box.replaceChildren();if(mode!=='literature')box.hidden=true
}
function render(box,a,mode,body){
 const heading=document.createElement('h3'),sub=document.createElement('small'),article=document.createElement('article'),dl=document.createElement('button')
 const flag=a.searched?'已执行网页检索':body.web?'未确认执行网页检索':'仅按发送材料审阅'
 heading.textContent='AI 审阅 · '+names[mode]
 sub.textContent=a.model+'　/　'+flag+'　/　供人工核对，未改动计算结果'
 const refs=a.refs.slice().sort((a,b)=>a.end-b.end)
 let pos=0
 const addLink=(r,i,full)=>{
  const link=document.createElement('a');link.textContent=full?'['+(i+1)+'] '+r.title:' ['+(i+1)+'] '
  link.href=r.url;link.title=r.title;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','来源 '+(i+1)+' '+r.title);article.append(link)
 }
 refs.forEach((r,i)=>{article.append(a.text.slice(pos,r.end));addLink(r,i,false);pos=r.end})
 article.append(a.text.slice(pos))
 if(refs.length){article.append('\n\n网页来源');refs.forEach((r,i)=>{article.append('\n');addLink(r,i,true)})}
 dl.textContent='下载审阅记录'
 const record=[heading.textContent,sub.textContent,new Date().toLocaleString('zh-CN'),article.innerText||article.textContent,...refs.map((r,i)=>'['+(i+1)+'] '+r.url),'本次请求材料',JSON.stringify(body.payload,null,2)].join('\n\n')
 dl.onclick=()=>save('植序-'+names[mode]+'-审阅记录.txt','\uFEFF'+record,'text/plain')
 box.replaceChildren(heading,sub,article,dl)
}
function preview(mode){
 let payload
 try{payload=mode==='auto'?G.makeAutoPayload():mode==='models'?models():mode==='literature'?G.makeLitPayload():G.makeDesignPayload()}
 catch(ex){toast(ex.message);return}
 const current=rev[mode],m=model
 modal('预览发送材料 · '+names[mode],'<p id="cloudSummary"></p><pre id="cloudPreview" tabindex="0"></pre><label class="cloudCheck"><input id="cloudWeb" type="checkbox">允许 OpenAI 补查公开网页</label><p class="sub">勾选后模型可自行决定是否搜索。搜索词可能交给搜索服务。请确认材料可外发，删除敏感或未经授权的内容。生成及搜索可能计费。</p><p id="cloudError" role="status"></p><div class="row wrap"><button id="cloudConfig">OpenAI 设置</button><button class="primary" id="cloudSend">发送并审阅</button></div>')
 el('cloudPreview').textContent=JSON.stringify(payload,null,2)
 el('cloudSummary').textContent='将以下研究材料与审阅要求发送给 OpenAI · '+m+'。'+(mode==='literature'?'摘录每条最多 900 字。':'不含手写研究笔记或逐日原始记录。')
 const send=el('cloudSend'),error=el('cloudError')
 el('cloudConfig').onclick=()=>{el('modal').close();settings()}
 if(!ready){send.disabled=true;error.textContent=info;return}
 if(new Blob([JSON.stringify(payload)]).size>47700){send.disabled=true;error.textContent='材料过长，请缩小情景库或减少摘录。';return}
 if(!Object.values(payload).some(x=>Array.isArray(x)&&x.length)&&mode==='literature')error.textContent='未找到可用来源。请先添加摘录，或允许补查网页。'
 send.onclick=async()=>{
  if(current!==rev[mode]){error.textContent='输入已更新，请重新预览。';return}
  if(busy){error.textContent='上一项请求尚未完成，请稍后再试。';return}
  const web=el('cloudWeb').checked
  if(mode==='literature'&&!payload.来源.length&&!web){error.textContent='请先加入资料或允许补查网页。';return}
  send.disabled=true
  const body={mode,model:m,payload,web},box=el(target[mode]),version=++rev[mode]
  el('modal').close();box.hidden=false;box.textContent='正在审阅 · '+m+'　更改研究输入后将忽略此结果。'
  box.scrollIntoView({block:'center',behavior:'smooth'})
  try{const result=await post('review',body);if(version===rev[mode])render(box,result,mode,body)}
  catch(err){if(version===rev[mode])box.textContent='审阅未完成。'+err.message}
 }
}
G.nxAI=()=>preview('auto');el('apiStatus').onclick=settings
el('ask').onclick=()=>preview('literature')
el('cloudDesign').onclick=()=>preview('design')
el('cloudModels').onclick=()=>preview('models')
el('share').onchange=()=>G.clearCloud('literature')
update()
})(window)
