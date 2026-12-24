const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('nav button, #far')],sig=$('signature'),audio=C.music?new Audio(C.music):null
document.title=sig.textContent=C.title;$('file').textContent=C.file
buttons.forEach((b,i)=>b.textContent=C.buttons[i])
const rows=C.code.map((line,i)=>{
 let div=document.createElement('div');div.dataset.n=i+1;div.className='row';$('editor').append(div);return div
})
let lastLine=''
function setCopy(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
const at=[-.89,-.1,.55,.65,1.5,2.75,3.8,4.97,6.31,7.48,7.85,8.84,10.21,11.48]
function writing(t,f){
 let i=at.findLastIndex(v=>t>=v),n=i>=C.code.length?0:Math.floor((t-at[i])/(at[i+1]-at[i])*C.code[i].length)
 if(lastLine!==i+'-'+n){
 rows.forEach((el,j)=>{
 el.classList.toggle('active',i===j);el.style.visibility=j>i?'hidden':'visible'
 let line=C.code[j].slice(0,j===i?n:undefined)
 if(el.textContent===line)return
 el.replaceChildren();for(let word of line.split(/(const|new|await)/)){
 let a=document.createElement(/^(const|new|await)$/.test(word)?'b':'span');a.textContent=word;el.append(a)}
 });lastLine=i+'-'+n
 }
 $('editor').style.opacity=(.72-.4*s(8,10,t)+.43*s(12,14,t)-.62*s(17.5,18.5,t))*(1-s(0,.25,f))
 $('letter').style.opacity=1-s(0,.25,f)
 gift.write(t)
 let away=s(0,.27,f)
 sig.style.left=(50-(portrait?23:32)*away)+'%';sig.style.top=((portrait?72:90.9)-(portrait?57:74)*away)+'%'
 sig.style.transform='translate(-50%,-50%) skewX(-9deg) scale('+(1.09-.20*away)+','+(1-.17*away)+')'
 sig.style.color=away>.5?'#e8d5e3':'white'
 let a=clamp((t-cues.pen)/(cues.inkEnd-cues.pen)),p=100*(a+.005*sin(a*90))
 if(!ink(a))sig.style.clipPath='polygon(-10% 0,'+(p-2)+'% 0,'+(p+.4)+'% 50%,'+(p-3)+'% 100%,-10% 100%)'
 sig.style.opacity=s(cues.pen,cues.pen+.065,t)
 for(let j of [2,3,4])buttons[j].hidden=t<(j===2?11.6:12.6)
}
// Trace the center line of the default Pinyon lettering, including loops and descenders.
const strokes=[
'M45 117 Q20 171 192 36 Q107 110 108 130 L224 33 Q100 147 158 129 L184 108',
'M183 109 C291 67 145 95 181 129 Q205 142 248 82 L244 94 L260 96 Q199 148 253 125 L294 83 L290 96 L308 97 Q242 151 310 124 L351 86 Q266 167 383 88 Q276 207 264 180 Q262 167 389 104',
'M505 36 C429 22 409 111 506 71 C600 13 476 37 436 117 C421 158 516 104 496 89 Q456 78 442 147',
'M590 24 L489 132 Q603 41 529 125 Q534 152 591 81 L586 94 L607 94 Q535 151 604 123 L647 86 Q568 172 678 81 Q662 95 675 121 Q656 146 631 120',
'M659 69 L655 73 M744 57 Q595 205 742 91 Q764 80 713 132 Q820 46 747 131 Q836 53 788 118 Q766 145 816 117 Q857 76 869 91 Q784 114 826 131 L876 88 Q798 180 907 77 Q897 90 901 113 Q896 143 857 125',
'M696 90 L760 86']
// Keep the pen outline in vector form. Only the current dash changes.
const ns='http://www.w3.org/2000/svg'
function svgNode(parent,name,attrs){
 const el=document.createElementNS(ns,name)
 for(const key in attrs)el.setAttribute(key,attrs[key])
 parent.append(el)
 return el
}
const defs=svgNode(document.body,'svg',{width:0,height:0,style:'position:absolute'})
const mask=svgNode(defs,'mask',{id:'penMask',maskUnits:'objectBoundingBox',maskContentUnits:'objectBoundingBox',x:0,y:0,width:1,height:1})
const pen=svgNode(mask,'g',{transform:'translate(-.045 -.02) scale(.00113541667 .0053125)',fill:'none',stroke:'white','stroke-width':19,'stroke-linejoin':'round','stroke-linecap':'round'})
let total=0
const traces=strokes.flatMap(d=>d.split(/(?=M)/)).map(d=>{
 const p=svgNode(pen,'path',{d})
 const len=p.getTotalLength(),start=total
 p.style.strokeDasharray=len+' '+(len+1)
 total+=len
 return {p,len,start}
})
const usePen=C.title==='Merry Christmas'&&CSS.supports('mask-image','url(#penMask)')
let lastInk=-1
function ink(a){
 if(!usePen)return false
 if(a===lastInk)return true
 lastInk=a
 sig.style.maskImage=a>0&&a<1?'url(#penMask)':'none'
 if(a>0&&a<1)for(const path of traces){
  const remaining=Math.min(path.len,Math.max(0,path.start+path.len-a*total))
  if(path.remaining===remaining)continue
  path.p.style.visibility=remaining===path.len?'hidden':'visible'
  path.p.style.strokeDashoffset=remaining
  path.remaining=remaining
 }
 return true
}
let time=0,prev=0,angle=0,tilt=0,zoom=1,pink=0,view=0,override=null,spin=false,mute=false
const frameParam=new URLSearchParams(location.search).get('frame')
const fixed=frameParam!==null&&Number.isFinite(+frameParam)?Math.max(0,+frameParam):null
let elapsed=0,waiting=false,blocked=false,failed=false,generation=0
const startMusic=$('startMusic')
startMusic.onclick=play
if(audio){
 audio.preload='auto'
 audio.onseeked=()=>{if(!audio.paused&&audio.readyState>=3)waiting=false}
 audio.onplaying=()=>{startMusic.hidden=true;waiting=false;blocked=false;buttons[5].title=''}
 audio.onwaiting=audio.onseeking=()=>{waiting=true}
 audio.onerror=()=>{startMusic.hidden=true;failed=true;waiting=false;buttons[5].title='音频加载失败，继续无声播放'}
}else{
 buttons[5].title='预览版未嵌入授权录音'
}
function play(){
 if(!audio||failed||$('maker').open||!ready||lost||document.hidden||!audio.paused||fixed!==null||elapsed>=score.duration)return
 const token=++generation
 waiting=true
 audio.muted=mute
 if(blocked&&elapsed>audio.currentTime+.035)audio.currentTime=elapsed
 audio.play().catch(e=>{
  if(token!==generation)return
  waiting=false
  blocked=e.name==='NotAllowedError'
  startMusic.hidden=!blocked||mute
  if(blocked)buttons[5].title='轻点画面开始音乐'
  else if(e.name!=='AbortError')failed=true
 })
}
function replay(start=0){
 generation++;audio?.pause();waiting=blocked=false
 elapsed=start;time=score.scene(start)
 if(audio&&!failed)audio.currentTime=start
 prev=performance.now();angle=tilt=view=0;override=null;zoom=1;spin=false
 for(const slot of slots)slot.stop=-1
 play()
}
buttons.forEach((b,i)=>b.onclick=()=>{
 if(i<2)pink=1-i
 if(i===2)override=+(override===null?!desired():!override)
 if(i===3){spin=!spin;if(!spin){angle=tilt=0;zoom=1}}
 if(i===4)for(let j=0;j<6;j++)fire(elapsed+.62+j*.23,j%2?.68+R()*.26:.05+R()*.25,.14+R()*.23,74+R()*73,j%5)
 if(i===5){mute=!mute;startMusic.hidden=true;if(audio)audio.muted=mute;b.textContent=C.buttons[mute?7:5]}
 if(i===6)replay()
 play()
})
function desired(){return override??+(C.autoCamera&&time>=cues.away&&time<cues.back)}
let fingers=new Map(),down
const dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
document.addEventListener('pointerdown',e=>{if(e.target!==startMusic&&e.target!==buttons[5]&&e.target!==$('customize'))play()})
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);down=fingers.size===1?e:null
}
canvas.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return
 if(fingers.size===2){let d=dist();fingers.set(e.pointerId,e);zoom=Math.max(.53,Math.min(2.3,zoom*dist()/Math.max(d,1)));return}
 if(down&&Math.hypot(e.x-down.x,e.y-down.y)<5)return
 down=null;angle+=(e.x-p.x)*.007;tilt=Math.max(-.72,Math.min(.72,tilt+(e.y-p.y)*.004));fingers.set(e.pointerId,e)
}
canvas.onpointerup=e=>{if(down)fire(elapsed+.22,e.x/W,e.y/H,98,Math.floor(R()*5));down=null;fingers.delete(e.pointerId)}
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);down=null}
canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.53,Math.min(2.3,zoom*exp(-e.deltaY*.001)))}
let lastStates=-1,ready=false,lost=false,raf=0
function resume(){
 if($('maker').open||!ready||lost||document.hidden||raf)return
 prev=performance.now()
 play()
 raf=requestAnimationFrame(render)
}
function suspend(){
 cancelAnimationFrame(raf);raf=0;generation++
 // A visibility event can arrive well after the last frame on a slow GPU.
 // Preserve the decoder position instead of seeking back to that frame.
 if(audio&&!audio.paused){
  audio.pause()
  elapsed=Math.max(elapsed,audio.currentTime)
 }
 waiting=false
 fingers.clear();down=null
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;suspend()})
canvas.addEventListener('webglcontextrestored',()=>{lost=false;if(ready)warm()})
function render(now){
 now=performance.now()
 raf=0
 if(lost||document.hidden)return
 const dt=Math.max(0,now-prev)*.001
 prev=Math.max(prev,now)
 if(fixed!==null)elapsed=fixed
 else{
  const active=audio&&!failed&&!audio.ended
  elapsed=advance(elapsed,dt,active&&!audio.paused?audio.currentTime:null,
   active&&(waiting||audio.seeking||blocked&&!mute))
 }
 time=score.scene(elapsed)
 U.pulse.value=pulseAt(elapsed)
 const autoView=C.autoCamera?clamp((time-cues.away)/(cues.distant-cues.away))-clamp((time-cues.back)/(cues.near-cues.back)):0
 if(override===null)view=autoView
 else view+=Math.sign(override-view)*Math.min(dt/1.55,Math.abs(override-view))
 let f=s(0,1,view)
 U.t.value=time;U.farView.value=f;U.pink.value+=(pink-U.pink.value)*Math.min(1,dt*5)
 const states=pink|desired()<<1|spin<<2|mute<<3
 if(states!==lastStates){
  lastStates=states
  buttons.forEach((b,i)=>{
   const on=!![pink,!pink,desired(),spin,false,mute,false][i]
   b.classList.toggle('on',on)
   if(i!==4&&i!==6)b.setAttribute('aria-pressed',on)
  })
 }
 if(spin)angle+=dt*.43
 let factor=Math.min(1,wide*(portrait?.88:1.04))*zoom*(1+.06*s(5.6,7,time)*(1-s(8.62,9.8,time)))
 factor*=1+.045*s(27.5,28.74,time)*(1-s(29.1,30.6,time))
 let distance=1000/factor*(1+1.32*f)
 camera.position.set(0,sin(tilt)*distance-36*f,cos(tilt)*distance);camera.lookAt(0,-36*f,0);tree.rotation.x=f*.21
 U.zoom.value=1000/distance;U.yaw.value=angle;U.pitch.value=tilt
 tree.rotation.y=time*.34+angle+f*1.36+1.1*s(23.41,27.5,time)
 crystal.rotation.y=.29*sin(time*1.4)+angle;crystal.scale.setScalar(.00001+.065*U.pulse.value*s(8.23,8.44,time)+s(8.23,8.53,time)+.35*s(8.26,8.44,time)*(1-s(8.44,8.9,time)))
 let p=pathAt(time);comet.position.set(p.x-512,p.y,p.z)
 crown.visible=time>8.6&&time<9.7;for(const o of miniature)o.visible=time>23.4&&time<25.7;for(const o of intro)o.visible=time<3
 comet.visible=time<3.1;flash.visible=time>2.68&&time<3.4
 river.visible=time>4.08&&time<6.94;halos.visible=time>3&&time<5.66
 iceDust.visible=time>5.35;tree.visible=time>5.84;crystal.visible=time>8.23
 skyLetters.visible=time>17.68&&(time<21.98||time>28.74)&&f<.45
 writing(time,f);updateFire(elapsed);draw();document.body.style.visibility="visible"
 if(fixed===null&&!lost)raf=requestAnimationFrame(render)
}
// Upload static buffers and link the post-processing programs before starting audio.
function warm(){
 if(lost)return
 camera.position.set(0,0,1000);U.zoom.value=1
 // Warm offscreen. Never present the combined scene on restoration.
 world.traverse(o=>{
  o.visible=true
  if(o.geometry)o.geometry.setDrawRange(0,2)
 })
 draw(blurA)
 renderer.setRenderTarget(null)
 world.traverse(o=>{if(o.geometry)o.geometry.setDrawRange(0,Infinity)})
 const ctx=renderer.getContext()
 const fence=ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE,0)
 ctx.flush()
 const check=()=>{
  raf=0
  if(lost)return
  if(fence&&ctx.clientWaitSync(fence,0,0)===ctx.TIMEOUT_EXPIRED){
   raf=requestAnimationFrame(check);return
  }
  if(fence)ctx.deleteSync(fence)
  resume()
 }
 check()
}
Promise.allSettled([document.fonts.load('42px Pen'),document.fonts.load('18px Han'),document.fonts.load('203px Sky')]).then(()=>{
 skyText()
 for(let i=0;i<12;i++)newSlot()
 ready=true;warm()
})
