# Walkable floor grid from a scan: sample the surface, bin into cells, floor = lowest up-facing surface,
# walkable where nothing sits between floor+STEP and floor+HEAD. Writes JSON {x0,z0,cell,w,h,floor:[...] (null=blocked)}
import sys,json,numpy as np,trimesh
f,out=sys.argv[1],sys.argv[2]; scale=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
CELL=0.1; STEP=0.5; HEAD=float(sys.argv[4]) if len(sys.argv)>4 else 2.2
sc=trimesh.load(f,force='scene'); m=sc.to_geometry()
m.apply_scale(scale)
area=m.area; n=int(min(12e6,max(2e6,area/ (0.02**2))))
pts,fi=trimesh.sample.sample_surface(m,n); nrm=m.face_normals[fi]
x,y,z=pts[:,0],pts[:,1],pts[:,2]
x0,z0=x.min(),z.min(); W=int((x.max()-x0)/CELL)+1; H=int((z.max()-z0)/CELL)+1
ix=((x-x0)/CELL).astype(int); iz=((z-z0)/CELL).astype(int); cid=iz*W+ix
up=nrm[:,1]>0.75
floor=np.full(W*H,np.inf)
np.minimum.at(floor,cid[up],y[up])
# floor must be the lowest surface of any kind in the cell (else it's a ledge on top of something)
low=np.full(W*H,np.inf); np.minimum.at(low,cid,y)
ok=np.isfinite(floor)&(floor-low<0.35)
# obstacle test
rel=y-floor[cid]
blk=np.zeros(W*H,bool); sel=ok[cid]&(rel>STEP)&(rel<HEAD); blk[cid[sel]]=True
roof=np.zeros(W*H,bool); sr=ok[cid]&(rel>=HEAD)&(rel<HEAD+4.5); roof[cid[sr]]=True
walk=ok&~blk  # outdoor: no roof required
fl=floor.reshape(H,W); wk=walk.reshape(H,W)
# keep the visitor back from where the scan simply stops (open voids)
from scipy.ndimage import distance_transform_edt
anyc=np.zeros((H,W),bool); anyc[iz,ix]=True
VOID=float(sys.argv[5]) if len(sys.argv)>5 else 2.0
# distance in cells to the nearest cell with no samples
dist=distance_transform_edt(anyc)
if VOID>0: wk &= dist >= (VOID/CELL)
# erode by 2 cells (keep 20cm off walls)
from scipy.ndimage import binary_erosion,binary_opening,label
er=int(sys.argv[6]) if len(sys.argv)>6 else 4
if er>0: wk=binary_erosion(wk,iterations=er)
wk=binary_opening(wk,iterations=1) if __import__('os').environ.get('NOOPEN')!='1' else wk
if len(sys.argv)>7:  # optional keep-box xmin,xmax,zmin,zmax (to keep a room to its fully scanned part)
    bx=[float(v) for v in sys.argv[7].split(',')]; XX=x0+(np.arange(W)+.5)*CELL; ZZ=z0+(np.arange(H)+.5)*CELL
    wk&=((XX[None,:]>=bx[0])&(XX[None,:]<=bx[1])&(ZZ[:,None]>=bx[2])&(ZZ[:,None]<=bx[3]))
lab,nl=label(wk); 
if nl>0 and __import__('os').environ.get('ALLCOMP')!='1':
    sizes=np.bincount(lab.ravel()); sizes[0]=0; wk=lab==sizes.argmax()
res={'x0':float(x0),'z0':float(z0),'cell':CELL,'w':W,'h':H,'floor':[None if not wk[j,i] else round(float(fl[j,i]),3) for j in range(H) for i in range(W)],
     'bbox':[m.bounds.tolist()],'samples':n}
json.dump(res,open(out,'w'))
from PIL import Image
img=np.zeros((H,W,3),np.uint8); img[np.isfinite(fl)]=(60,60,60); img[wk]=(220,200,150)
Image.fromarray(img[::-1] if False else img).resize((W*3,H*3),0).save(out.replace('.json','.png'))
print('cells',W,H,'walk',int(wk.sum()),'floor range',np.nanmin(np.where(wk,fl,np.nan)),np.nanmax(np.where(wk,fl,np.nan)))
