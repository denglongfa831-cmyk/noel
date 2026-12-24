"""Run against the public site with user activation required."""
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path='/usr/bin/chromium',args=[
        '--no-sandbox','--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required'])
    p=b.new_page(viewport={'width':640,'height':360},ignore_https_errors=True)
    p.set_default_timeout(90000)
    p.on('pageerror',lambda e:print('ERROR',e))
    response=p.goto('https://denglongfa831-cmyk.github.io/noel/#gift=1&name=Noel')
    print(response.status)
    p.wait_for_function('ready&&audio&&(blocked||elapsed>0)')
    print('blocked',p.evaluate('blocked'))
    if p.evaluate('blocked'):
        p.locator('#startMusic').click()
    p.wait_for_function('!audio.paused&&audio.currentTime>0.2&&elapsed>0')
    print('online',p.evaluate("[audio.duration,audio.currentTime,elapsed,!!$('customize'),shows.length]"))
    p.evaluate('buttons[6].click();buttons[6].click();buttons[6].click()')
    p.wait_for_function('audio.currentTime>0.25&&!waiting&&!audio.paused&&elapsed>0')
    print('restart',p.evaluate('[audio.currentTime,elapsed,failed]'))
