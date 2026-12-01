import json,sys,math,io
from playwright.sync_api import sync_playwright
from PIL import Image
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8977/'; R={}; errs=[]
CHAIN=[('cor_apollo','Fountain of Peirene'),('cor_peirene','the North Market'),('cor_northmkt','the Via Appia'),('va_laterizio','2nd–3rd'),('sg_vestibule','On to: the 3rd'),('sg_chapel','On to: the 5th')]
def ev(p,t,pid,x,y,target='canvas'):
    sel='#stage canvas' if target=='canvas' else target
    p.evaluate(f"""(()=>{{const c={'window' if t in ('pointerup','pointermove') else f"document.querySelector('{sel}')"};c.dispatchEvent(new PointerEvent('{t}',{{pointerId:{pid},pointerType:'touch',clientX:{x},clientY:{y},bubbles:true}}))}})()""")
def pos(p): return p.evaluate('[G.P.x,G.P.z,G.P.yaw,G.P.pitch]')
def dark(png):
    im=Image.open(io.BytesIO(png)).convert('RGB'); w,h=im.size; im=im.crop((0,int(h*.08),w,h)).resize((200,200)); px=list(im.getdata())
    return round(sum(1 for r,g,b in px if r<24 and g<22 and b<20)/len(px),3)
def stick(p):
    jb=p.locator('#joy').bounding_box(); return jb['x']+jb['width']/2,jb['y']+jb['height']/2
def watch(p):  # records whether the loading screen showed and the fade's peak during the next transition
    p.evaluate("""window._tr={load:false,peak:0,t0:0,t1:0};const L=document.querySelector('#loading'),F=document.querySelector('#fade');
      clearInterval(window._ti);window._ti=setInterval(()=>{const o=+getComputedStyle(F).opacity;if(o>0.02&&!_tr.t0)_tr.t0=performance.now();if(_tr.t0&&o<0.02&&!_tr.t1&&_tr.peak>0.9)_tr.t1=performance.now();_tr.peak=Math.max(_tr.peak,o);if(L.classList.contains('on'))_tr.load=true;},16)""")
def stand(p,door):
    p.evaluate(f"""(()=>{{const d=G.room.doors.find(d=>d.label.includes({json.dumps(door)}));
      if(!d) throw new Error('no door '+{json.dumps(door)});
      const sx=G.room.spawn.x,sz=G.room.spawn.z;
      const L=Math.hypot(d.x-sx,d.z-sz),ux=(d.x-sx)/L,uz=(d.z-sz)/L;
      const tx=(d.lx!=null)?d.lx:d.x, tz=(d.lz!=null)?d.lz:d.z;
      let k=Math.min(Math.max(d.r+0.9,2.4),Math.max(0.8,L-0.25));
      // if the default approach is not walkable, step k back until it is
      const tryK=[k,2.8,3.2,2.0,1.8];
      let ok=false;
      for(const kk of tryK){{
        const x=d.x-ux*kk,z=d.z-uz*kk;
        if(G.room.walk(x,z)||G.room.floorAt(x,z)!=null){{
          // walk() mutates the floor cursor; reset after probes
          G.P.x=x;G.P.z=z;k=kk;ok=true;break;
        }}
      }}
      if(!ok){{G.P.x=d.x-ux*k;G.P.z=d.z-uz*k;}}
      G.P.yaw=Math.atan2(-(tx-G.P.x),-(tz-G.P.z));G.P.pitch=0;
      if(G.room.snap)G.room.snap(G.P.x,G.P.z);
      G.P.y=G.room.floorAt(G.P.x,G.P.z);
      (G.room.doors||[]).forEach(dd=>dd.armed=Math.hypot(G.P.x-dd.x,G.P.z-dd.z)>dd.r+0.5);
    }})()""")
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  for name,vp,touch in [('phone',{'width':412,'height':915},True),('desktop',{'width':1280,'height':800},False)]:
    ctx=b.new_context(viewport=vp,has_touch=touch,is_mobile=touch,device_scale_factor=1)
    p=ctx.new_page(); p.on('console',lambda m: m.type=='error' and errs.append(name+': '+m.text)); p.on('pageerror',lambda e: errs.append(name+' PAGEERR '+str(e)))
    p.goto(B+'?v=7'); p.wait_for_timeout(1500)
    r={'enterButtons':p.evaluate("document.querySelectorAll('#periods button').length")}
    p.locator('#periods button').first.click()
    p.wait_for_function('window.G&&G.ready===true&&!document.querySelector("#menu").classList.contains("open")',timeout=180000); p.wait_for_timeout(800)
    r['entered']=p.evaluate("document.querySelector('#room').textContent")
    W,H=vp['width'],vp['height']
    if touch:
      cx,cy=stick(p); mt={}
      a=pos(p); ev(p,'pointerdown',21,W*.75,H*.5); ev(p,'pointermove',21,W*.75-120,H*.5-40); p.wait_for_timeout(700); ev(p,'pointerup',21,0,0); c=pos(p)
      mt['rightDragAlone']={'moved_m':round(math.hypot(c[0]-a[0],c[1]-a[1]),3),'yawChange':round(c[2]-a[2],3)}
      a=pos(p); 
      for i in range(3): ev(p,'pointerdown',22+i,W*.7,H*.7); p.wait_for_timeout(150); ev(p,'pointerup',22+i,W*.7,H*.7)
      p.wait_for_timeout(500); c=pos(p); mt['rightTapsX3_moved_m']=round(math.hypot(c[0]-a[0],c[1]-a[1]),3)
      a=pos(p); ev(p,'pointerdown',26,W*.42,H*.62); ev(p,'pointermove',26,W*.42,H*.62-60); p.wait_for_timeout(700); ev(p,'pointerup',26,0,0); c=pos(p)
      mt['dragNearCentreOffStick_moved_m']=round(math.hypot(c[0]-a[0],c[1]-a[1]),3)
      p.evaluate("G.P.x=G.room.spawn.x;G.P.z=G.room.spawn.z;G.P.yaw=G.room.spawn.yaw")
      a=pos(p); ev(p,'pointerdown',31,cx,cy); ev(p,'pointermove',31,cx,cy-45); ev(p,'pointerdown',32,W*.78,H*.45); ev(p,'pointermove',32,W*.78-60,H*.45)
      p.wait_for_timeout(500); c=pos(p); ev(p,'pointerup',32,0,0); p.wait_for_timeout(400); d=pos(p); ev(p,'pointerup',31,0,0); p.wait_for_timeout(300); e=pos(p)
      mt['stickPlusLook']={'moved_m':round(math.hypot(c[0]-a[0],c[1]-a[1]),3),'yawChange':round(c[2]-a[2],3),
         'stickKeepsWalkingAfterLookLifts_m':round(math.hypot(d[0]-c[0],d[1]-c[1]),3),'afterRelease_m':round(math.hypot(e[0]-d[0],e[1]-d[1]),3)}
      # pinch: two fingers on the view, spread apart — FOV must change, player must not move
      p.evaluate("G.P.x=G.room.spawn.x;G.P.z=G.room.spawn.z;G.P.yaw=G.room.spawn.yaw")
      a=pos(p); fov0=p.evaluate('G.camera.fov')
      ev(p,'pointerdown',41,W*.55,H*.42); ev(p,'pointerdown',42,W*.72,H*.42)
      ev(p,'pointermove',41,W*.40,H*.30); ev(p,'pointermove',42,W*.88,H*.54)
      p.wait_for_timeout(400); c=pos(p); fov1=p.evaluate('G.camera.fov')
      ev(p,'pointerup',41,0,0); ev(p,'pointerup',42,0,0)
      mt['pinch']={'moved_m':round(math.hypot(c[0]-a[0],c[1]-a[1]),3),'yawChange':round(c[2]-a[2],3),'fovBefore':round(fov0,2),'fovAfter':round(fov1,2)}
      # + / − buttons change FOV only (reset off the pinch clamp first)
      p.evaluate('G.setFov(60,true)'); p.wait_for_timeout(50)
      fovA=p.evaluate('G.camera.fov'); a=pos(p)
      p.locator('#zin').click(); p.wait_for_timeout(450); fovB=p.evaluate('G.camera.fov'); bp=pos(p)
      p.locator('#zout').click(); p.wait_for_timeout(450); fovC=p.evaluate('G.camera.fov')
      r['zoomButtons']={'plusDelta':round(fovB-fovA,2),'minusDelta':round(fovC-fovB,2),'moved_m':round(math.hypot(bp[0]-a[0],bp[1]-a[1]),3),
        'plusVisible':p.locator('#zin').is_visible(),'minusVisible':p.locator('#zout').is_visible()}
      r['multitouch']=mt
      p.evaluate("G.P.x=G.room.spawn.x;G.P.z=G.room.spawn.z;G.P.yaw=G.room.spawn.yaw")
    else:
      a=pos(p); p.keyboard.down('KeyW'); p.wait_for_timeout(700); p.keyboard.up('KeyW'); c=pos(p); r['W_moved_m']=round(math.hypot(c[0]-a[0],c[1]-a[1]),2)
      a=pos(p); p.mouse.move(W/2,H/2); p.mouse.down(); p.mouse.move(W/2-150,H/2,steps=5); p.mouse.up(); c=pos(p); r['mouseLook']={'moved_m':round(math.hypot(c[0]-a[0],c[1]-a[1]),3),'yawChange':round(c[2]-a[2],3)}
      fov0=p.evaluate('G.camera.fov'); a=pos(p)
      p.mouse.move(W/2,H/2); p.mouse.wheel(0,-180); p.wait_for_timeout(450); fov1=p.evaluate('G.camera.fov'); wp=pos(p)
      p.mouse.wheel(0,180); p.wait_for_timeout(450); fov2=p.evaluate('G.camera.fov')
      r['wheelZoom']={'fovBefore':round(fov0,2),'fovAfterUp':round(fov1,2),'fovAfterDown':round(fov2,2),'moved_m':round(math.hypot(wp[0]-a[0],wp[1]-a[1]),3)}
      p.locator('#zin').click(); p.wait_for_timeout(450)
      r['zoomButtons']={'plusVisible':p.locator('#zin').is_visible(),'minusVisible':p.locator('#zout').is_visible(),'plusDelta':round(p.evaluate('G.camera.fov')-fov2,2)}
    r['eye_above_floor']=round(p.evaluate('G.camera.position.y-G.room.floorAt(G.P.x,G.P.z)'),3)
    # plaque
    pl=p.locator('#plaque'); bb0=pl.bounding_box(); pl.click(); p.wait_for_timeout(200); bb1=pl.bounding_box(); txt=p.evaluate("document.querySelector('#plaque').innerText.length"); pl.click()
    r['plaque']={'closed_px':[round(bb0['width']),round(bb0['height'])],'open_px':[round(bb1['width']),round(bb1['height'])],'chars':txt,'top_open':round(bb1['y'])}
    p.wait_for_timeout(3000)  # let the next room preload
    chain=[]
    for rid,door in CHAIN:
      before=p.evaluate("document.querySelector('#room').textContent")
      stand(p,door); watch(p)
      # Enter only by tapping the door sign, never by walking into the radius.
      p.wait_for_timeout(250)
      lab=p.locator('.dl').filter(has_text=door)
      lab.first.wait_for(state='visible', timeout=12000)
      lab.first.click()
      if door=='timeline':
        p.wait_for_function("document.querySelector('#menu').classList.contains('open')",timeout=20000)
        p.wait_for_function('window._lastFade',timeout=8000); ok=True; arr=None
      else:
        p.wait_for_function(f'document.querySelector("#room").textContent!=={json.dumps(before)}&&G.ready&&!G.entering',timeout=180000)
        # after a tap-enter, confirm the stick / W still walks in the new room
        a=pos(p)
        if touch:
          cx,cy=stick(p); ev(p,'pointerdown',9,cx,cy); ev(p,'pointermove',9,cx,cy-45)
        else:
          p.keyboard.down('KeyW')
        p.wait_for_timeout(600); c=pos(p)
        if touch: ev(p,'pointerup',9,0,0)
        else: p.keyboard.up('KeyW')
        ok=p.evaluate("document.querySelector('#room').textContent")
        arr={'keepsWalking_m_0.6s':round(math.hypot(c[0]-a[0],c[1]-a[1]),2)}
      p.wait_for_timeout(300)
      tr=p.evaluate('_tr'); lf=p.evaluate('window._lastFade||null'); fd=round(lf,2) if lf else (round((tr['t1']-tr['t0'])/1000,2) if tr['t1'] else None)
      if arr is not None:
        p.evaluate("""(()=>{G.P.x=G.room.spawn.x;G.P.z=G.room.spawn.z;G.P.yaw=G.room.spawn.yaw;G.P.pitch=G.room.spawn.pitch||0;
          if(G.room.snap)G.room.snap(G.P.x,G.P.z);G.P.y=G.room.floorAt(G.P.x,G.P.z);
          (G.room.doors||[]).forEach(d=>d.armed=Math.hypot(G.P.x-d.x,G.P.z-d.z)>d.r+0.5);})()""")
        p.wait_for_timeout(300); arr['arrivalViewDarkFrac']=dark(p.screenshot())
      chain.append({'from':before,'door':door,'to':ok,'fade_s':fd,'fadePeak':round(tr['peak'],2),'loadingScreenShown':tr['load'],'arrival':arr})
    r['doorChain']=chain
    R[name]=r; ctx.close()
  ctx=b.new_context(viewport={'width':915,'height':412},has_touch=True,is_mobile=True); p=ctx.new_page(); p.goto(B+'?dev=1&room=sg_vestibule&v=7'); p.wait_for_function('window.G&&G.ready===true',timeout=180000)
  bb=p.locator('#plaque').bounding_box(); jb=p.locator('#joy').bounding_box()
  R['landscape']={'canvas':p.evaluate("[document.querySelector('canvas').clientWidth,document.querySelector('canvas').clientHeight]"),'plaque':[round(bb['x']),round(bb['y']),round(bb['width']),round(bb['height'])],'joy':[round(jb['x']),round(jb['y']),round(jb['width'])]}; ctx.close()
print(json.dumps(R,indent=1,ensure_ascii=False)); print('ERRS',errs)
