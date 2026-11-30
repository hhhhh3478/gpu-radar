"""Offline security and failure regression tests; production data is never written."""
import copy
import json
import subprocess
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
import archive_history as history
import update_prices as prices
import build_seo_pages as seo

ROOT = Path(__file__).resolve().parent.parent

class RegressionTests(unittest.TestCase):
    def test_failed_fetch_keeps_old_quotes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'prices.json').write_text(json.dumps(self.payload), encoding='utf-8')
            with patch.object(prices, 'ROOT_DIR', root), patch.object(prices, '_http_get_json', side_effect=TimeoutError), patch.object(prices, '_http_post_json', side_effect=TimeoutError), patch.object(prices, '_http_get_text', side_effect=TimeoutError), patch.object(prices, 'archive_snapshot', return_value={'dates':['test'], 'total_days':1}):
                prices.main()
            result=json.loads((root/'prices.json').read_text(encoding='utf-8'))
            old={o['id']:o for o in self.payload['offers']}
            new={o['id']:o for o in result['offers']}
            for key, offer in old.items():
                self.assertEqual(offer['usd_per_hr'],new[key]['usd_per_hr'])
                self.assertEqual(offer['checked_at'],new[key]['checked_at'])
                self.assertTrue(new[key]['stale'])

    def setUp(self):
        self.payload = json.loads((ROOT / 'prices.json').read_text(encoding='utf-8'))

    def test_invalid_prices(self):
        for val in (float('nan'), float('inf'), -1):
            offers = copy.deepcopy(self.payload['offers'])
            offers[0]['usd_per_hr'] = val
            with self.assertRaises(ValueError): prices.validate_offers(offers)

    def test_empty_archive_preserves_snapshot(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / 'history'
            history.archive_snapshot(self.payload, folder, Path(tmp) / 'history.js')
            before = {p.name:p.read_bytes() for p in folder.iterdir()}
            with self.assertRaises(ValueError):
                history.archive_snapshot(dict(self.payload, offers=[]), folder, Path(tmp) / 'history.js')
            self.assertEqual(before, {p.name:p.read_bytes() for p in folder.iterdir()})

    def test_js_security_and_feasibility(self):
        subprocess.run(['node', '-e', '''
          const assert = require('assert');
          require('./affiliate_config.js'); require('./data/models_db.js'); require('./data/benchmarks_tco.js');
          assert.equal(buildAffiliateUrl('vast','javascript:alert(1)'), '#');
          assert.equal(buildAffiliateUrl('vast','https://evil.example/'), '#');
          GPU_RADAR_AFFILIATES.vast.ref_id='123'; GPU_RADAR_AFFILIATES.vast.placeholder='123';
          assert(isAffiliateConfigured('vast'));
          const r=calcThreeWayTCO({modelId:'deepseek-r1-671b',dailyTokens:1e9});
          assert.equal(r.comparison.cheapest_option,'cloud_api');
          const q=calcThreeWayTCO({modelId:'qwen3-32b',dailyTokens:1e8,cloudHourlyUsd:.34});
          assert(q.cloud_rent.cost_per_1m_usd >= q.cloud_rent.floor_cost_per_1m_at_capacity_usd);
          assert.equal(q.comparison.break_even_daily_tokens_cloud_vs_api,null);
          assert.throws(()=>calcExactVRAM('qwen3-32b',{gpuCount:1.5}));
          assert.throws(()=>calcThreeWayTCO({modelId:'flux-1-dev'}));
        '''], cwd=ROOT, check=True)

    def test_jsonld_escape(self):
        models=json.loads((ROOT/'data/models_db.json').read_text(encoding='utf-8'))['models']
        tco=json.loads((ROOT/'data/benchmarks_tco.json').read_text(encoding='utf-8'))
        templates=json.loads((ROOT/'data/templates_db.json').read_text(encoding='utf-8'))['templates']
        m=dict(models[0],name='</script><script>alert(1)</script>')
        page=seo.render_model_gpu_page(m,tco['gpus'][0],models,tco['gpus'],[],tco,{t['id']:t for t in templates},7.24,'2026-11-30')
        self.assertNotIn(m['name'],page)

if __name__ == '__main__': unittest.main()
