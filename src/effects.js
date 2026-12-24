const intro=[];const curve=arr=>new T.CatmullRomCurve3(arr.map(([x,y,z=0])=>new T.Vector3(x,288-y,z)))
const lift=curve([[512,438],[494,325],[312,188],[281,197],[301,224],[366,239],[732,452],[468,471]])
const heart=curve([[468,471],[370,338,-10],[357,215],[405,141],[450,144],[503,187],[575,101],[643,80],[691,117],[684,240],[611,348],[468,471]])
const curl=curve([[468,471],[516,385],[512,302]])
// Sample the trail and the live tip with the same distance parameter.
const tip=new T.Vector3()
for(const c of [lift,heart,curl]){c.arcLengthDivisions=1200;c.updateArcLengths()}
function pathAt(a){
 if(a<1.22)return lift.getPointAt(clamp(a/1.22),tip)
 if(a<2.07)return heart.getPointAt((a-1.22)/.85,tip)
 return curl.getPointAt(clamp((a-2.07)/.51),tip)
}
let pathDust=batch()
for(let j=0;j<3;j++){
 let path=batch()
 for(let i=0;i<=1500;i++){
 let a=i/1500*2.63,p=pathAt(a),h=j-1
 path.put(p.x-512,p.y,p.z,a,h,0,0)
 for(let k=0;k<2;k++){
 let b=R()**4*15+3
 pathDust.put(p.x-512+G()*b,p.y+G()*b,p.z+G()*b,a,h,R(),R())
 }}
 let vs=`float dt=t-info.x;
 float spr=sin(info.x*8.)*info.y*(5.+14.*(1.-smoothstep(.96,1.5,info.x)));
 pos.xy+=vec2(spr,spr*.63);
 pos.y-=295.*smoothstep(.02,.53,dt)*(1.-smoothstep(.9,1.22,info.x));float bright=step(0.,dt)*(1.-smoothstep(2.79,2.99,t))*(1.-smoothstep(.26,.58,dt)*(1.-smoothstep(1.22,1.29,info.x)));
 `+project+`
 col=mix(vec3(.53,.85,1.),vec3(.79,.6,1.),.5+.5*info.y)*bright;`
 intro.push(cloud(path,vs,lineFrag,T.Line))
 if(j===2)intro.push(cloud(pathDust,vs+`gl_PointSize=scale*(1.7+info.z*4.2);col*=info.w*1.4*(.78+.24*pulse+.44*sin(info.z*58.+t*8.));`))
}
const flareFrag=`vec2 p=gl_PointCoord*2.-1.;float r=length(p);float a=exp(-r*10.)*.74+exp(-r*40.)*4.+exp(-abs(p.y)*155.-abs(p.x)*3.)+exp(-60.*(abs(p.x)+abs(p.y)))*3.;gl_FragColor=vec4(col*a,1.);`
function flare(x,y,size,start,end){
 const b=batch();b.put(x,y,0,size,start,end)
 return cloud(b,project+`gl_PointSize=scale*info.x;col=vec3(.75,.88,1.)*(info.x<210.?.19:1.)*smoothstep(info.y-.15,info.y,t)*(1.-smoothstep(info.z,info.z+.18,t));`,flareFrag)
}
let flash=flare(0,-12,430,2.88,3.13);let comet=flare(0,0,230,-1,2.87)
flare(0,229,206,8.36,1e6)
let streams=batch()
for(let i=0;i<37000;i++)streams.put(R(),G(),G(),i%2?1:-1,i%3-1,R(),R())
const river=cloud(streams,`
float side=info.x,f=pos.x;
float a=f*9.-(t-4.6)*4.;
float prog=smoothstep(4.65,6.5,t);
float x=side*(45.+f*357.-prog*90.);
float y=22.+(-62.+prog*119.)*sin(f*4.+.4)+info.y*35.*cos(f*2.3)+39.*sin(a);
float z=cos(a)*61.;
float tail=smoothstep(5.23,6.75,t);
vec3 flow=vec3(x,y+pos.y*(8.+18.*f),z+pos.z*33.);
pos=mix(flow,vec3(side*(40.+120.*f)*cos(a*.6),-247.+info.z*443.,sin(a)*107.)+vec3(pos.y,pos.z,info.w)*61.,tail);
`+project+`
gl_PointSize=max(1.,scale*(1.25+lean*.54+2.08*info.w));
col=mix(vec3(.84,.47,1.),vec3(.45,1.,.97),step(0.,side))*smoothstep(4.1+f*.22,4.72+f*.22,t)*(1.-smoothstep(5.5+f*.6,6.58+f*.28,t))*pow(info.z,3.)*(.8+.72*sin(123.*info.w+t*9.));`)
let rings=batch()
for(let j=0;j<3;j++)for(let i=0;i<1500;i++)rings.put(cos(i*tau/1500),sin(i*tau/1500),0,j,R())
const halos=cloud(rings,`float a=t-3.;pos*=vec3(387.,78.+info.x*18.,1.)*(.37+.65*sin(a*1.24));pos.y+=18.+pos.x*.11*cos(a*3.+info.x);
`+project+`gl_PointSize=pixel*1.7;col=vec3(.88,.76,1.)*smoothstep(3.,3.5,t)*(1.-smoothstep(4.65,5.64,t))*info.y*.76;`)
// Ballistic trajectories sampled at staggered ages, in screen space.
const slots=[],shows=[],events=[],origins=[],tints=[]
const palette=[[1,.83,.55],[.44,1,.93],[.83,.75,1],[1,.62,.63],[.92,.97,1]]
function fillBurst(b,big){
 let n=big?345:184,steps=big?39:24
 for(let i=0;i<n;i++){
 let a=R()*tau,r=Math.sqrt(1-R()**3)*(.74+.46*R()),v=R(),speed=.66+R()*.45
 for(let j=0;j<steps;j++)b.put(cos(a)*r,sin(a)*r,R(),j/steps,v,speed,R())
 }
}
const ballistic=`float dt=t-event.x;float age=dt-info.x*.166*event.w;float h=max(0.,age/event.w);
 if((dt<0. && (info.y>.032 || dt+.61-info.x*.18<.0061)) ||
    (dt>=0. && (age<0. || h>=.94))){
  col=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
 }
 float f=(1.-exp(-h*mix(4.8,7.2,step(1.89,event.w)*(1.-step(1.91,event.w)))))*info.z;
 vec2 p=origin+pos.xy*vec2(1./aspect,1.)*event.z*f;
 p.y+=h*h*event.y; p.x+=h*h*.042*sin(info.y*128.)/aspect;
 float ramp=sat((dt+.61-info.x*.18)/.61);
 if(dt<0.)p=origin+vec2((origin.x<.5?1.:-1.)*.073,.33)*(1.-ramp);
 gl_Position=vec4(p.x*2.-1.,1.-2.*p.y,0.,1.);
 gl_PointSize=pixel*(1.12+2.85*pow(1.-info.x,7.)+info.w*1.1);
 float fade=(1.-smoothstep(.22+info.y*.33,.94,h))*(1.-info.x);
 col=tint*fade*(.24+.83*info.w)*(.54+.46*sin(info.y*145.+t*18.));
 if(dt<0.)col*=step(info.y,.032)*.66*step(.01,ramp);
 else col*=step(0.,age);
 `
// All scheduled launches share one immutable geometry and one draw range.
const fireClock={value:0}
const bursts=batch()
bursts.launch=[]
function queueBurst(t,x,y,r,c,life=1.46,big=false){
 const first=bursts.launch.length,id=shows.length
 fillBurst(bursts,big)
 const end=bursts.position.length/3
 for(let i=first;i<end;i++)bursts.launch.push(id)
 shows.push({start:t-.61,stop:t+life*1.106,first,end})
 events.push(new T.Vector4(t,life>2?.24:.07,r/576,life))
 origins.push(new T.Vector2(x,y))
 tints.push(new T.Vector3(...palette[c]))
}
function schedule(){
 for(let [t,x,y,r,c,l] of [[1.26,219,154,113,1],[1.78,838,172,106,2],[2.33,149,227,58,0],[2.89,512,303,249,0,1.9],[3.34,232,167,100,1],[3.75,847,140,143,2],[4.45,85,237,76,0],[4.67,943,203,60,0],[5.4,795,148,130,1],[5.55,184,171,87,2],[6.61,817,190,78,2],[7.13,184,193,73,1],[9.37,302,153,148,1],[9.39,723,153,145,2],[9.92,132,197,81,0],[9.92,890,197,81,0],[10.29,242,171,146,0,2.42],[10.29,782,171,146,0,2.42],[10.57,371,88,86,0],[10.57,650,88,86,0],[10.95,124,134,82,3],[11.12,856,169,101,1],[11.74,362,112,78,0],[11.86,943,170,96,0],[12.4,95,142,91,1],[12.81,744,156,128,0,2.5],[13.84,307,121,92,3],[14.2,827,145,136,1,2.3],[15.83,247,162,76,0],[22.63,691,106,55,0],[25.43,335,109,62,1],[26.44,663,112,83,2]]){
 queueBurst(score.seconds(t),x/1024,y/576,r,c,l,t===2.89||l>2)
 }
 // Continue the same GPU batch after the distant motifs. Launches lead
 // impacts by 610 ms, the largest pair opens under the sustained vocal.
 for(const [at,x,y,r,color,life] of [
  [43.178,.18,.28,82,1],[43.967,.83,.22,98,2],
  [44.768,.28,.21,128,0,1.9],[45.581,.74,.2,124,3,1.9],
  [46.37,.09,.33,77,2],[46.777,.91,.31,81,1],
  [47.171,.37,.14,72,4],[47.589,.64,.13,68,0],
  [47.972,.205,.245,158,0,2.5],[47.972,.795,.245,158,2,2.5],
  [48.785,.095,.38,90,1],[49.18,.91,.33,85,3],
  [49.575,.32,.17,102,4,1.85],[50.364,.68,.18,108,0,1.85],
  [51.165,.14,.23,66,2],[51.572,.86,.22,61,1]
 ])queueBurst(at,x,y,r,color,life,life>=1.9)
}
schedule()
const show=cloud(bursts,`int id=int(launch);vec4 event=events[id];
 vec2 origin=origins[id];vec3 tint=tints[id];`+ballistic,dotFrag,T.Points,
 {t:fireClock,events:{value:events},origins:{value:origins},tints:{value:tints}})
show.material.vertexShader=`attribute float launch;uniform vec4 events[${shows.length}];
 uniform vec2 origins[${shows.length}];uniform vec3 tints[${shows.length}];`+show.material.vertexShader

function newSlot(){
 const b=batch()
 fillBurst(b,false)
 const event=new T.Vector4(0,0,0,1),origin=new T.Vector2(),tint=new T.Vector3()
 const o=cloud(b,ballistic,dotFrag,T.Points,{t:fireClock,event:{value:event},origin:{value:origin},tint:{value:tint}})
 o.material.vertexShader='uniform vec4 event;uniform vec2 origin;uniform vec3 tint;'+o.material.vertexShader
 const slot={o,event,origin,tint,stop:-1}
 slots.push(slot)
 return slot
}
function fire(at,x,y,size=80,color=0){
 const slot=slots.find(a=>a.stop<elapsed)||newSlot()
 slot.event.set(at,.07,size/576,1.46)
 slot.origin.set(x,y)
 slot.tint.fromArray(palette[color])
 slot.stop=at+1.46*1.106
}
function updateFire(t){
 fireClock.value=t
 let first=-1,end=0
 for(const e of shows){
  if(t<e.start)break
  if(t>=e.stop)continue
  if(first<0)first=e.first
  end=e.end
 }
 show.visible=first>=0
 if(show.visible)show.geometry.setDrawRange(first,end-first)
 for(let i=slots.length-1;i>=0;i--){
  const a=slots[i]
  a.o.visible=t>=a.event.x-.61&&t<a.stop
  if(i>=12&&t>a.stop){
   world.remove(a.o);a.o.material.dispose();a.o.geometry.dispose();slots.splice(i,1)
  }
 }
}
let skyLetters
function skyText(){
 let a=document.createElement('canvas');a.width=a.height=230
 let g=a.getContext('2d'),b=batch(),chars=Array.from(C.sky)
 chars.forEach((ch,i)=>{
 g.clearRect(0,0,230,230);g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.font='bold 203px Sky,"Noto Sans CJK SC",sans-serif';g.fillText(ch,115,125)
 let map=g.getImageData(0,0,230,230).data
 for(let y=0;y<230;y+=5.5)for(let x=0;x<230;x+=5.5){
 let px=x+R()*5,py=y+R()*5
 if(map[(Math.floor(py)*230+Math.floor(px))*4+3]>80)b.put(px-115,py-115,0,(i+.5)/chars.length,R(),R(),R())
 }})
 skyLetters=cloud(b,`float wide=smoothstep(17.76,18.65,t);float q=info.x-.5;
 float dt=1.-smoothstep(17.65,18.18,t)+smoothstep(20.63,21.98,t)*(1.-smoothstep(28.74,29.1,t));
 float x=.5+q*mix(.62,.944,wide)+sign(q)*(.054-abs(q)*.14)*smoothstep(1.,1.7,aspect);
 float y=.255+.024*sin(info.x*13.+t*.84);
 vec2 p=vec2(x,y)+(pos.xy+vec2(sin(12.*info.z+t),cos(info.y*15.+t))*2.6+vec2(info.y-.5,info.w-.5)*dt*134.)*vec2(.00091,.00171)*mix(.68,1.,wide);
 if(aspect<1.)p.y=.25+(p.y-.23)*aspect*.63;
 gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
 gl_PointSize=pixel*(3.05+info.z*2.)*min(1.,aspect);
 col=mix(vec3(.97,.75,1.),vec3(.78,.95,1.),info.y)*(.84+.4*sin(573.*info.w+t*2.))*(1.-dt)*smoothstep(17.68,17.95,t)*(1.-smoothstep(.02,.45,farView));
 `)
}
// Small shaped fireworks that only become visible from the distant viewpoint.
function motif(kind,x,y,at){
 const b=batch()
 const pine=[[0,-34],[20,-11],[12,-11],[27,7],[17,7],[35,25],[-35,25],[-17,7],[-27,7],[-12,-11],[-20,-11],[0,-34]]
 for(let i=0;i<420;i++){
 let u=R(),a=u*tau,j=Math.floor(u*11),f=u*11-j
 let X=kind?pine[j][0]*(1-f)+pine[j+1][0]*f:32*sin(a)**3
 let Y=kind?pine[j][1]*(1-f)+pine[j+1][1]*f:-2*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))
 b.put(X+G()*3,Y+G()*3,0,R(),R(),R(),R())
 }
 return cloud(b,`float age=t-${at.toFixed(2)};
 float r=(1.-exp(-max(age,0.)*6.))*(.7+age*.55);
 vec2 loc=vec2(${x},${y})+vec2(1./aspect,1.)*(pos.xy*r+age*age*vec2(24.*(info.y-.5),info.w*45.))/576.;
 gl_Position=vec4(loc.x*2.-1.,1.-2.*loc.y,0.,1.);
 gl_PointSize=pixel*(1.2+info.z*2.3);
 col=vec3(${kind?'0.6,1.,0.72':'1.,0.62,0.72'})*farView*step(0.,age)*(1.-smoothstep(.13,1.,age))*info.x;
 `)
}
const miniature=[motif(0,.33,.202,23.46),motif(1,.68,.218,24.56)]
const wings=batch()
for(let i=0;i<1400;i++)wings.put(R(),G(),G(),i%2?1:-1,R(),R())
const crown=cloud(wings,`float h=t-8.63;
 float stepTime=h-pos.x*.41;
 pos=vec3(pos.x*info.x*131.,229.+sin(pos.x*3.14)*18.+pos.y*4.-stepTime*stepTime*238.,pos.z*16.);
 `+project+`gl_PointSize=pixel*(1.5+2.8*info.z);col=mix(vec3(1.,.83,.56),vec3(.62,1.,1.),info.y)*step(0.,stepTime)*(1.-smoothstep(.04,.59,stepTime))*info.z;`)
