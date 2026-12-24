const T=THREE,C=NOEL,pi=Math.PI,tau=pi*2,{sin,cos,pow,exp}=Math
let seed=822
const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), G=()=>R()+R()+R()-1.5
const clamp=x=>Math.max(0,Math.min(1,x)),s=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
const renderer=new T.WebGLRenderer({powerPreference:'high-performance',antialias:false}), canvas=renderer.domElement
document.body.prepend(canvas)
const world=new T.Scene(),camera=new T.PerspectiveCamera(32.13,1,5,22000),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
const U={},uniform=(k,value)=>U[k]={value}
for(let k of ['t','farView','pink','pixel','aspect','yaw','pitch','screenH','zoom'])uniform(k,0)
let W,H,D,wide,portrait
uniform("lean",0)
uniform("pulse",0)
const target=new T.WebGLRenderTarget(1,1,{samples:devicePixelRatio>1.6?0:2,depthBuffer:false}),blurA=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),blurB=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
function resize(){
 if(!innerWidth||!innerHeight)return
 const density=Math.min(devicePixelRatio*1.25,Math.sqrt(2500000/(innerWidth*innerHeight)))
 if(W===innerWidth&&H===innerHeight&&D===density)return
 W=innerWidth;H=innerHeight;wide=W/H;portrait=wide<1
 D=density
 renderer.setDrawingBufferSize(W,H,D);canvas.style.width=W+'px';canvas.style.height=H+'px'
 target.setSize(Math.floor(W*D),Math.floor(H*D));for(let a of [blurA,blurB])a.setSize(Math.ceil(W*D/3),Math.ceil(H*D/3))
 U.aspect.value=camera.aspect=wide;U.screenH.value=H*D;U.pixel.value=H*D/576;camera.updateProjectionMatrix()
}
onresize=resize;resize()
const gl=`uniform float pulse,lean,t,farView,pink,pixel,aspect,yaw,pitch,screenH,zoom;
float sat(float a){return clamp(a,0.,1.);}
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 f=fract(p); f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float bell(float x){return exp(-x*x);}
`
function quad(body,uniforms=U){
 return new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:gl+'varying vec2 v;'+body}))
}
// Evergreen silhouettes, made from overlapping tiers of drooping boughs.
function forest(){
 let a=document.createElement('canvas');a.width=3072;a.height=384;let g=a.getContext('2d')
 for(let i=0;i<490;i++){
 let x=R()*3072,y=313+G()*36,h=42+R()**2*194,w=h*(.2+.16*R())
 g.fillStyle='rgba(255,255,255,'+(.25+R()*.65)+')'
 g.beginPath();g.moveTo(x,y-h)
 for(let side of [1,-1]){for(let j=0;j<=85;j++){
 let u=side==1?j/85:1-j/85
 g.lineTo(x+side*w*u**.8*(.56+R()*.37+.14*sin(u*50)),y-h*(1-u)+u*R()*14)
 }}g.fill()
 }
 let tex=new T.CanvasTexture(a);tex.wrapS=T.RepeatWrapping;return tex
}
uniform('pines',forest())
const bg=quad(`uniform sampler2D pines;
void main(){
 float x=(v.x-.5)*aspect+.32*yaw,y=1.-v.y;
 float horizon=.56-.275*(1.-smoothstep(0.,2.8,t))+.06*farView+.1*pitch+.019*sin(x*6.+t*.28);
 float d=y-horizon;
 vec3 col=mix(vec3(.026,.046,.078),vec3(.057,.098,.185),smoothstep(0.,.55,y));
 float w=x*4.+t*.37;
 float band=.134+.062*sin(w)+.041*sin(x*7.-t*.29)+.028*noise(vec2(x*6.,t*.2));
 float a=y-band-.016*noise(vec2(x*11.,y*6.+t*.3));float amp=(.43+.57*noise(vec2(x*4.,t*.24)))*(.64+.36*noise(vec2(82.*x+4.*y,t*.52)))*(.84+.045*sin(155.*x+3.*noise(vec2(x*45.,y*10.))+t*1.2));
 col+=.96*amp*(vec3(0.,.274,.216)*bell(a*16.)+vec3(.148,.097,.25)*bell((a-.105)*12.)+vec3(.018,.109,.18)*bell((a-.054)*25.));
 float n=noise(vec2(x*9.+t*.09,d*14.))+.55*noise(vec2(x*23.-t*.13,d*45.));
 vec2 f=vec2(x*.53+.5,d*4.);
 float fog=0.;
 for(int j=0;j<4;j++){
  float z=float(j)*.28+.15;
  vec2 uv=vec2(x*6.+yaw*.8+t*.058,d*21.)/(1.+z);
  fog+=noise(uv+z*18.)*bell((d+.024*sin(x*5.+t*.21+z*3.))*17.)*.25;
 }
 float p=texture2D(pines,vec2(f.x*1.4+.3,.29-f.y*1.3)).a;
 float q=texture2D(pines,vec2(f.x,.25-f.y)).a;
 col+=vec3(.037,.075,.105)*bell(d*10.)*n;
 col*=1.-.46*p-.36*q;
 vec3 ice=mix(vec3(.067,.133,.224),vec3(.012,.036,.074),smoothstep(0.,.42,d));
 float grain=noise(vec2(x*65.,d*580.+t*2.));
 ice+=vec3(.01,.016,.019)*grain;
 ice+=vec3(.006,.073,.07)*noise(vec2(x*6.,d*32.-t*.3))*smoothstep(.68,1.,y);
 col=mix(col,ice,smoothstep(-.017,.053,d+.012*n));
 col+=vec3(.036,.071,.11)*fog;col+=vec3(.078,.14,.18)*bell(d*18.)*n;
 col+=vec3(.017,.023,.031)*noise(vec2(x*32.,y*25.+t*.22))*bell(d*5.);float xx=(v.x-.5)*aspect, g=y-mix(.96,.661,farView);
 float radius=length(vec2(xx,g*6.));
 float ripple=.53*pow(.5+.5*sin(radius*166.-t*4.+grain*3.),6.)*bell((radius-.59)*3.);
 float light=smoothstep(5.4,6.5,t);
 col+=light*(vec3(.05,.23,.22)*ripple*grain*bell(g*20.)+vec3(.49,.66,.82)*bell(xx*5.)*bell(g*18.)*(.21+.36*grain)*(1.-.81*farView)+vec3(.65,.82,.94)*bell(xx*34.)*bell(g*76.)*(1.-farView));
 col+=.006*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}`)
uniform('source',target.texture);uniform('stepUV',new T.Vector2());uniform('glow',blurB.texture)
const blur=quad(`uniform sampler2D source;uniform vec2 stepUV;
void main(){vec3 c=vec3(0);if(stepUV.x==0.){
 c=texture2D(source,v).rgb*.195;
 for(int i=1;i<=5;i+=2){
  float j=float(i),a=bell(j*.34),b=i==5?0.:bell((j+1.)*.34);
  vec2 d=stepUV*(j+b/(a+b));
  c+=(texture2D(source,v+d).rgb+texture2D(source,v-d).rgb)*((a+b)*.195);
 }
 }else for(int i=-5;i<=5;i++){float j=float(i);vec3 a=texture2D(source,v+j*stepUV).rgb;if(stepUV.x>0.)a=max(a-.28,0.);c+=a*bell(j*.34)*.195;}gl_FragColor=vec4(c,1.);}`)
const output=quad(`uniform sampler2D source,glow;void main(){vec3 c=texture2D(source,v).rgb+texture2D(glow,v).rgb*.62;
 float depth=mix(.044,.348,farView)-v.y;
 if(depth>0.){
  float jitter=noise(vec2(v.x*43.,v.y*610.+t*3.))-.5;
  vec2 reflected=vec2(v.x+jitter*.063,v.y+depth*(2.+.12*jitter));
  c+=max(vec3(0.),texture2D(source,reflected).rgb-.095)*(.19+jitter*.21)*exp(-depth*9.);
 }
 c=mix(c,vec3(dot(c,vec3(.28,.5,.22))),.29*smoothstep(.11,.43,c.b));c=mix(c,vec3(c.b*.98+c.r*.2,c.g*.73+c.r*.13,c.b*.74+c.g*.26),pink);
 gl_FragColor=vec4(c,1.);}`)
function draw(destination=null){
 renderer.autoClear=false;renderer.setRenderTarget(target);renderer.render(bg,quadCam);renderer.render(world,camera)
 U.source.value=target.texture;U.stepUV.value.set(1/blurA.width,0);renderer.setRenderTarget(blurA);renderer.render(blur,quadCam)
 U.source.value=blurA.texture;U.stepUV.value.set(0,1/blurA.height);renderer.setRenderTarget(blurB);renderer.render(blur,quadCam)
 U.source.value=target.texture;renderer.setRenderTarget(destination);renderer.render(output,quadCam)
}
const dotFrag=`vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;
gl_FragColor=vec4(col*(exp(-r*5.)+.12*(1.-r)),1.);`
const lineFrag='gl_FragColor=vec4(col,1.);'
const project=`vec4 mv=modelViewMatrix*vec4(pos,1.); gl_Position=projectionMatrix*mv;float scale=1000./max(10.,-mv.z)*pixel;`
function cloud(data,body,frag=dotFrag,mode=T.Points,extra={}){
 let geo=new T.BufferGeometry()
 for(let [key,values] of Object.entries(data))if(Array.isArray(values))geo.setAttribute(key,new T.Float32BufferAttribute(values,key==='position'?3:values.length*3/data.position.length))
 for(const values of Object.values(data))if(Array.isArray(values))values.length=0
 let mat=new T.ShaderMaterial({uniforms:{...U,...extra},transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:gl+'varying vec3 col;attribute vec4 info;void main(){vec3 pos=position;'+body+(mode===T.Points?'if(all(equal(col,vec3(0.))))gl_Position=vec4(2.,2.,2.,1.);':'')+'}',fragmentShader:'varying vec3 col;void main(){'+frag+'}'})
 let obj=new mode(geo,mat);obj.frustumCulled=false;world.add(obj);return obj
}
const tree=new T.Group();world.add(tree)
function batch(){return {position:[],info:[],put(x,y,z,a=0,b=0,c=0,d=0){this.position.push(x,y,z);this.info.push(a,b,c,d)}}}
const filament=batch(),dust=batch(),bauble=batch()
for(let tier=0;tier<10;tier++){
 let u=(tier+1)/10
 for(let k=0;k<15+tier;k++){
 let angle=k*tau/(15+tier)+tier*2.4+G()*.12,rad=(14+u*184)*(1+G()*.094),base=217-414*u+G()*7
 for(let twig=0;twig<13;twig++){
 let a=angle+G()*.3,r=rad*(.91+G()*.2),tip=base+G()*14,drop=40+u*28+G()*14,curve=G()*.22
 function branch(f,spread){
 let aa=a+curve*f+G()*spread,rr=(.22+f*.78)*r
 return [cos(aa)*rr,tip+drop*(1-f)+G()*spread*130,sin(aa)*rr]
 }
 for(let i=0;i<15;i++){
 let f=.32+R()*.73,pt=branch(f,.024),v=R(),shine=R()**5
 let length=.018+R()**2*.155
 filament.put(...pt,v,shine,0,0);filament.put(...branch(f+length,.018),v,shine,1,0)
 dust.put(...pt,v,shine,0,0)
 if(i%2===0){
 let b=branch(f+.17,.026)
 for(let q of [-1,1]){
 filament.put(...pt,v,shine*.56,0,0)
 filament.put(b[0]+q*5*sin(a),b[1]-q*2,b[2]-q*5*cos(a),v,shine*.56,1,0)
 }
 }
 }
 }
 if(tier>1&&R()<.19)bauble.put(cos(angle)*rad,base+18,sin(angle)*rad,R(),R())
 }
}
const growth=`float u=sat((220.-pos.y)/440.);pos.y+=5.*sin(pos.x*.027+t*.47+u*13.)*u;
float k=smoothstep(5.86,6.74+u*.63+info.x*.36,t);
pos*=vec3(.55+.45*k,.36+.64*k,.55+.45*k);
pos.y+=(1.-k)*44.;
pos.xz+=vec2(sin(info.x*852.),cos(info.x*322.))*(1.-k)*95.;
`+project+`
float front=smoothstep(-.77,.98,(1000./zoom+mv.z)/(18.+u*164.));
float tw=.68+.13*pulse+.32*sin(t*(1.+info.y*3.)+info.x*345.);
float lum=(.35+.77*sqrt(u))*k*(.43+.73*front)*(.44+info.y*1.7)*tw*(.81-.29*farView)*clamp(zoom*1.48,.65,1.)*clamp(pixel,.7,1.);
col=mix(vec3(.47,.64,.88),vec3(.79,.96,1.),info.x)*lum;`
tree.add(cloud(filament,growth+`col*=(1.+lean*2.12)*.151*pixel*(1.-info.z*.78);`,lineFrag,T.LineSegments))
tree.add(cloud(dust,growth+`gl_PointSize=max(1.,scale*(1.1+info.y*2.3));col*=.49*(1.+lean*.82);`))
tree.add(cloud(bauble,growth+`gl_PointSize=scale*(7.+info.x*5.);col=mix(vec3(.72,.85,1.),vec3(1.,.84,.45),step(.5,info.y))*smoothstep(8.,9.5,t)*(.2+.65*front);`,
 `vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;gl_FragColor=vec4(col*(.13+.42*pow(r,5.)+exp(-40.*dot(p+.34,p+.34))),1.);`))
// Continuous silver helix and a shorter, scalloped string of gold lights
for(let j=0;j<2;j++){
 let points=batch(),wire=batch()
 for(let i=0;i<=6600;i++){
 let f=i/6600,a=f*tau*(j?7.6:5.22)-.7,r=(9+f*195)*(j?.92:1.01),x=r*cos(a),z=r*sin(a),y=213-f*(j?393:379)+(j?5*cos(a*5.):0)
 wire.put(x,y,z,f,j,0,0)
 points.put(x+G()*2,y+G()*1.7,z,f,j,R(),R())
 }
 let wrap=project+`float f=info.x;
 float vis=smoothstep(-.62,.46,(1000./zoom+mv.z)/(10.+f*180.));
 float edge=(t-6.22)*.57-f;
 float k=smoothstep(-.035,.02,edge);
 vec3 ice=mix(vec3(.77,1.,1.),vec3(.98,.77,1.),.5+.5*cos(25.*f));
 vec3 silver=mix(ice,vec3(.84,.88,1.),smoothstep(8.,9.5,t));
 col=mix(silver,vec3(1.,.79,.5),info.y)*k*(.1+.9*vis)*mix(1.,smoothstep(7.98,8.65,t),info.y);
 `
 tree.add(cloud(wire,wrap+`col*=mix(.62,.34,info.y);`,lineFrag,T.Line))
 tree.add(cloud(points,wrap+`float lit=(1.+.32*pulse)*pow(info.z,32.)*(.82+.55*sin(t*4.+info.w*55.));gl_PointSize=scale*(2.+lit*3.8+3.*(1.-info.y));col*=mix(.031+.095*(1.-smoothstep(7.5,8.65,t)),.012+lit*2.55,info.y)+bell(edge*38.)*1.1;`))
}
let star=batch(),edges=batch()
function corner(i){let a=pi*.5+i*pi/5,r=i%2?11.7:28;return [r*cos(a),r*sin(a),0]}
for(let i=0;i<10;i++){
 let a=corner(i),b=corner(i+1)
 for(let sign of [-1,1]){
 for(let n=0;n<137;n++){
 let f=Math.sqrt(R()),v=R()
 star.put(f*(a[0]*v+b[0]*(1-v)),f*(a[1]*v+b[1]*(1-v)),sign*8*(1-f),R(),i%2)
 }
 edges.put(...a);edges.put(...b);edges.put(...a);edges.put(0,0,8*sign)
 }}
let crystal=new T.Group();world.add(crystal);crystal.position.y=229
let starVS=project+`col=vec3(.79,.95,1.)*(.47+.23*pulse+.21*sin(info.x*525.+t*4.)+.18*info.y);gl_PointSize=max(1.,scale*1.74);`
crystal.add(cloud(star,starVS+"col*=.38*(1.-.48*farView);" ),cloud(edges,starVS,lineFrag,T.LineSegments))
let snow=batch(),lake=batch()
for(let i=0;i<7600;i++)snow.put(G()*1450,R()*1310,R()*2450-1660,R(),R(),R(),R())
cloud(snow,`pos.y=mod(pos.y-t*(7.+info.x*23.),1310.)-655.;pos.x+=sin(t*.46+info.z*480.)*13.;`+project+`
float dof=pow(sat((pos.z-440.)/360.),2.);
gl_PointSize=clamp((scale+farView*.31*pixel)*(1.6+info.x*3.2+5.*dof),1.,18.*pixel);
col=vec3(.72,.84,1.)*(.19+.79*info.w)*(.72+.28*sin(t*2.+info.z*517.))*(1.-.87*dof)*(.3+.7*smoothstep(1.,10.,t));`)
for(let i=0;i<39500;i++)lake.put(G()*785,-261+G()*22,G()*760,R(),R(),R(),R())
const iceDust=cloud(lake,`pos.y+=info.w*info.w*(58.+farView*135.)+sin(t+pos.x)*3.;pos.x+=sin(t*.03)*8.+sin(info.y*49.+t)*8.;pos.z+=farView*(info.w*2030.-250.);pos.y-=farView*(info.w*info.w*335.-info.z*145.);;`+project+`
float k=smoothstep(5.4,6.6,t);gl_PointSize=clamp(scale*(1.+lean*.8+info.x*2.8+farView*1.2),1.,3.1*pixel);
col=vec3(.55,.8,1.)*k*pow(info.z,2.)*(.45+.36*sin(t*2.+854.*info.w))*(.82+farView*.32)*(1.-.52*info.w);`)
