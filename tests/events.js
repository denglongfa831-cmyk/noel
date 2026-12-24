// Reuse production mapping and launch list without constructing WebGL buffers.
const fs=require('node:fs')
const C=require('../src/markers.json')
const {score,cues}=new Function('C',fs.readFileSync('src/sync.js','utf8')+
 '\nreturn {score,cues}') (C)
const source=fs.readFileSync('src/effects.js','utf8')
const events=[]
function queueBurst(t,x,y,r,c,life=1.46,big=false){
 events.push([t,big?'大型烟花':'烟花',t-.61,x,y,r,life])
}
new Function('score','queueBurst',source.slice(source.indexOf('function schedule()'),source.indexOf('const show=cloud')))(score,queueBurst)
if(events.length!==48||events.some(([t],i)=>i&&t<events[i-1][0]))throw Error('烟花数量或时序异常')
for(const [k,v] of Object.entries({heart:'爱心闭合',flash:'中心闪光',river:'光流',grow:'树体生长',ribbon:'螺旋灯带',tree:'树体成形',star:'树顶星星强调',pen:'手写开始',inkEnd:'手写完成',name:'姓名',message:'祝福正文',read:'最迟写完',chinese:'中文粒子',away:'拉远',back:'回推',near:'回到近景',end:'音乐结束'}))events.push([score.seconds(cues[k]),v])
events.push([score.seconds(cues.name)-.12,'预览入口'],[51.55,'音乐淡出'])
console.log('时间（秒）,事件,发射（秒）,相对横坐标,相对纵坐标,半径参数,寿命参数（秒）')
for(const row of events.sort((a,b)=>a[0]-b[0])){
 while(row.length<7)row.push('')
 console.log(row.map(x=>typeof x==='number'?x.toFixed(3):x).join(','))
}
