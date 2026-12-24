const assert=require('node:assert/strict')
const fs=require('node:fs')
const {makeTimeline,advance}=new Function('C',fs.readFileSync('src/sync.js','utf8')+
 '\nreturn {makeTimeline,advance}')({})
// Synthetic coordinates exercise unequal intervals. They are not music cues.
const points=[[0,0],[4,2],[5,8],[20,10],[29,30.6]]
const scoreTest=makeTimeline(points)
for(const [x,y] of points){
 assert.ok(Math.abs(scoreTest.seconds(y)-x)<1e-8)
 assert.equal(scoreTest.scene(x),y)
}
for(let i=1;i<=29000;i++)assert.ok(scoreTest.scene(i/1000)>scoreTest.scene((i-1)/1000))
for(const hz of [60,90,120]){
 let x=0,peak=0
 for(let i=1;i<=hz*180;i++){
  const media=i/hz
  const next=advance(x,1/hz,Math.floor(media*500)/500,false)
  assert.ok(next>=x)
  assert.equal(advance(x,1/hz,media,true),x)
  assert.ok(advance(x,1/hz,media-.5,false)>=x)
  x=next
  peak=Math.max(peak,Math.abs(x-media))
 }
 console.log(hz,peak)
 assert.ok(peak<.002)
}
// Check the released track and the full scene at each display cadence.
const markers=JSON.parse(fs.readFileSync('src/markers.json','utf8'))
const actual=makeTimeline(markers.points)
for(const [x,y] of markers.points){
 assert.ok(Math.abs(actual.seconds(y)-x)<1e-8)
 assert.ok(Math.abs(actual.scene(x)-y)<1e-8)
}
for(const hz of [60,90,120]){
 let x=0,y=0,next=1,late=0
 for(let i=1;i<=Math.ceil(hz*actual.duration)+1;i++){
  x=advance(x,1/hz,Math.floor(i/hz*500)/500,false)
  const scene=actual.scene(x)
  assert.ok(scene>=y)
  y=scene
  while(next<markers.points.length&&y>=markers.points[next][1]){
   late=Math.max(late,i/hz-markers.points[next++][0])
  }
 }
 assert.equal(next,markers.points.length)
 assert.ok(late<1/hz+.002)
 console.log(hz,'max cue latency ms',late*1000)
}
