# shot.py room out.png W H  x z yaw pitch [fov]
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    rid,out=sys.argv[1],sys.argv[2]; W,H=int(sys.argv[3]),int(sys.argv[4]); views=[tuple(map(float,v.split(','))) for v in sys.argv[5:]]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':W,'height':H})
        await pg.goto(f'http://localhost:8977/?dev=1&room={rid}'); await pg.wait_for_function('window.G&&G.ready',timeout=240000)
        for n,v in enumerate(views):
            x,z,yaw,pitch=v[:4]; fov=v[4] if len(v)>4 else 0
            await pg.evaluate(f'(()=>{{G.room.doors.length=0;document.querySelector("#doorlabels").innerHTML="";G.P.x={x};G.P.z={z};G.P.y=G.room.floorAt({x},{z});G.P.yaw={yaw};G.P.pitch={pitch};G.step(0.0001);if({fov}){{G.camera.fov={fov};G.camera.updateProjectionMatrix();}}G.render();}})()')
            await pg.screenshot(path=out.replace('.png',f'_{n}.png'))
        await b.close()
asyncio.run(main())
