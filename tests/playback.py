from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':640,'height':360})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.on('console',lambda m: print(m.text[:300]) if m.type=='error' else None)
 p.set_content(Path(__file__).resolve().parents[1].joinpath('index.html').read_text())
 p.wait_for_function('ready&&time>0')
 print(p.evaluate('renderer.getContext().getParameter(renderer.getContext().getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)'))
 for i in range(4):
  print(i,p.evaluate('''i=>new Promise(resolve=>{
    if(i)buttons[6].click()
    let start=performance.now(),n=0,prior=time,maxGap=0,marks=[]
    const original=draw
    draw=(...args)=>{
     original(...args);n++
     maxGap=Math.max(maxGap,time-prior)
     for(const key of ['heart','flash','tree','star','finale','pen','inkEnd','chinese','back']){
      if(prior<cues[key]&&time>=cues[key])marks.push([key,+time.toFixed(3),crystal.visible,show.visible,+lastInk.toFixed(2)])
     }
     prior=time
     if(time>=score.duration){
      draw=original
      resolve({n,fps:n*1000/(performance.now()-start),maxGap,marks,mem:renderer.info.memory,slots:slots.length})
     }
    }
  })''',i))
 p.screenshot(path='end.png')
