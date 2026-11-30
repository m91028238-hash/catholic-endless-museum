import json,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8977/'; R={}; errs=[]
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader'])
  for name,vp,touch in [('phone',{'width':412,'height':915},True),('desktop',{'width':1280,'height':800},False)]:
    ctx=b.new_context(viewport=vp,has_touch=touch,is_mobile=touch,device_scale_factor=1)
    p=ctx.new_page(); p.on('console',lambda m: m.type=='error' and errs.append(name+': '+m.text)); p.on('pageerror',lambda e: errs.append(name+' PAGEERR '+str(e)))
    p.goto(B); p.wait_for_timeout(1500); p.screenshot(path=f'qc/menu-{name}.png')
    r={'periods':p.evaluate("[...document.querySelectorAll('#periods li')].map(l=>l.innerText.replace(/\\s+/g,' '))"),
       'enterButtons':p.evaluate("document.querySelectorAll('#periods button').length"),
       'menuScrollable':p.evaluate("document.querySelector('#menu').scrollHeight")}
    # engine test with the internal test shell (never shown publicly)
    p.goto(B+'?dev=1&room=scrovegni'); p.wait_for_function('window.G&&G.ready===true',timeout=60000); p.wait_for_timeout(500)
    z0=p.evaluate('G.P.z')
    if touch:
      jb=p.locator('#joy').bounding_box(); cx,cy=jb['x']+jb['width']/2,jb['y']+jb['height']/2
      p.evaluate(f"""(()=>{{const c=document.querySelector('#stage canvas');const ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true}}));ev('pointerdown',{cx},{cy});ev('pointermove',{cx},{cy-45});window._up=()=>window.dispatchEvent(new PointerEvent('pointerup',{{pointerId:7,pointerType:'touch'}}))}})()""")
      p.wait_for_timeout(1500); p.evaluate('_up()')
    else:
      p.keyboard.down('KeyW'); p.wait_for_timeout(1500); p.keyboard.up('KeyW')
    z1=p.evaluate('G.P.z'); r['moved_m']=round(z0-z1,2); r['eye']=p.evaluate('G.camera.position.y')
    r['ui']=p.evaluate("['#top','#fs','#exit','#joy'].map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();return [s,getComputedStyle(e).display,Math.round(b.width),Math.round(b.height),Math.round(b.top)]})")
    r['topFont']=p.evaluate("getComputedStyle(document.querySelector('#top')).fontSize")
    p.screenshot(path=f'qc/raw/engine-{name}.png')
    # walk back out of the west door -> timeline
    p.evaluate('G.P.yaw=Math.PI');
    if touch:
      p.evaluate("G.P.z=9.0")
    p.keyboard.down('KeyS') if not touch else None
    p.evaluate("(()=>{for(let i=0;i<120;i++)G.step(1/30)})()") if touch else p.wait_for_timeout(100)
    if not touch: p.keyboard.up('KeyS'); p.evaluate("G.P.yaw=0;(()=>{for(let i=0;i<120;i++){G.P.z+=0.03;G.step(1/30)}})()")
    r['doorToTimeline']=p.evaluate("document.querySelector('#menu').classList.contains('open')")
    R[name]=r; ctx.close()
  # landscape phone
  ctx=b.new_context(viewport={'width':915,'height':412},has_touch=True,is_mobile=True); p=ctx.new_page(); p.goto(B+'?dev=1&room=scrovegni'); p.wait_for_function('window.G&&G.ready===true',timeout=60000)
  R['landscape']=p.evaluate("({canvas:[document.querySelector('canvas').clientWidth,document.querySelector('canvas').clientHeight]})"); ctx.close()
print(json.dumps(R,indent=1,ensure_ascii=False)); print('ERRS',errs)
