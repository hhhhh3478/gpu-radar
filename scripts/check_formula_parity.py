import json, subprocess, sys, tempfile, copy, re, hashlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_seo_pages as seo
import update_prices as upd
import archive_history as hist
def node(code):
    return json.loads(subprocess.check_output(['node','-e',code],text=True,encoding='utf-8'))
models=json.loads(Path('data/models_db.json').read_text(encoding='utf-8'))['models']
tco=json.loads(Path('data/benchmarks_tco.json').read_text(encoding='utf-8'))
js=node('''require('./data/models_db.js');require('./data/benchmarks_tco.js');let out=[];for(const m of GPU_RADAR_MODELS.models)for(const g of GPU_RADAR_TCO.gpus)for(const q of ['fp16','fp8','q4_k_m','qlora','q6_k','iq3_xs'])for(const n of [1,2,4,8])out.push([m.id,g.id,q,n,calcExactVRAM(m,{quant:q,gpuCount:n}),estimateThroughput({model:m,gpuSpec:g,quant:q,gpuCount:n})]);console.log(JSON.stringify(out));''')
md={m['id']:m for m in models};gd={g['id']:g for g in tco['gpus']};diff=[]
for mid,gid,q,n,v,t in js:
    pv=seo.calc_exact_vram(md[mid],q,gpu_count=n);pt=seo.estimate_throughput(md[mid],gd[gid],q,n,tco)
    for a,b,keys in [(v,pv,['total_gb','kv_cache_gb','weights_gb','overhead_gb']),(t,pt,['single_user_tps','batched_vllm_tps','fits_vram'])]:
        for k in keys:
            if a[k]!=b[k]:diff.append([mid,gid,q,n,k,a[k],b[k]])
print('PARITY',len(js),'cases',len(diff),'differences',diff[:8])
from collections import Counter
print('DIFF COUNTS',Counter(x[4] for x in diff),'MAX',sorted(diff,key=lambda x:abs(float(x[-1])-float(x[-2])),reverse=True)[:5])

assert not diff, diff[:5]
