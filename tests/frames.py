from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':768,'height':432})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.set_content(Path(__file__).resolve().parents[1].joinpath('index.html').read_text())
 p.wait_for_function("ready&&(blocked||time>0)",timeout=90000)
 if p.evaluate("blocked"):p.locator('#startMusic').click()
 for t in [3.576,11.982,31.974,39.973,46.37,48.4,50.4]:
  print(p.evaluate("""t=>{suspend();replay(t);render(prev);suspend();return [time,tree.visible,crystal.scale.x,show.visible,lastInk,view]}""",t))
  p.screenshot(path=f'{t}.png')
 p.evaluate("window.ext=renderer.getContext().getExtension('WEBGL_lose_context');ext.loseContext()")
 p.wait_for_function('lost')
 p.wait_for_timeout(600)
 p.evaluate("ext.restoreContext()")
 p.wait_for_function('!lost&&elapsed>50.5',timeout=90000)
 print('restored',p.evaluate('[time,renderer.info.memory]'))
