#!/bin/bash
# full-extent walk grid: no void margin, 1-cell wall clearance, all components, no roof requirement
set -e; cd /workspace/catholic-endless-museum
name=$1; src=$2; mode=$3; head=${4:-1.8}
tool=tools/walkmap.py; [ "$mode" = out ] && tool=tools/walkmap_outdoor.py
NOROOF=1 ALLCOMP=1 NOOPEN=1 python3 $tool $src /tmp/rw_$name.json 1.0 $head 0 0
python3 - "$name" << 'PY'
import json,sys,base64,struct
n=sys.argv[1]; d=json.load(open(f'/tmp/rw_{n}.json'))
f=[-32768 if v is None else max(-32767,min(32767,round(v*100))) for v in d['floor']]
out={'x0':d['x0'],'z0':d['z0'],'cell':d['cell'],'w':d['w'],'h':d['h'],'f':base64.b64encode(struct.pack('<%dh'%len(f),*f)).decode()}
json.dump(out,open(f'assets/scans/{n}.walk.json','w')); print(n,'walk cells',sum(v!=-32768 for v in f))
PY
