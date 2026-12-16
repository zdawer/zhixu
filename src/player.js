// Time selection reads the precomputed treatment and control rows. No interpolation of organ pools.
const gsPaths={
 compare:'M3 4v16h18 M7 15l4-5 4 2 5-7 M7 19l4-3 4 1 5-5',
 tune:'M3 7h9m4 0h5M3 17h4m4 0h10M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 close:'M6 6l12 12M18 6 6 18',expand:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',restore:'M4 8h4V4m8 0v4h4M8 20v-4H4m16 0h-4v4',
 prev:'M6 5v14M18 5 9 12l9 7Z',next:'M18 5v14M6 5l9 7-9 7Z',play:'M7 4.6v14.8L19.5 12Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
 pin:'M5 21V4m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0',table:'M3 5h18v14H3zM3 10h18M9 5v14M3 14.5h18'
}
const gsIcon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="${['play','pause'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k==='pause'?1:1.7}"><path d="${gsPaths[k]}"/></svg>`
all('#sim [data-glyph]').forEach(el=>el.innerHTML=gsIcon(el.dataset.glyph))
const gs={playing:false,frame:0,group:'b',epoch:0,origin:0,chart:null,specimen:''}
const gsControl=$('gsPlay'),gsTime=$('time'),gsScreen=$('gsCinema'),gsDrawer=$('gsDrawer')
function gsButton(){
 const title=gs.playing?'暂停回放':t===b.rows.length-1?'从头播放生长过程':'继续播放生长过程'
 if(gsControl.title!==title){
  gsControl.title=title;gsControl.setAttribute('aria-label',title);gsControl.setAttribute('aria-pressed',String(gs.playing))
  gsControl.innerHTML=gsIcon(gs.playing?'pause':'play')
 }
}
function gsStop(){
 if(!gs.playing)return
 gs.playing=false;cancelAnimationFrame(gs.frame)
 gsButton()
}
function gsTick(now){
 if(!gs.playing||$('sim').hidden||document.hidden){gsStop();return}
 const d=gs.origin+Math.floor(Math.max(0,now-gs.epoch)*.006*Number($('gsSpeed').value))
 if(d!==t)move(d,true)
 if(t>=b.rows.length-1){gsStop();return}
 gs.frame=requestAnimationFrame(gsTick)
}
function move(i,animating=false){
 if(!animating)gsStop()
 if(!Number.isFinite(i))return
 t=Math.max(0,Math.min(Math.round(i),b.rows.length-1));focusLast=t===b.rows.length-1
 gsCursor();readout()
}
gsControl.onclick=()=>{
 if(gs.playing){gsStop();return}
 if(t>=b.rows.length-1)move(0)
 gs.playing=true;gsButton();gs.epoch=performance.now();gs.origin=t
 gs.frame=requestAnimationFrame(gsTick)
}
$('gsSpeed').onchange=()=>{gs.origin=t;gs.epoch=performance.now()}
gsTime.oninput=()=>move(Number(gsTime.value))
gsTime.onpointerdown=gsStop
gsTime.onpointermove=ev=>{
 if(ev.pointerType!=='mouse'||ev.buttons){$('gsHover').hidden=true;return}
 const bar=gsTime.getBoundingClientRect(),percent=Math.max(0,Math.min(1,(ev.clientX-bar.left-10)/(bar.width-20)))
 const label=$('gsHover')
 label.hidden=false;label.style.left='clamp(30px,'+percent*100+'%,100% - 30px)'
 label.textContent='第 '+Math.round(percent*(b.rows.length-1))+' 天'
}
gsTime.onpointerleave=()=>{$('gsHover').hidden=true}
$('prev').onclick=()=>move(t-1);$('next').onclick=()=>move(t+1);$('when').onclick=()=>move(p.day)
$('gsMarks').onclick=ev=>{const btn=ev.target.closest('button[data-day]');if(btn)move(+btn.dataset.day)}
$('gsGroup').onclick=ev=>{
 const btn=ev.target.closest('[data-group]');if(!btn)return
 gs.group=btn.dataset.group;all('#gsGroup button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
 gsCursor();readout()
}
const gsSetup=()=>{gsStop();gsDrawer.showModal();gsDrawer.scrollTop=0}
$('gsSetup').onclick=gsSetup;$('gsPreset').onclick=gsSetup
$('gsDone').onclick=()=>gsDrawer.close()
$('run').addEventListener('click',()=>gsDrawer.close())
gsDrawer.addEventListener('click',ev=>{
 const rect=gsDrawer.getBoundingClientRect()
 if(ev.target===gsDrawer&&(ev.clientX<rect.left||ev.clientY<rect.top||ev.clientX>rect.right||ev.clientY>rect.bottom))gsDrawer.close()
})
const gsZoom=()=>{const label=gsScreen.open?'退出放大':'放大植株'
 $('gsExpand').innerHTML=gsIcon(gsScreen.open?'restore':'expand')
 $('gsExpand').title=label;$('gsExpand').setAttribute('aria-label',label)
}
$('gsExpand').onclick=()=>{
 if(gsScreen.open){gsScreen.close();return}
 gsScreen.append($('growthDeck'));gsScreen.showModal();gsZoom()
 $('gsExpand').focus({preventScroll:true})
}
gsScreen.onclose=()=>{
 $('gsHome').append($('growthDeck'));gsZoom()
 if(!$('sim').hidden){draw();$('gsExpand').focus({preventScroll:true})}
}
document.addEventListener('keydown',ev=>{
 if($('sim').hidden||gsDrawer.open||$('modal').open||ev.ctrlKey||ev.metaKey||ev.altKey||ev.defaultPrevented)return
 if(ev.target.closest('input,select,button,a,textarea,summary,[contenteditable]'))return
 if(ev.code==='Space'&&!ev.repeat){ev.preventDefault();gsControl.click()}
 if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();move(t+(ev.key==='ArrowLeft'?-1:1))}
})
window.addEventListener('pagehide',gsStop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)gsStop()})
window.addEventListener('hashchange',()=>{if(location.hash!=='#sim'){gsStop();if(gsScreen.open)gsScreen.close();if(gsDrawer.open)gsDrawer.close()}})
function gsTrack(){
 const end=b.rows.length-1
 const has=Boolean(p.cut||p.shade)&&p.day<=end
 $('gsBeads').innerHTML=b.stages.map(s=>`<i style="left:${100*s.day/end}%"></i>`).join('')+(has?`<i class="gs-event" style="left:${p.day/end*100}%"></i>`:'')
 const buttons=b.stages.map((s,i)=>`<button ${s.day===end?'id="end"':''} data-day="${s.day}" style="--at:${100*s.day/end}%" title="第 ${s.day} 天 · ${e(s.label)}">${e(s.label)}<span>${s.day} d</span></button>`).join('')
 if($('gsMarks').dataset.markup!==buttons){
  $('gsMarks').innerHTML=buttons;$('gsMarks').dataset.markup=buttons
 }
 $('gsMarks').classList.toggle('gs-seed',p.start==='seed')
 $('when').disabled=!has;$('when').title=has?'跳到第 '+p.day+' 天的处理':'本季无处理'
 $('gsWhen').textContent=has?'处理日 '+p.day:'无处理'
 const condition=[p.start==='seed'?'播种':'扦插苗',p.temp+' ℃']
 if(has){if(p.cut)condition.push('摘叶 '+p.cut+'%');if(p.shade)condition.push('遮阴 '+p.shade+'%')}
 else condition.push('无处理')
 $('gsPreset').textContent=condition.join('  ·  ')
}
function draw(){
 if($('sim').hidden)return
 const [title,unit]=spec()
 $('plotTitle').innerHTML=e(title)+` <small>${unit}</small>`
 $('legend').innerHTML='<span class="lineStyle">处理组</span><span class="lineStyle dash">对照组</span>'+(mode==='acid'?`<button class="link" id="acidSwitch">切换到${acidMode==='mg'?'含量':'总量'}</button>`:'')
 if($('acidSwitch'))$('acidSwitch').onclick=()=>{acidMode=acidMode==='mg'?'cga':'mg';draw()}
 gsTrack();graph();readout()
}
function graph(){
 const [title,u,ks,ns,cs]=spec(),box=$('graph'),w=Math.max(232,box.clientWidth),h=Math.max(180,box.clientHeight||243),L=w<390?36:43,R=w-13,top=29,btm=h-27,end=b.rows.length-1
 const vals=[...a.rows,...b.rows].flatMap(r=>ks.map(k=>r[k])).filter(Number.isFinite)
 const max=Math.max(.0000001,...vals)*1.04,base=10**Math.floor(Math.log10(max/4)),unit=Math.ceil(max/4/base*4)*base/4
 const x=i=>L+(R-L)*i/end, y=v=>btm-(btm-top)*v/(unit*4)
 gs.chart={x,y,R,L,btm,ks,cs,top}
 let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}随时间变化"><defs><clipPath id="bounds"><rect x="${L-1}" y="0" width="${R-L+3}" height="${btm+2}"/></clipPath></defs>`
 for(let j=0;j<=4;j++)s+=`<path d="M${L},${y(j*unit)}H${R}" stroke="#dfe9e4" stroke-dasharray="${j?'3 4':'none'}"/><text x="${L-10}" y="${y(j*unit)+4}" text-anchor="end">${Number((j*unit).toPrecision(4))}</text>`
 const count=w<450?4:6
 for(let j=0;j<=count;j++){let d=Math.round(end*j/count);s+=`<text x="${x(d)}" y="${h-4}" text-anchor="${j===count?'end':'middle'}">${d}${j===count?' 天':''}</text>`}
 if((p.cut||p.shade)&&p.day<=end){
  const xx=x(p.day)
  s+=`<path stroke="#c48840" stroke-dasharray="4 4" d="M${xx} 25V${btm}"/><text id="gsTreatment" fill="#a56828" x="${Math.max(L+31,Math.min(R-35,xx))}" y="16" text-anchor="middle">处理日 ${p.day}</text>`
 }
 s+='<g clip-path="url(#bounds)">'
 for(const sim of [a,b])ks.forEach((k,i)=>{
  let path='',cont=false
  for(const r of sim.rows){if(!Number.isFinite(r[k])){cont=false;continue}path+=(cont?'L':'M')+f(x(r.day),1)+' '+f(y(r[k]),2);cont=true}
  s+=`<path fill="none" stroke="${cs[i]}" stroke-width="${sim===b?2.65:1.9}" stroke-linejoin="round" ${sim===a?'opacity=".64" stroke-dasharray="5 4"':''} d="${path}"/>`
 })
 box.innerHTML=s+'</g><g id="gsCursor"></g></svg>'
 const change=ev=>move((ev.clientX-box.getBoundingClientRect().left-L)/(R-L)*end)
 box.onpointermove=ev=>{if(ev.buttons&&box.hasPointerCapture(ev.pointerId))change(ev)}
 box.onpointerdown=ev=>{if(ev.button===0){box.setPointerCapture(ev.pointerId);change(ev)}}
 gsCursor()
}
function gsCursor(){
 if(!gs.chart||!$('gsCursor'))return
 const {x,y,R,L,btm,ks,cs}=gs.chart,xx=x(t),row=(gs.group==='b'?b:a).rows[t],mid=Math.max(L+22,Math.min(R-23,xx))
 const marker=$('gsTreatment')
 if(marker)marker.style.visibility=Math.abs(mid-Number(marker.getAttribute('x')))<66?'hidden':'visible'
 let s=`<path stroke="#598374" opacity=".8" d="M${xx} 24V${btm}"/><rect x="${mid-28}" y="0" width="56" height="23" rx="7" fill="#185743"/><text x="${mid}" y="16" fill="white" text-anchor="middle">${t} 天</text>`
 ks.forEach((k,i)=>{if(Number.isFinite(row[k]))s+=`<circle cx="${xx}" cy="${y(row[k])}" r="4.6" fill="${cs[i]}" stroke="white" stroke-width="1.8"/>`})
 $('gsCursor').innerHTML=s
}
function readout(){
 const r=b.rows[t],c=a.rows[t],series=gs.group==='b'?b:a,row=series.rows[t],[title,u,ks,ns,cs]=spec()
 gsTime.value=t;gsTime.setAttribute('aria-valuetext','第 '+t+' 天，'+r.stage)
 $('gsScrub').style.setProperty('--through',100*t/(b.rows.length-1)+'%')
 $('dayLabel').innerHTML='第 <strong>'+t+'</strong> 天';$('stage').textContent=r.stage
 $('prev').disabled=t===0;$('next').disabled=t===b.rows.length-1
 $('when').classList.toggle('gs-here',t===p.day&&!$('when').disabled)
 all('#gsMarks button').forEach(el=>{if(el.dataset.day===(b.stages.find(s=>s.label===r.stage)?.day+'').toString())el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})
 gsButton()
 if(gs.lastSeries!==series||gs.lastDay!==t){
  $('plant').innerHTML=plant(row,last(a.rows),series)
  $('plant').setAttribute('aria-label',(series===b?'处理组':'对照组')+' · 第 '+t+' 天 · '+r.stage+'，形态示意')
  gs.lastSeries=series;gs.lastDay=t
 }
 const n=mode==='flow'||mode==='store'?4:2
 $('gsValues').innerHTML=ks.map((k,i)=>`<div>${key(ns[i],cs[i])}<strong>${f(row[k],n)}</strong></div>`).join('')
 $('gsReadTitle').textContent='第 '+t+' 天 · 处理组与对照组读数'
 $('reading').innerHTML=table([`第 ${t} 天`,...ns.map((name,i)=>key(name,cs[i]))],[['处理组',...ks.map(k=>f(r[k],n))],['对照组',...ks.map(k=>f(c[k],n))],['相对变化',...ks.map(k=>pct(r[k],c[k]))]])+`<p class="sub">${e(title)}（${u}）。${mode==='org'?'以单株器官干重计。':mode==='flow'?'只计新形成的结构碳，不含储备、呼吸和脱落。':mode==='store'?'光合是新增输入，储备和种子动员是植株内部转移。':'无花时含量没有定义。绿原酸动力学为待检验的假设。'} 形态图仅示意生长进程，株高和花朵数量未经实测校准。</p>`
}
