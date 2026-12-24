from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':768,'height':432})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.set_content(Path(__file__).resolve().parents[1].joinpath('index.html').read_text())
 p.wait_for_function("time>0",timeout=90000)
 for t in [2.07,8.48,10.5,11.9,19.1,24]:
  print(p.evaluate("""t=>{suspend();replay(t);render(prev);suspend();return [time,tree.visible,crystal.scale.x,show.visible,lastInk,view]}""",t))
  p.screenshot(path=f'{t}.png')
 p.evaluate("window.ext=renderer.getContext().getExtension('WEBGL_lose_context');ext.loseContext()")
 p.wait_for_function('lost')
 p.wait_for_timeout(600)
 p.evaluate("ext.restoreContext()")
 p.wait_for_function('!lost&&time>24.1',timeout=90000)
 print('restored',p.evaluate('[time,renderer.info.memory]'))
