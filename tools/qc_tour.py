# Walk-around QC: from N spread-out walkable points in each room, look 4 ways at eye height. Internal only (qc/raw).
import asyncio,sys,json,base64,array,random
from playwright.async_api import async_playwright
from PIL import Image
ROOMS={'sg_vestibule':'fbd5cf','sg_greca':'57bc63','sg_bishops':'8ed34d','sg_lower':'f55b95','sg_chapel':'e8f0c8'}
N=int(sys.argv[2]) if len(sys.argv)>2 else 4
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for rid in sys.argv[1].split(','):
            u=ROOMS[rid]; d=json.load(open(f'assets/scans/{u}.walk.json')); a=array.array('h'); a.frombytes(base64.b64decode(d['f']))
            cells=[(j,i) for j in range(d['h']) for i in range(d['w']) if a[j*d['w']+i]!=-32768]
            pick=[cells[len(cells)//2]]
            for _ in range(N-1):
                pick.append(max(cells,key=lambda c:min((c[0]-q[0])**2+(c[1]-q[1])**2 for q in pick)))
            pg=await b.new_page(viewport={'width':800,'height':500})
            await pg.goto(f'http://localhost:8977/?dev=1&room={rid}'); await pg.wait_for_function('window.G&&G.ready',timeout=240000)
            rows=[]
            for j,i in pick:
                x=d['x0']+(i+.5)*d['cell']; z=d['z0']+(j+.5)*d['cell']; ims=[]
                for k in range(4):
                    await pg.evaluate(f'(()=>{{G.P.x={x};G.P.z={z};G.P.y=G.room.floorAt({x},{z});G.P.yaw={k*1.5708};G.P.pitch=0;G.step(0.0001);G.render();}})()')
                    await pg.screenshot(path='/tmp/t.png'); ims.append(Image.open('/tmp/t.png').resize((320,200)))
                rows.append(ims)
            o=Image.new('RGB',(1280,200*len(rows)))
            for r,ims in enumerate(rows):
                for k,im in enumerate(ims): o.paste(im,(k*320,r*200))
            o.save(f'qc/raw/tour_{rid}.png'); print(rid,'done',flush=True); await pg.close()
        await b.close()
asyncio.run(main())
