import json, subprocess, sys, tempfile, copy, re, hashlib
from pathlib import Path
sys.path.insert(0, str(Path('scripts').resolve()))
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
print('AFF/TCO',node('''require('./affiliate_config.js');require('./data/models_db.js');require('./data/benchmarks_tco.js');const t=require('./data/templates_db.json').templates;let o={};for(const mode of ['placeholder','real']){if(mode==='real')for(const [k,v] of Object.entries(GPU_RADAR_AFFILIATES))if(v.ref_param)v.ref_id='audit A&1';o[mode]={home:Object.fromEntries(Object.keys(GPU_RADAR_AFFILIATES).map(k=>[k,buildAffiliateUrl(k)])),templates:t.map(x=>[buildAffiliateUrl('vast',x.vast_launch_url),buildAffiliateUrl('runpod',x.runpod_launch_url)]),doSEO:buildAffiliateUrl('digitalocean','https://www.digitalocean.com/pricing/gpu-droplets')};}o.unsafe=buildAffiliateUrl('vast','javascript:alert(1)');const r=calcThreeWayTCO({modelId:'deepseek-r1',dailyTokens:1e9});o.tco={fit:r.throughput.fits_vram,capacity:r.cloud_rent.capacity_sufficient,hwfit:r.buy_hardware.fits_vram,winner:r.comparison.cheapest_option,cost:r.cloud_rent.cost_per_1m_usd};console.log(JSON.stringify(o));'''))
payload=json.loads(Path('prices.json').read_text(encoding='utf-8'))
for value in [float('nan'),float('inf'),-1]:
    p=copy.deepcopy(payload['offers']);p[0]['usd_per_hr']=value
    try:upd.validate_offers(p);print('PRICE VALIDATION ACCEPTED',str(value))
    except Exception as e:print(type(e).__name__)
with tempfile.TemporaryDirectory() as d:
    base=Path(d);hd=base/'history';hj=base/'history.js'
    hist.archive_snapshot(payload,hd,hj,snapshot_date='2026-11-29')
    hist.archive_snapshot(dict(payload,offers=[]),hd,hj,snapshot_date='2026-11-29')
    print('EMPTY ARCHIVE overwrites valid day:',json.loads((hd/'2026-11-29.json').read_text(encoding='utf-8'))['offers']==[])
for mode in ['timeout','empty']:
    def fake(*a,**k):
        if mode=='timeout':raise TimeoutError('audit simulated timeout')
        return {}
    upd._http_get_json=fake;upd._http_post_json=fake;upd._http_get_text=lambda *a,**k:''
    with tempfile.TemporaryDirectory() as d:
        upd.ROOT_DIR=Path(d);(upd.ROOT_DIR/'prices.json').write_text('SENTINEL')
        upd.archive_snapshot=lambda p:{'dates':['audit'],'total_days':1}
        try:upd.main();print('FETCH',mode,'completed')
        except Exception as e:print('FETCH',mode,type(e).__name__,str(e),'old preserved=',(upd.ROOT_DIR/'prices.json').read_text()=='SENTINEL')
m=copy.deepcopy(models[0]);m['name']='</script><script>alert(1)</script>'
page=seo.render_model_gpu_page(m,tco['gpus'][0],models,tco['gpus'],[],tco,{t['id']:t for t in json.loads(Path('data/templates_db.json').read_text(encoding='utf-8'))['templates']},7.24,'2026-11-30')
print('JSONLD RAW SCRIPT INJECTION',m['name'] in page)
pages=list(Path('seo').glob('*--*.html'));ld=0;links=0
for p in pages:
    s=p.read_text(encoding='utf-8');assert f'{seo.BASE_URL}/seo/{p.name}' in s
    for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):json.loads(x);ld+=1
    links+=len(re.findall('class="[^"]*aff-link',s))
print('SEO',len(pages),'JSONLD',ld,'affiliate anchors',links)
anchors=[]
from html.parser import HTMLParser
class Parser(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and 'aff-link' in a.get('class',''):anchors.append(a)
for p in pages:Parser().feed(p.read_text(encoding='utf-8'))
Path('audit_links.json').write_text(json.dumps(anchors),encoding='utf-8')
print('ALL LINK CHECK',node('''const fs=require('fs'),vm=require('vm');require('./affiliate_config.js');const as=require('./audit_links.json');let out={};for(const mode of ['placeholder','real']){if(mode==='real')for(const v of Object.values(GPU_RADAR_AFFILIATES))if(v.ref_param)v.ref_id='audit123';let bad=[];for(const a of as){let u=new URL(buildAffiliateUrl(a['data-provider'],a['data-base-url']));if(u.href.includes('YOUR_')||u.protocol!=='https:'||!a.rel.includes('noopener'))bad.push(u.href);}out[mode]={count:as.length,bad:bad.length};}let sandbox={URL};vm.runInNewContext(fs.readFileSync('affiliate_config.js','utf8').replaceAll('YOUR_VAST_ID','123456'),sandbox);out.replaceAll={configured:sandbox.isAffiliateConfigured('vast'),url:sandbox.buildAffiliateUrl('vast')};let r;require('./data/models_db.js');require('./data/benchmarks_tco.js');r=calcThreeWayTCO({modelId:'deepseek-r1-671b',dailyTokens:1e9});out.largeModel={fit:r.throughput.fits_vram,capacity:r.cloud_rent.capacity_sufficient,hwfit:r.buy_hardware.fits_vram,winner:r.comparison.cheapest_option};console.log(JSON.stringify(out));'''))
Path('audit_links.json').unlink()
