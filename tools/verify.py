import json,sys,math
from playwright.sync_api import sync_playwright
B='http://localhost:8977/'; R={}; errs=[]
CHAIN=[('sg_vestibule','Crypt of the Bishops'),('sg_bishops','St Agrippinus'),('sg_chapel','timeline')]
def walk_into(p,touch,door):
    # stand 1.6 m in front of the door, face it, then walk forward (keyboard or joystick) until something happens
    p.evaluate(f"""(()=>{{const d=G.room.doors.find(d=>d.label.includes('{door}'));const sx=G.room.spawn.x,sz=G.room.spawn.z;
      const L=Math.hypot(d.x-sx,d.z-sz),ux=(d.x-sx)/L,uz=(d.z-sz)/L;let k=Math.min(1.6,L-0.9);
      G.P.x=d.x-ux*k;G.P.z=d.z-uz*k;G.P.y=G.room.floorAt(G.P.x,G.P.z);G.P.yaw=Math.atan2(-ux,-uz);window._door=d}})()""")
    if touch:
        jb=p.locator('#joy').bounding_box(); cx,cy=jb['x']+jb['width']/2,jb['y']+jb['height']/2
        p.evaluate(f"""(()=>{{const c=document.querySelector('#stage canvas');const ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{{pointerId:9,pointerType:'touch',clientX:x,clientY:y,bubbles:true}}));ev('pointerdown',{cx},{cy});ev('pointermove',{cx},{cy-45});}})()""")
        p.wait_for_timeout(2500); p.evaluate("window.dispatchEvent(new PointerEvent('pointerup',{pointerId:9,pointerType:'touch'}))")
    else:
        p.keyboard.down('KeyW'); p.wait_for_timeout(2500); p.keyboard.up('KeyW')
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  for name,vp,touch in [('phone',{'width':412,'height':915},True),('desktop',{'width':1280,'height':800},False)]:
    ctx=b.new_context(viewport=vp,has_touch=touch,is_mobile=touch,device_scale_factor=1)
    p=ctx.new_page(); p.on('console',lambda m: m.type=='error' and errs.append(name+': '+m.text)); p.on('pageerror',lambda e: errs.append(name+' PAGEERR '+str(e)))
    p.goto(B); p.wait_for_timeout(1500); p.screenshot(path=f'qc/menu-{name}.png')
    r={'periods':p.evaluate("[...document.querySelectorAll('#periods li')].map(l=>l.innerText.replace(/\\s+/g,' '))"),
       'enterButtons':p.evaluate("document.querySelectorAll('#periods button').length")}
    # real flow: press Enter on the early Church
    p.locator('#periods li').first.locator('button').click()
    p.wait_for_function('window.G&&G.ready===true&&!document.querySelector("#menu").classList.contains("open")',timeout=180000); p.wait_for_timeout(800)
    r['entered']=p.evaluate("document.querySelector('#room').textContent")
    x0,z0=p.evaluate('[G.P.x,G.P.z]')
    if touch:
      jb=p.locator('#joy').bounding_box(); cx,cy=jb['x']+jb['width']/2,jb['y']+jb['height']/2
      p.evaluate(f"""(()=>{{const c=document.querySelector('#stage canvas');const ev=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true}}));ev('pointerdown',{cx},{cy});ev('pointermove',{cx},{cy-45});}})()""")
      p.wait_for_timeout(700); p.evaluate("window.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,pointerType:'touch'}))")
    else:
      p.keyboard.down('KeyW'); p.wait_for_timeout(700); p.keyboard.up('KeyW')
    x1,z1=p.evaluate('[G.P.x,G.P.z]'); r['moved_m_0.7s']=round(math.hypot(x1-x0,z1-z0),2)
    r['eye_above_floor']=round(p.evaluate('G.camera.position.y-G.room.floorAt(G.P.x,G.P.z)'),3)
    r['ui']=p.evaluate("['#top','#fs','#exit','#joy'].map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();return [s,getComputedStyle(e).display,Math.round(b.width),Math.round(b.height),Math.round(b.top)]})")
    r['topFont']=p.evaluate("getComputedStyle(document.querySelector('#top')).fontSize")
    p.screenshot(path=f'qc/raw/engine-{name}.png')
    chain=[]
    for rid,door in CHAIN:
      before=p.evaluate("document.querySelector('#room').textContent")
      walk_into(p,touch,door)
      if door=='timeline':
        ok=p.evaluate("document.querySelector('#menu').classList.contains('open')")
      else:
        p.wait_for_function(f'document.querySelector("#room").textContent!=={json.dumps(before)}&&G.ready',timeout=180000); p.wait_for_timeout(500)
        ok=p.evaluate("document.querySelector('#room').textContent")
      chain.append([before,door,ok])
    r['doorChain']=chain
    R[name]=r; ctx.close()
  ctx=b.new_context(viewport={'width':915,'height':412},has_touch=True,is_mobile=True); p=ctx.new_page(); p.goto(B+'?dev=1&room=sg_vestibule'); p.wait_for_function('window.G&&G.ready===true',timeout=180000)
  R['landscape']=p.evaluate("({canvas:[document.querySelector('canvas').clientWidth,document.querySelector('canvas').clientHeight]})"); ctx.close()
print(json.dumps(R,indent=1,ensure_ascii=False)); print('ERRS',errs)
