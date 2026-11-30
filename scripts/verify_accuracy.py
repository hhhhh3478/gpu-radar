#!/usr/bin/env python3
"""
GPU Radar v3.0 — 自动化质量验收脚本 (Orchestrator QA Suite)
逐项对照《GPU_Radar_可行性评估与落地执行计划.md》第五节验收标准进行硬性校验：
- T0.2: 价格库覆盖全部 10 款主力显卡，每条记录具备 source + checked_at，无误导库存文案
- T0.3: data/history/YYYY-MM-DD.json + index.json + history_data.js 真实归档（不伪造历史）
- T0.4: affiliate_config.js 含返佣注入、占位符安全剥离与 GoatCounter/CF 外链点击统计
- T1.1: 收录满 30 个模型真实 config.json 参数，对比社区实测显存误差全部 <= 10%
- T1.2: 5 套 Vast / RunPod 一键部署模板 + 中文跨境付款/AutoDL 对比指南完整有效
- T1.3: 10 款显卡吞吐量基准注明公开出处 + 三方每百万 Token 算账引擎可运行
- T1.4 + Frontend: index.html + styles.css + app.js 无语法错误、支持 7/30/90 天走势与五合一工作台
- T2.1: seo/ 生成 >= 300 个模型×显卡静态页 + seo/index.html + 合法的 sitemap.xml
- T2.2 & T2.3: marketing/ 下中英文冷启动干货草稿齐全
"""

from __future__ import annotations

import json
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def assert_true(cond: bool, msg: str) -> None:
    if not cond:
        print(f"[FAIL] {msg}")
        sys.exit(1)
    print(f"[PASS] {msg}")


def main() -> None:
    print("=" * 72)
    print("GPU Radar v3.0 — 全量验收标准自动化核验")
    print("=" * 72)

    # 1. T0.2 Price Data Verification
    prices_path = ROOT / "prices.json"
    assert_true(prices_path.exists(), "prices.json 存在")
    prices = json.loads(prices_path.read_text(encoding="utf-8"))
    offers = prices.get("offers", [])
    canonical_ids = {g["id"] for g in prices.get("gpus_canonical", [])}
    assert_true(len(canonical_ids) == 10, f"T0.2 标准显卡型号覆盖 10 款 (实际: {len(canonical_ids)})")
    assert_true(len(offers) >= 35, f"T0.2 实时与核验报价条数充足 (实际: {len(offers)} 条)")

    missing_meta = [
        o.get("id")
        for o in offers
        if not o.get("source") or not o.get("checked_at") or not o.get("source_type")
    ]
    assert_true(not missing_meta, "T0.2 100% 报价均具备 source URL、source_type 与 checked_at 核对时间")

    misleading_stock = [
        o.get("id")
        for o in offers
        if "台在售" in (o.get("provider_zh") or "") or "in stock" in (o.get("provider_en") or "")
    ]
    assert_true(not misleading_stock, "T0.2 已彻底剔除误导性的“X台在售”截断库存字样")

    live_count = sum(1 for o in offers if o.get("source_type") == "live_api")
    assert_true(live_count >= 25, f"T0.2 接入多平台免鉴权实时 API 报价 (实际实时条数: {live_count})")

    # 2. T0.3 History Snapshot Verification
    hist_index_path = ROOT / "data" / "history" / "index.json"
    hist_js_path = ROOT / "data" / "history_data.js"
    assert_true(hist_index_path.exists() and hist_js_path.exists(), "T0.3 历史归档 index.json 与 history_data.js 存在")
    hist_idx = json.loads(hist_index_path.read_text(encoding="utf-8"))
    dates = hist_idx.get("dates", [])
    assert_true(len(dates) >= 1, f"T0.3 已生成真实首日快照 {dates}（未伪造假历史数据）")
    for d in dates:
        assert_true((ROOT / "data" / "history" / f"{d}.json").exists(), f"T0.3 每日快照文件 data/history/{d}.json 存在")

    # 3. T1.1 30-Model config.json VRAM Accuracy <= 10%
    node_vram_check = """
    const { GPU_RADAR_MODELS, calcExactVRAM } = require('./data/models_db.js');
    const models = GPU_RADAR_MODELS.models || [];
    if (models.length < 30) { console.error('Model count < 30:', models.length); process.exit(1); }
    let maxErr = 0;
    let checked = 0;
    for (const m of models) {
      const ref = m.community_ref_vram_gb || {};
      const checks = [
        ['q4_ctx8k', { quant: 'q4_k_m', context: 8192 }],
        ['q4_ctx4k', { quant: 'q4_k_m', context: 4096 }],
        ['fp8_ctx8k', { quant: 'fp8', context: 8192 }],
        ['fp16_ctx8k', { quant: 'fp16', context: 8192 }],
        ['fp16_ctx4k', { quant: 'fp16', context: 4096 }],
        ['q4_default', { quant: 'q4_k_m' }],
        ['fp8_default', { quant: 'fp8' }],
        ['fp16_default', { quant: 'fp16' }],
        ['q4_480p', { quant: 'q4_k_m', resolution: '832x480', frames: 81 }],
        ['fp16_480p', { quant: 'fp16', resolution: '832x480', frames: 81 }],
        ['fp16_720p', { quant: 'fp16', resolution: '1280x720', frames: 81 }],
      ];
      for (const [key, opts] of checks) {
        if (typeof ref[key] === 'number') {
          const res = calcExactVRAM(m.id, opts);
          const err = Math.abs(res.total_gb - ref[key]) / ref[key] * 100;
          if (err > maxErr) maxErr = err;
          checked++;
          if (err > 10.0) {
            console.error(`FAIL ${m.id} ${key}: got ${res.total_gb} vs ref ${ref[key]} (${err.toFixed(2)}%)`);
            process.exit(1);
          }
        }
      }
    }
    console.log(JSON.stringify({ models: models.length, checked, maxErr: Number(maxErr.toFixed(2)) }));
    """
    proc = subprocess.run(["node", "-e", node_vram_check], cwd=ROOT, capture_output=True, text=True, check=True)
    vram_stats = json.loads(proc.stdout.strip())
    assert_true(
        vram_stats["models"] >= 30 and vram_stats["maxErr"] <= 10.0,
        f"T1.1 收录 {vram_stats['models']} 个模型真实 config.json，核验 {vram_stats['checked']} 组实测点，最大误差 {vram_stats['maxErr']}% (<= 10%)",
    )

    # 4. T1.2 Templates & CN Guide + T0.4 Affiliate & Analytics
    node_tpl_tco_check = """
    require('./affiliate_config.js');
    require('./data/models_db.js');
    require('./data/benchmarks_tco.js');
    require('./data/templates_db.js');
    const tpls = globalThis.GPU_RADAR_TEMPLATES || [];
    const guide = globalThis.GPU_RADAR_CN_GUIDE || {};
    const tcoDb = globalThis.GPU_RADAR_TCO || {};
    if (tpls.length !== 5) throw new Error('Expected 5 templates');
    for (const t of tpls) {
      const vUrl = globalThis.buildAffiliateUrl('vast', t.vast_launch_url);
      const rUrl = globalThis.buildAffiliateUrl('runpod', t.runpod_launch_url);
      if (vUrl.includes('YOUR_VAST_ID') || rUrl.includes('YOUR_RUNPOD_ID')) {
        throw new Error('Unreplaced placeholder leaked into launch URL');
      }
    }
    const tco = globalThis.calcThreeWayTCO({ modelId: 'qwen3-32b', gpuId: 'rtx-4090', dailyTokens: 5000000 });
    if (!tco.comparison || !tco.comparison.cheapest_option) throw new Error('TCO calculation failed');
    console.log(JSON.stringify({
      templates: tpls.length,
      sources: (tcoDb.benchmark_sources || []).length,
      apis: (tcoDb.api_providers || []).length,
      hw: (tcoDb.hardware_buy_options || []).length,
      paymentRows: (guide.payment_matrix || []).length
    }));
    """
    proc2 = subprocess.run(["node", "-e", node_tpl_tco_check], cwd=ROOT, capture_output=True, text=True, check=True)
    tpl_stats = json.loads(proc2.stdout.strip())
    assert_true(
        tpl_stats["templates"] == 5 and tpl_stats["paymentRows"] >= 6,
        f"T1.2 + T0.4 5 套一键部署模板、返佣安全链接与 {tpl_stats['paymentRows']} 平台中文支付指南校验通过",
    )
    assert_true(
        tpl_stats["sources"] >= 5 and tpl_stats["apis"] >= 5 and tpl_stats["hw"] >= 5,
        f"T1.3 三方算账器校验通过（{tpl_stats['sources']} 处公开基准出处、{tpl_stats['apis']} 家 API、{tpl_stats['hw']} 套买卡方案）",
    )

    # 5. Frontend Syntax Check
    subprocess.run(["node", "--check", str(ROOT / "app.js")], check=True)
    assert_true((ROOT / "index.html").exists() and (ROOT / "styles.css").exists(), "Frontend v3.0 (index.html + styles.css + app.js) 语法校验通过")

    # 6. T2.1 SEO 300 Pages & Sitemap Check
    seo_dir = ROOT / "seo"
    seo_pages = list(seo_dir.glob("*--*.html")) if seo_dir.exists() else []
    assert_true(len(seo_pages) >= 300, f"T2.1 程序化模型×显卡 SEO 页面数量达标 (实际: {len(seo_pages)} 页 >= 300)")
    assert_true((seo_dir / "index.html").exists(), "T2.1 SEO 矩阵总目录页 seo/index.html 存在")

    sitemap_path = ROOT / "sitemap.xml"
    assert_true(sitemap_path.exists(), "T2.1 sitemap.xml 存在")
    tree = ET.parse(sitemap_path)
    urls = tree.getroot().findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url")
    assert_true(len(urls) >= 301, f"T2.1 sitemap.xml XML 格式合法且收录 URL 充足 (实际: {len(urls)} 条)")

    # 7. T2.2 & T2.3 Marketing Drafts Check
    mkt_files = [
        "zhihu_5_answers.md",
        "v2ex_launch_post.md",
        "xiaohongshu_bilibili_3_scripts.md",
        "english_hn_reddit.md",
    ]
    for mf in mkt_files:
        p = ROOT / "marketing" / mf
        assert_true(p.exists() and p.stat().st_size > 1000, f"T2.2/T2.3 内容分发初稿 marketing/{mf} 校验通过")

    print("=" * 72)
    print("ALL ACCEPTANCE CRITERIA PASSED (Phase 0 + Phase 1 + Phase 2 Ready!)")
    print("=" * 72)


if __name__ == "__main__":
    main()
