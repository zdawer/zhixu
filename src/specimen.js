// Original botanical plate. Stage and organ pools control the illustration;
// silhouettes are illustrative, not predictions of dimensions or organ count.
function plant(r, final, series){
 const cap=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>(v=cap(v),v*v*(3-2*v))
 const fmt=v=>Math.round(v*100)/100
 const phase=(name,fallback)=>series?.stages?.find(z=>z.label===name)?.day??fallback
 const emergence=phase('出苗',0),fromSeed=!!emergence,budDay=phase('现蕾',.58*final.day),openDay=phase('开花',.78*final.day)
 const age=cap((r.day-emergence)/Math.max(1,final.day-emergence))
 const ratio=(v,last,pow)=>Math.pow(cap(v/Math.max(last,1e-12)),pow)
 const leafMass=cap(r.leaf/Math.max(1e-10,1.62*r.stem),0,1.08)
 const rootMass=ratio(r.root,final.root,.35),stemMass=ratio(r.stem,final.stem,.34)
 const development=cap(age/.89)
 const size=fromSeed?.112+.57*development+.318*stemMass:.15+.48*development+.37*stemMass
 const bud=cap((r.day-budDay)/Math.max(1,openDay-budDay)), opening=cap((r.day-openDay)/Math.max(1,final.day-openDay))
 const prefix='zyFlora'+(final===series?.rows?.at(-1)?'A':'B')
 const use=(id,transform='',args='')=>`<use href="#${prefix}${id}" transform="${transform}" ${args}/>`
 const fill=name=>'url(#'+prefix+name+')'
 const gradient=(id,a,b,c,axis='x1="0" y1="0" x2="1" y2=".36"')=>`<linearGradient id="${prefix}${id}" ${axis}><stop stop-color="${a}"/><stop offset=".51" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
 let defs=gradient('Velvet','#226144','#477e43','#144e38')+gradient('Jade','#417b49','#709944','#286e4c')+gradient('Lime','#67a069','#96b55f','#428253')+gradient('Eye','#b97912','#f0ba39','#d89416')+gradient('Outer','#cbd6c9','#f6f7ed','#e4e7dd')+gradient('Inner','#e2e1cd','#ffffff','#fffef4')+gradient('Pearl','#f5e7b9','#fffefb','#fffced')+gradient('Wood','#705126','#c99b66','#956d41')
 const tendon='M0 0Q-3 -31 5 -80M-.6 -14Q9 -16 18 -23M-1 -17Q-10 -18 -18 -21M-.8 -27Q13 -30 25 -44M-.7 -26Q-12 -29 -23 -40M.2 -38Q10 -41 20 -55M.3 -37Q-10 -41 -18 -53M2 -52Q11 -56 15 -65M2 -51Q-6 -56 -10 -65M3 -63Q1 -68 -2 -72'
 defs+=`<g id="${prefix}Blade"><path d="M0 0Q1 -8 -8 -12Q-17 -13 -20 -17L-15 -17L-24 -24Q-20 -25 -13 -23L-15 -26L-5 -23Q-10 -28 -22 -31L-19 -34L-26 -38L-23 -39L-29 -46Q-23 -44 -17 -44L-18 -48Q-11 -47 -6 -40Q-8 -45 -15 -48L-14 -50L-22 -61L-15 -59L-17 -63L-8 -58Q-16 -67 -13 -73L-9 -68L-9 -72L-1 -64L-3 -77L0 -74Q1 -80 7 -86L8 -78L11 -80Q12 -74 9 -70L17 -75L16 -70L20 -71Q18 -62 9 -56L18 -60L17 -57L27 -62L24 -53L27 -55Q24 -47 14 -42L22 -46L22 -42L33 -47Q30 -39 25 -36L28 -36Q23 -30 15 -28L18 -26Q13 -25 11 -22L22 -25L21 -22L26 -23Q23 -16 13 -13L15 -11Q4 -11 0 0Z" stroke="#23523c" stroke-opacity=".58" stroke-width=".75" stroke-linejoin="round"/>
 <path d="M0 0Q-3 -31 5 -80Q6 -63 2 -43Q1 -20 0 0" fill="#143b30" opacity=".35"/>
 <path d="M-1 -26Q-9 -32 -24 -42Q-5 -35 -1 -26M1 -30Q13 -30 27 -42Q12 -36 1 -30M0 -42Q-9 -47 -19 -58Q-9 -46 0 -42M2 -54L16 -67L8 -58Z" fill="#cfe29c" opacity=".23"/>
 <path d="${tendon}" fill="none" stroke="#d4e8a6" stroke-width="1.12" opacity=".83"/>
 <path d="M-10 -30L-16 -39M-15 -33L-23 -35M-9 -42L-17 -47M12 -33L17 -40M12 -33L20 -34M11 -46L19 -49M-5 -57L-7 -64M-10 -18L-17 -19M7 -57L12 -60" fill="none" stroke="#dbebb6" stroke-width=".7" opacity=".74"/></g>`
 // Curved ray florets, arranged along several staggered whorls.
 defs+=`<g id="${prefix}Ray"><path d="M0 0C-1 -7 -5 -19 -4.5 -30Q-4 -39 -.6 -41.8L.5 -40.6Q3.3 -42 4.8 -37Q8 -26 2.9 -10Q1 -3 0 0Z" stroke="#879781" stroke-opacity=".64" stroke-width=".67"/><path d="M.1 -9Q4 -25 1 -38M0 -11Q.1 -29 -1 -35" stroke="#a7ac83" stroke-width=".66" opacity=".38" fill="none"/></g>`
 let corolla=''
 for(const [ring,n,s,paint] of [[0,19,1,'Outer'],[1,17,.89,'Inner'],[2,14,.68,'Inner'],[3,11,.49,'Pearl']]){
  corolla+=' <g fill="'+fill(paint)+'">'
  for(let j=0;j<n;j++){
   const tilt=j*360/n+ring*11+Math.cos(j*35)*2.4
   corolla+=use('Ray',`rotate(${fmt(tilt)}) scale(${fmt((1.19-ring*.084)*(j%3===0?-1:1))} ${fmt(s*(1+.073*Math.sin(j*2.45)))})`)
  }
  corolla+='</g>'
 }
 corolla+=`<ellipse rx="10" ry="9.3" fill="${fill('Eye')}" stroke="#d69e2b" stroke-width=".98"/>`
 for(let j=0;j<42;j++){
  const a=j*2.39996,d=Math.sqrt(j/42)*9.5
  corolla+=`<circle cx="${fmt(d*Math.cos(a))}" cy="${fmt(d*Math.sin(a)*.96)}" r="${j%3===0?1.26:1.03}" fill="${['#fff09d','#fdcf4b','#f5b522','#e7991d','#fbd868'][j%5]}" stroke="#b87118" stroke-width=".3"/>`
 }
 defs+=`<g id="${prefix}Crown">${corolla}</g>
 <g id="${prefix}Bud"><path d="M0 1C-11 -1 -15 -19 -1 -21C14 -22 14 -4 0 1" fill="${fill('Lime')}" stroke="#3f7149" stroke-width=".65"/>
 <path d="M-7 -15Q-6 -20 0 -20Q5 -20 8 -16L5 -17L2 -14L0 -17L-3 -14Z" fill="#e1e5af"/>
 <path d="M0 1Q-4 -2 -9 -14L-4 -8L-5 -17Q-3 -16 0 -9L3 -18Q5 -12 5 -8L10 -14Q8 -5 0 1" fill="${fill('Jade')}" stroke="#476635" stroke-width=".52"/><path d="M-1 0L-4 -9M0 0L2 -11M1 -1L7 -8" stroke="#adbc67" fill="none" stroke-width=".8"/></g>`
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="福白菊生长示意，第 ${r.day} 天" viewBox="0 0 300 330" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>
 <path d="M13 251Q100 246 150 250T287 251Q200 260 151 256T13 251" fill="#c8bb8a" fill-opacity=".25"/>
 <path d="M10 251Q97 248 150 251T290 251" fill="none" stroke="#acaa7e" stroke-width="1.05" opacity=".65"/>
 <ellipse cx="150" cy="251" rx="${fmt(25+54*size)}" ry="4" fill="#937b42" opacity=".12"/>`
 for(let j=0;j<36;j++)svg+=`<circle cx="${fmt(150+Math.sin(j*8.3)*(102+18*Math.cos(j*2)))}" cy="${fmt(251+Math.pow((j%17)/17,2)*47)}" r="${fmt(.58+.3*Math.sin(j*.64))}" fill="#9f7951" opacity=".42"/>`
 if(fromSeed&&r.day<emergence){
  const k=cap(r.day/emergence)
  return svg+`<g transform="translate(150 263)"><path d="M7 -3C21 3 -1 8 6 25Q9 34 -3 39" transform="scale(${fmt(k)})" stroke="#ae8049" stroke-width="2.5" fill="none"/><path d="M-10 1C-6 -9 7 -5 13 -3Q-2 8 -10 1" fill="${fill('Wood')}" stroke="#8f6737" stroke-width="1.2"/><path d="M-7 0Q-2 -3 10 -3" stroke="#f7d198" fill="none"/></g></svg>`
 }

 // Lateral roots radiate from the collar and branch in the same coordinates each day.
 const rootScale=fromSeed?.15+.45*rootMass+.4*development:.15+.55*rootMass+.30*development
 svg+=`<g transform="translate(150 251) scale(${fmt(rootScale)})" fill="none">`
 for(let i=-7;i<=7;i++){
  const sign=i<0?-1:1,x=i*13.4+3*Math.sin(i*4),y=70-6.95*Math.abs(i)+6*Math.sin(i*3.7)
  const p=(a,b)=>fmt(a)+' '+fmt(b),rr=1.9-.09*Math.abs(i)
  svg+=`<path d="M${p(i*.42,0)} C${p(x*.12,9)} ${p(x*.2,y*.29)} ${p(x*.5,y*.44)} S${p(x*.79+6*Math.sin(i),y*.9)} ${p(x,y)}" stroke="${i%2?'#ac7948':'#916336'}" stroke-width="${fmt(rr)}" opacity=".88"/>`
  for(let j=0;j<3;j++){
   const u=j===0?x*.26:x*.5,v=j===0?y*.289:y*.446,h=j===0?-sign:j===1?sign:-sign
   const end=x*(j===0?.54:.89)+h*(13+6*Math.sin(i+j)),hh=Math.min(75,v+16+5*j+7*Math.cos(j+i))
   svg+=`<path d="M${p(u,v)}Q${p(u+h*6,v+4)} ${p((u+end)/2,(v+hh)/2)}T${p(end,hh)}" stroke="#b18552" stroke-width="${j===0?1.13:.86}"/>`
  }
 }
 svg+='</g>'
 let stems='',rear='',front='',heads=''
 const stem=(path,w)=>`<path d="${path}" stroke="#315937" stroke-width="${w}" fill="none"/><path d="${path}" stroke="#91a955" transform="translate(-.6 0)" stroke-width="${fmt(w*.49)}" fill="none"/>`
 stems+=stem('M0 0C-8 -47 6 -82 2 -113Q-3 -152 3 -198',5.2)
 const leaf=(x,y,a,len,shade,appear,background=false)=>{
  const z=smooth((age-appear)/.17)
  if(!z||!r.leaf)return
  const v=cap(leafMass,0,1.12)
  const retention=appear<.18?cap((v-.33)/.65):cap(v/.93)
  const width=z*(.32+.70*retention)*(1.08+.16*Math.sin(a))
  const scale=len*z*Math.pow(v,.36)*(.88+.12*retention)*(1+.14*(1-size))
  const leafSvg=use('Blade',`translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(a+Math.sign(a)*(1-v)*7)}) scale(${fmt(scale*width*(a<0?-1:1))} ${fmt(scale)})`,`fill="${fill(shade)}"`)
  if(background)rear+=leafSvg
  else front+=leafSvg
 }
 // Juvenile foliage remains visible while the first side shoots elongate.
 const seedAt=fromSeed?.034:-.2
 if(fromSeed&&age<.28){
  const q=cap((.28-age)/.19)
  for(const dir of [-1,1])front+=`<path transform="translate(3 -197) scale(${fmt(dir*q)} ${fmt(q)})" d="M0 0 C27 -40 88 -49 88 -28C89 -3 33 -17 0 0Z" fill="${fill('Lime')}" stroke="#648652" stroke-width="1"/>`
 }
 leaf(-2,-29,-98,.88,'Velvet',seedAt,true)
 leaf(-2,-47,98,.88,'Jade',seedAt,true)
 leaf(-1,-55,-68,1.03,'Jade',seedAt+.04)
 leaf(1,-78,70,1.02,'Velvet',seedAt+.06,true)
 leaf(3,-103,-52,.86,'Velvet',seedAt+.045,true)
 leaf(1,-123,46,.84,'Jade',seedAt+.08,true)
 leaf(0,-143,-36,.61,'Lime',seedAt+.08)
 leaf(2,-157,29,.53,'Jade',seedAt+.09)
 if(age<.85){
  const fading=1-smooth((age-.73)/.12)
  leaf(2,-177,-32,.41*fading,'Lime',seedAt+.05)
  leaf(2,-182,42,.35*fading,'Jade',seedAt+.04)
 }
 leaf(2,-70,-15,.78,'Jade',.12)
 leaf(3,-84,27,.74,'Velvet',.18)
 leaf(0,-35,54,.80,'Lime',.27)
 leaf(-1,-27,-46,.62,'Jade',.32)
 const shoot=(sx,sy,tx,ty,bias,at,w)=>{
  const q=smooth((age-at)/.30)

  const x=fmt(sx+(tx-sx)*q),y=fmt(sy+(ty-sy)*q)
  if(q)stems+=stem(`M${sx} ${sy}Q${fmt(x+bias*q)} ${fmt(sy*.45+y*.55)} ${x} ${y}`,w)
  const tip=[x,y]
  tip.node=t=>[(1-t)**2*sx+2*t*(1-t)*(x+bias*q)+t*t*x,(1-t)**2*sy+2*t*(1-t)*(sy*.45+y*.55)+t*t*y]
  return tip
 }
 const west=shoot(1,-52,-86,-144,1,.11,3.65),east=shoot(-1,-38,84,-152,-4,.14,3.7)
 const mid=shoot(2,-103,-57,-182,0,.24,3)
 const high=shoot(2,-110,69,-202,1,.28,2.9)
 const low=shoot(1,-61,95,-92,-2,.25,2.7)
 leaf(...west.node(.41),-88,.87,'Velvet',.27,true)
 leaf(...west.node(.57),37,.77,'Jade',.28,true)
 leaf(...west.node(.68),-65,.59,'Lime',.29)
 leaf(...east.node(.38),-25,.73,'Jade',.25,true)
 leaf(...east.node(.75),55,.59,'Velvet',.31,true)
 leaf(...east.node(.65),-45,.68,'Lime',.31)
 leaf(...east.node(.46),76,.60,'Jade',.29)
 leaf(...mid.node(.7),-41,.51,'Jade',.39,true)
 leaf(...high.node(.58),43,.56,'Lime',.42,true)
 leaf(...low.node(.48),98,.59,'Jade',.42,true)
 leaf(...low.node(.3),121,.51,'Velvet',.39,true)
 const inflorescence=(pos,rotation,stretch,perspective,delay)=>{
  const [x,y]=pos
  if(!r.flower||r.day<budDay)return
  const stage=cap((opening-delay)/(1-delay))
  const mass=ratio(r.flower,final.flower,.18)
  const q=cap((bud-.2*delay)/(.84-.18*delay))
  const opened=r.day>=openDay&&opening>=delay
  const budSize=(.15+1.22*Math.sqrt(q))*stretch*(.5+.5*mass)
  const spread=stretch*(.45+.55*mass)*(.36+.64*smooth(stage*1.74))
  heads+=`<g transform="translate(${x} ${y}) rotate(${rotation})">`
  heads+=use('Bud',`translate(0 5) scale(${fmt(budSize)})`)
  if(opened)heads+=use('Crown',`translate(0 ${fmt(-6*(1-stage))}) scale(${fmt(spread)} ${fmt(spread*perspective*(.69+.31*smooth(stage*2)))})`)
  heads+='</g>'
 }
 inflorescence(high,21,.46,.72,.66)
 inflorescence(mid,-14,.50,.8,.39)
 inflorescence(low,29,.44,.78,.85)
 inflorescence(west,-27,.88,.82,.18)
 inflorescence(east,24,.91,.83,.09)
 inflorescence([3,-198],-9,1.1,.91,0)
 return svg+`<g transform="translate(150 251) scale(${fmt(size)})">${rear}${stems}${front}${heads}</g></svg>`
}
