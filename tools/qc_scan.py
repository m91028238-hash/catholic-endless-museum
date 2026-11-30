import asyncio,sys,json
from playwright.async_api import async_playwright
ROOMS=sys.argv[1].split(',') ; VW=int(sys.argv[2]) if len(sys.argv)>2 else 1280; VH=int(sys.argv[3]) if len(sys.argv)>3 else 800
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for rid in ROOMS:
            pg=await b.new_page(viewport={'width':VW,'height':VH},has_touch=VW<600,is_mobile=VW<600)
            errs=[]; pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(f'http://localhost:8977/?dev=1&room={rid}')
            await pg.wait_for_function('window.G&&G.ready',timeout=240000)
            await pg.wait_for_timeout(800)
            for k,yaw in enumerate([0,1.5708,3.1416,-1.5708]):
                await pg.evaluate(f'(()=>{{G.P.yaw=G.room.spawn.yaw+{yaw};G.P.pitch=0.05;G.step(0.016);G.render();}})()')
                await pg.screenshot(path=f'qc/raw/{rid}_{VW}_{k}.png')
            info=await pg.evaluate('({x:G.P.x,z:G.P.z,y:G.camera.position.y,doors:G.room.doors.map(d=>[d.x,d.z,d.label])})')
            print(rid,VW,json.dumps(info),'errors:',errs[:3],flush=True)
            await pg.close()
        await b.close()
asyncio.run(main())
