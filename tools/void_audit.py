import asyncio,sys,json,base64,array,random
from playwright.async_api import async_playwright
import numpy as np
from PIL import Image
ROOMS={'sg_vestibule':'fbd5cf','sg_bishops':'8ed34d','sg_chapel':'e8f0c8'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for rid,u in ROOMS.items():
            d=json.load(open(f'assets/scans/{u}.walk.json')); a=array.array('h'); a.frombytes(base64.b64decode(d['f']))
            cells=[(j,i) for j in range(d['h']) for i in range(d['w']) if a[j*d['w']+i]!=-32768]
            random.seed(3); pick=random.sample(cells,min(16,len(cells)))
            pg=await b.new_page(viewport={'width':480,'height':300})
            await pg.goto(f'http://localhost:8977/?dev=1&room={rid}'); await pg.wait_for_function('window.G&&G.ready',timeout=240000)
            await pg.evaluate('G.room.doors.length=0')
            worst=[]
            for j,i in pick:
                x=d['x0']+(i+.5)*d['cell']; z=d['z0']+(j+.5)*d['cell']
                for k in range(8):
                    await pg.evaluate(f'(()=>{{G.P.x={x};G.P.z={z};G.P.y=G.room.floorAt({x},{z});G.P.yaw={k*0.785};G.P.pitch=0;G.step(0.0001);G.render();}})()')
                    await pg.screenshot(path='/tmp/va.png'); im=np.asarray(Image.open('/tmp/va.png').convert('L'))[30:]
                    frac=(im<16).mean(); worst.append((frac,x,z,k))
            worst.sort(reverse=True); print(rid,'views',len(worst),'>30% black:',sum(1 for w in worst if w[0]>0.3),'worst',[(round(w[0],2),round(w[1],1),round(w[2],1),w[3]) for w in worst[:5]],flush=True)
            await pg.close()
        await b.close()
asyncio.run(main())
