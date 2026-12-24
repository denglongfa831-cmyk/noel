from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':640,'height':360})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.on('console',lambda m: print(m.text[:300]) if m.type=='error' else None)
 p.set_content(Path(__file__).resolve().parents[1].joinpath('index.html').read_text())
 p.wait_for_function('ready&&(blocked||elapsed>0)',timeout=90000)
 if p.evaluate('blocked'):p.locator('#startMusic').click()
 p.wait_for_function('!audio.paused&&elapsed>0')
 print('duration',p.evaluate('audio.duration'))
 print(p.evaluate('renderer.getContext().getParameter(renderer.getContext().getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL)'))
 for i in range(4):
  print(i,p.evaluate('''i=>new Promise(resolve=>{
    if(i)buttons[6].click()
    let start=performance.now(),n=0,prior=elapsed,maxGap=0,marks=[]
    const original=draw
    draw=(...args)=>{
     original(...args);n++
     maxGap=Math.max(maxGap,elapsed-prior)
     for(const key of ['heart','flash','tree','star','finale','pen','inkEnd','chinese','back']){
      if(prior<score.seconds(cues[key])&&time>=cues[key])marks.push([key,+elapsed.toFixed(3),+audio.currentTime.toFixed(3)])
     }
     prior=elapsed
     if(audio.ended&&elapsed>=score.duration){
      draw=original
      resolve({n,ended:audio.currentTime,fps:n*1000/(performance.now()-start),maxGap,marks,mem:renderer.info.memory,slots:slots.length})
     }
    }
  })''',i))
 p.screenshot(path='end.png')
