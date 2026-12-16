'use strict'
const $=s=>document.getElementById(s), all=s=>[...document.querySelectorAll(s)],last=arr=>arr.at(-1)
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), e=escapeHTML
const link=(url,name)=>/^https?:\/\//i.test(url)?`<a href="${e(url)}" rel="noopener noreferrer" target="_blank">${e(name)} ↗</a>`:e(name)
const f=(v,n=2)=>Number.isFinite(v)?v.toFixed(n):'—', ratio=(v,w)=>w>1e-10&&Number.isFinite(v)?100*(v/w-1):null, pct=(v,w)=>{let x=ratio(v,w);return x==null?'无基准':(x>0.05?'+':'')+f(Math.abs(x)<0.05?0:x,1)+'%'}
const icons={down:'M8 2v8m-3-3 3 3 3-3M2 10v4h12v-4',arrow:'M2 8h12m-5-5 5 5-5 5',search:'M12 7A5 5 0 1 1 2 7a5 5 0 1 1 10 0m-1 4 4 4',play:'M4 2 14 8 4 14Z'}
all('[data-icon]').forEach(el=>el.innerHTML=`<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="${icons[el.dataset.icon]}"/></svg>`)
let toastT
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,2600)}
function modal(title,html){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
const table=(head,rows,cls='nums')=>`<div class="scroll"><table class="${cls}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`
const key=(name,col)=>`<span class="key" style="--c:${col}">${e(name)}</span>`
const badge=(t,k='')=>`<span class="badge ${k}">${e(t)}</span>`
const stepper=(id,val)=>all(`#${id} button`).forEach(b=>{b.classList.toggle('on',b.dataset.val===val);b.setAttribute('aria-pressed',b.dataset.val===val)})
const M=PlantModel, S=PlantSearch
let p={sourceScale:1,...M.defaults},a,b,t=Infinity,mode='org',acidMode='cga',selected=new Set(),focusLast=true
const controls=[
['day','处理日',10,90,1,'天','cutopts'],['cut','一次摘叶比例',0,80,5,'%','cutopts'],['shade','此后持续遮阴',0,60,5,'%','cutopts'],
['temp','日均温度',14,31,1,'℃','env'],['light','日光量',6,30,1,'mol/m²/d','env'],
['water','相对供水',0.4,1,.05,'','advopts'],['nitrogen','相对供氮',0.4,1,.05,'','advopts'],['sourceScale','相对光合能力',0.6,1.4,.05,'×','advopts']]
function paintRange(el){el.style.setProperty('--pos',100*(+el.value- +el.min)/(+el.max- +el.min)+'%')}
function sync(){
 stepper('start',p.start);$('variant').value=p.variant
 for(let [id,title,min,max,step,u] of controls){let el=$(id);el.value=p[id];$(id+'out').textContent=(step>=1?p[id]:f(p[id]))+' '+u;paintRange(el)}
 $('origin').textContent=p.start==='seed'?'种子储备驱动萌发。此入口为跨物种假设，未经福白菊实测。':'从已生根的扦插苗定植算起，以花期适采为终点。'
}
for(let [id,title,min,max,step,u,group] of controls){
 $(group).insertAdjacentHTML('beforeend',`<label class="opt"><span class="between">${title}<b id="${id}out"></b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${title}"></label>`)
 $(id).oninput=()=>{p[id]=+$(id).value;update()}
}
all('#start button').forEach(el=>el.onclick=()=>{p.start=el.dataset.val;focusLast=true;update()})
all('#mode button').forEach(el=>el.onclick=()=>{mode=el.dataset.val;selected.clear();stepper('mode',mode);draw()})
$('reset').onclick=()=>{observation=null;userNotes.trial='';p={sourceScale:1,...M.defaults};focusLast=true;mode='org';stepper('mode',mode);update()}
$('run').onclick=()=>{focusLast=true;update();toast('已按当前条件重算对照组与处理组')}
function update(){
 gsStop();sync()
 a=M.run({...p,cut:0,shade:0});b=M.run({...p})
 const A=last(a.rows),B=last(b.rows)
 if(focusLast)t=B.day
 t=Math.min(t,B.day)
 $('time').max=B.day
 $('cutNote').textContent=`第 ${p.day} 天为${b.rows[p.day]?.stage||'采收之后'}。对照组不摘叶、不遮阴。`
 $('metrics').innerHTML=`<div class="between metricLine"><h3>处理组采收结果 <small>${e(M.variants[p.variant].name)}　　相对对照组</small></h3><span class="sub">第 ${B.day} 天，采花前估算</span></div><div class="metricsGrid">`+[['flower','花干重','g / 株'],['cga','花中绿原酸','mg / g 干重'],['mg','花中绿原酸总量','mg / 株']].map(([k,label,unit])=>`<div class="m"><div class="mtitle">${label}<em>${unit}</em></div><strong>${f(B[k])}</strong><div class="sub">对照 ${f(A[k])}<b class="${B[k]<A[k]?'warnText':'greenText'}">${pct(B[k],A[k])}</b></div></div>`).join('')+'</div>'
 const checks=[...a.checks,...b.checks],fail=checks.some(x=>x.status==='fail')
 $('auditJump').innerHTML=`<h3>${fail?'发现异常，请检查':'两组碳收支复核'}</h3><p class="sub">最大残差 ${Math.max(a.summary.maxError,b.summary.maxError).toExponential(2)} g C/株。参数仍有实测缺口，数值检查不能代替田间验证。</p><a href="#audit">查阅方程和检验 →</a>`
 draw();balance();sweep();audit();refreshTrial();reason()
}
const names=['根','茎','叶','花'],colors=['#996a4b','#4580af','#138061','#de972e']
function spec(){
 const cmp=mode==='acid'
 return mode==='org'?['器官干重','g / 株',['root','stem','leaf','flower'],names,colors]:
 mode==='flow'?['当日结构碳分配','g C / 株 / 天',['toRoot','toStem','toLeaf','toFlower'],names,colors]:
 mode==='store'?['供碳与储备动员','g C / 株 / 天',['assim','remobilized','seedUse'],['光合固定','储备动员','种子动员'],[colors[2],colors[1],colors[3]]]:
 [acidMode==='mg'?'花中绿原酸总量':'花中绿原酸含量',acidMode==='mg'?'mg / 株':'mg / g 干重',[acidMode],['绿原酸'],['#8260aa']]
}
