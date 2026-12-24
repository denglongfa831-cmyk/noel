"""Chromium transport test with a mock media element. No sound is generated."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1]/'index.html').read_text()
mock = '''
window.Audio=class {
 constructor(){this.paused=true;this.currentTime=0;this.readyState=3}
 pause(){this.paused=true}
 async play(){
  if(!window.allowed)throw new DOMException('gesture','NotAllowedError')
  this.paused=false
 }
}
NOEL.music='mock'
NOEL.points=[[0,0],[5,3],[22,12.77],[45,30.6]]
'''
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':640,'height':360})
    p.on('pageerror',lambda error:print(error))
    p.set_content(html.replace('const T=THREE',mock+'\nconst T=THREE'))
    p.wait_for_function('blocked&&!startMusic.hidden', timeout=90000)
    assert p.evaluate('elapsed===0')
    p.evaluate('window.allowed=true;startMusic.click()')
    assert p.evaluate('waiting&&!audio.paused')
    p.evaluate('audio.onplaying();audio.currentTime=.1')
    p.wait_for_function('elapsed>0')
    assert p.evaluate('buttons[5].click();mute&&audio.muted&&!audio.paused')
    assert p.evaluate('buttons[5].click();!audio.muted')
    assert p.evaluate('suspend();audio.paused&&raf===0')
    assert p.evaluate('resume();!audio.paused&&!!raf')
    assert p.evaluate("$('customize').click();$('preview').click();Math.abs(audio.currentTime-21.88)<1e-6")
    assert p.evaluate('buttons[6].click();audio.currentTime===0&&elapsed===0&&!audio.paused')
    print('mock transport OK')
