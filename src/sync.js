// Score positions refer to the existing shaders, never to an assumed song tempo.
const cues={heart:2.07,flash:2.89,halo:3,river:4.1,grow:5.86,ribbon:6.22,
 tree:7.73,star:8.44,finale:28.74,pen:27.5,name:12.77,inkEnd:28.74,
 message:13.48,chinese:17.68,read:19.08,away:21.86,distant:23.41,back:25.7,near:27.5,end:30.6}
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
// Measured transients. Decay uses seconds, independent of the camera speed.
const accents=[3.576,3.994,4.389,4.795,5.19,5.596,5.991,6.397,6.78,7.187,7.988,8.649,9.834,10.391,11.982,13.166,14.373,15.186,16.776,18.379,20.782,22.372,24.776,25.983,27.179,28.781,30.383,32.775,35.178,36.78,38.383,39.973,41.575,42.376,43.178,44.768,45.581,46.37,47.171,47.972,48.785,49.575,50.364,51.165]
function pulseAt(x){
 let lo=0,hi=accents.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(accents[mid]<=x+.04)lo=mid+1
  else hi=mid
 }
 if(!lo)return 0
 const age=x-accents[lo-1]
 return s(-.04,0,age)*(1-s(0,.31,age))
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
