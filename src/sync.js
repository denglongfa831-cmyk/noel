// Score positions refer to the existing shaders, never to an assumed song tempo.
const cues={heart:2.07,flash:2.89,halo:3,river:4.1,grow:5.86,ribbon:6.22,
 tree:7.73,star:8.44,finale:10.29,pen:10.63,name:12.77,inkEnd:13.21,
 message:13.48,chinese:17.68,read:19.08,away:21.86,distant:23.41,back:29.05,end:30.6}
function makeTimeline(points){
 // Monotone cubic Hermite, harmonic mean at joins. Unit slope after the outro.
 const rate=points.slice(1).map(([x,y],i)=>(y-points[i][1])/(x-points[i][0]))
 const slopes=rate.map((v,i)=>i?2/(1/v+1/rate[i-1]):v)
 slopes.push(Math.min(1,2*rate.at(-1)))
 const [duration,last]=points.at(-1)
 function scene(x){
  if(x>=duration)return last+x-duration
  let i=0
  while(points[i+1][0]<x)i++
  const [a,b]=points[i],[c,d]=points[i+1],h=c-a,u=(x-a)/h
  return b+(d-b)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slopes[i]-u*slopes[i+1])
 }
 function seconds(y){
  let lo=0,hi=duration
  for(let i=0;i<40;i++){
   const m=(lo+hi)/2
   if(scene(m)<y)lo=m
   else hi=m
  }
  return (lo+hi)/2
 }
 return {scene,seconds,duration}
}
const score=makeTimeline(C.points||[[0,0],[cues.end,cues.end]])
const previewStart=Math.max(0,score.seconds(cues.name)-.12)
// Use the media clock as master. Cap prediction during coarse timestamps;
// never correct backwards. A real stall freezes the transport.
function advance(x,dt,media,waiting){
 if(waiting)return x
 if(media===null)return x+dt
 const error=media-x-dt
 const correction=Math.max(-.35*dt,Math.min(.35*dt,error*(1-Math.exp(-9*dt))))
 return Math.max(x,Math.min(media+.035,x+dt+correction))
}
