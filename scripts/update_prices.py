#!/usr/bin/env python3
"""
每日全自动抓取与核验全球云 GPU 价格脚本 (T0.2)
数据源优先级：
1. Live APIs（零密钥实时抓取）:
   - Vast.ai 公开 API (https://console.vast.ai/api/v0/bundles/) 按 10 大标准 GPU 家族分别拉取，
     彻底修复全局 64 条截断问题，过滤 reliability2 >= 0.98 & 剔除 < $0.03/h 异常低价诱饵，
     计算真实 floor / P25 / median / P75。
   - RunPod 公开 GraphQL API (https://api.runpod.io/graphql) 实时拉取 Community Cloud 与 Secure Cloud 时薪。
   - Vultr 公开 Plans API (https://api.vultr.com/v2/plans) 实时拉取 vcg / vdm GPU 实例按需价格。
   - DigitalOcean 官方定价页 (https://www.digitalocean.com/pricing/gpu-droplets) 与
     Lambda 官方定价页 (https://lambda.com/pricing) 实时解析公开官方报价（失败时自动回退至今日官网核验目录价）。
   - 实时 USD -> CNY 汇率 (open.er-api.com / frankfurter.app，回退 6.67)。
2. Verified Official Catalog（经官网核验的基准目录价）:
   - Google Cloud Compute Engine (us-central1 Spot & On-Demand 官方定价表)
   - Google Colab (Free Tier T4)
   - AutoDL 国内算力参考基准 (region_type: "cn_ref"，官网公开零售价按实时汇率折算 USD)

输出：
- prices.json
- data/prices.json
- prices_data.js (window.GPU_RADAR_DATA = ...)
并自动调用 archive_history.archive_snapshot() 归档当日历史快照与趋势数据。
"""

from __future__ import annotations

import datetime as dt
import json
import math
import os
import re
import statistics
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from archive_history import archive_snapshot  # noqa: E402

USER_AGENT = "GPURadar/3.0 (+https://github.com/hhhhh3478/gpu-radar)"

# 10 款标准显卡规范（用于全站统一 ID、规格对比与 30×10 SEO 矩阵）
CANONICAL_GPUS: list[dict[str, Any]] = [
    {
        "id": "t4-16g",
        "name": "NVIDIA T4",
        "vram": 16,
        "bandwidth_gbps": 320,
        "arch": "Turing",
        "fp16_tflops": 65.0,
    },
    {
        "id": "l4-24g",
        "name": "NVIDIA L4",
        "vram": 24,
        "bandwidth_gbps": 300,
        "arch": "Ada Lovelace",
        "fp16_tflops": 121.0,
    },
    {
        "id": "rtx-3090",
        "name": "NVIDIA RTX 3090",
        "vram": 24,
        "bandwidth_gbps": 936,
        "arch": "Ampere",
        "fp16_tflops": 71.0,
    },
    {
        "id": "rtx-4090",
        "name": "NVIDIA RTX 4090",
        "vram": 24,
        "bandwidth_gbps": 1008,
        "arch": "Ada Lovelace",
        "fp16_tflops": 165.2,
    },
    {
        "id": "rtx-5090",
        "name": "NVIDIA RTX 5090",
        "vram": 32,
        "bandwidth_gbps": 1792,
        "arch": "Blackwell",
        "fp16_tflops": 419.0,
    },
    {
        "id": "a6000-48g",
        "name": "NVIDIA RTX A6000 / A40",
        "vram": 48,
        "bandwidth_gbps": 768,
        "arch": "Ampere",
        "fp16_tflops": 154.8,
    },
    {
        "id": "l40s-48g",
        "name": "NVIDIA L40S",
        "vram": 48,
        "bandwidth_gbps": 864,
        "arch": "Ada Lovelace",
        "fp16_tflops": 362.0,
    },
    {
        "id": "a100-80g",
        "name": "NVIDIA A100 80GB",
        "vram": 80,
        "bandwidth_gbps": 2039,
        "arch": "Ampere",
        "fp16_tflops": 312.0,
    },
    {
        "id": "h100-80g",
        "name": "NVIDIA H100 80GB",
        "vram": 80,
        "bandwidth_gbps": 3350,
        "arch": "Hopper",
        "fp16_tflops": 989.0,
    },
    {
        "id": "h200-140g",
        "name": "NVIDIA H200 140GB",
        "vram": 140,
        "bandwidth_gbps": 4800,
        "arch": "Hopper",
        "fp16_tflops": 989.0,
    },
]

CANONICAL_BY_ID: dict[str, dict[str, Any]] = {g["id"]: g for g in CANONICAL_GPUS}

# 各云平台支持的中文开发者常用付款方式（经官方文档核验）
PAYMENTS: dict[str, list[str]] = {
    "vast": ["Visa/Mastercard", "Crypto (BitPay/USDC)", "Stripe"],
    "runpod": ["Visa/Mastercard", "Crypto", "Stripe"],
    "vultr": ["Alipay (支付宝)", "PayPal", "Visa/Mastercard"],
    "digitalocean": ["Visa/Mastercard", "PayPal", "Apple/Google Pay"],
    "lambda": ["Visa/Mastercard", "Google/Apple Pay"],
    "gcp": ["Visa/Mastercard (外币双币卡)", "Google Cloud Billing"],
    "colab": ["Free Google Account"],
    "autodl": ["Alipay (支付宝)", "WeChat Pay (微信支付)"],
}

# Vast.ai 10 大标准显卡映射与显存过滤阈值（防止 40GB A100 或 48GB 魔改 4090 混入标准档位）
VAST_FAMILY_SPECS: list[tuple[str, list[tuple[str, float, float]]]] = [
    ("t4-16g", [("Tesla T4", 14.0, 20.0), ("T4", 14.0, 20.0)]),
    ("l4-24g", [("L4", 20.0, 28.0)]),
    ("rtx-3090", [("RTX 3090", 22.0, 26.0)]),
    ("rtx-4090", [("RTX 4090", 22.0, 26.0)]),
    ("rtx-5090", [("RTX 5090", 30.0, 36.0)]),
    ("a6000-48g", [("RTX A6000", 44.0, 52.0), ("A40", 44.0, 52.0)]),
    ("l40s-48g", [("L40S", 44.0, 52.0)]),
    ("a100-80g", [("A100 PCIE", 70.0, 86.0), ("A100 SXM4", 70.0, 86.0)]),
    ("h100-80g", [("H100 PCIE", 70.0, 86.0), ("H100 SXM", 70.0, 86.0)]),
    ("h200-140g", [("H200", 130.0, 150.0), ("H200 NVL", 130.0, 150.0)]),
]

# RunPod GraphQL gpuTypes -> 10 大标准显卡映射（优先最具代表性的单卡型号）
RUNPOD_GPU_MAP: dict[str, tuple[str, int]] = {
    "NVIDIA L4": ("l4-24g", 24),
    "NVIDIA GeForce RTX 3090": ("rtx-3090", 24),
    "NVIDIA GeForce RTX 4090": ("rtx-4090", 24),
    "NVIDIA GeForce RTX 5090": ("rtx-5090", 32),
    "NVIDIA RTX A6000": ("a6000-48g", 48),
    "NVIDIA L40S": ("l40s-48g", 48),
    "NVIDIA A100 80GB PCIe": ("a100-80g", 80),
    "NVIDIA H100 PCIe": ("h100-80g", 80),
    "NVIDIA H200": ("h200-140g", 141),
}

# 官网核验静态参考目录价（用于不提供无密钥实时 API 的云平台及国内对照标尺）
STATIC_CATALOG_SPECS: list[dict[str, Any]] = [
    # Google Colab Free Tier
    {
        "id": "colab-t4-16g-free",
        "gpu_id": "t4-16g",
        "gpu": "NVIDIA T4",
        "vram": 16,
        "provider_key": "colab",
        "provider_zh": "Google Colab 免费版",
        "provider_en": "Google Colab (Free Tier)",
        "region_type": "global",
        "tier": "free",
        "usd_per_hr": 0.0,
        "price_median_usd": 0.0,
        "source_type": "verified_catalog",
        "source": "https://colab.research.google.com/",
        "pricing_page_url": "https://colab.research.google.com/signup",
        "verified_note_zh": "免费层动态分配 T4 16GB（受限额与 90 分钟空闲断开约束）",
        "verified_note_en": "Free tier dynamic T4 16GB quota (subject to usage limits)",
    },
    # Google Cloud Compute Engine (us-central1 官网核算)
    {
        "id": "gcp-t4-16g-spot",
        "gpu_id": "t4-16g",
        "gpu": "NVIDIA T4",
        "vram": 16,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (Spot · us-central1)",
        "provider_en": "Google Cloud (Spot · us-central1)",
        "region_type": "global",
        "tier": "spot",
        "usd_per_hr": 0.21,
        "price_median_usd": 0.21,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/spot-vms/pricing",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：n1-standard-4 Spot ($0.102/h) + T4 Spot ($0.11/h)",
        "verified_note_en": "Verified GCP us-central1 Spot VM: n1-standard-4 ($0.102) + T4 ($0.11)",
    },
    {
        "id": "gcp-t4-16g-ondemand",
        "gpu_id": "t4-16g",
        "gpu": "NVIDIA T4",
        "vram": 16,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (按需 · us-central1)",
        "provider_en": "Google Cloud (On-Demand · us-central1)",
        "region_type": "global",
        "tier": "ondemand",
        "usd_per_hr": 0.54,
        "price_median_usd": 0.54,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "pricing_page_url": "https://cloud.google.com/compute/gpus-pricing",
        "verified_note_zh": "官网核验：n1-standard-4 ($0.19/h) + T4 GPU ($0.35/h)",
        "verified_note_en": "Verified GCP us-central1 On-Demand: n1-standard-4 ($0.19) + T4 ($0.35)",
    },
    {
        "id": "gcp-l4-24g-spot",
        "gpu_id": "l4-24g",
        "gpu": "NVIDIA L4",
        "vram": 24,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (g2-standard-4 Spot)",
        "provider_en": "Google Cloud (g2-standard-4 Spot)",
        "region_type": "global",
        "tier": "spot",
        "usd_per_hr": 0.42,
        "price_median_usd": 0.42,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/spot-vms/pricing",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：us-central1 g2-standard-4 Spot ($0.423/h)",
        "verified_note_en": "Verified GCP us-central1 g2-standard-4 Spot VM ($0.423/h)",
    },
    {
        "id": "gcp-l4-24g-ondemand",
        "gpu_id": "l4-24g",
        "gpu": "NVIDIA L4",
        "vram": 24,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (g2-standard-4 按需)",
        "provider_en": "Google Cloud (g2-standard-4 On-Demand)",
        "region_type": "global",
        "tier": "ondemand",
        "usd_per_hr": 0.71,
        "price_median_usd": 0.71,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：us-central1 g2-standard-4 按需价 ($0.7068/h)",
        "verified_note_en": "Verified GCP us-central1 g2-standard-4 On-Demand ($0.7068/h)",
    },
    {
        "id": "gcp-a100-80g-spot",
        "gpu_id": "a100-80g",
        "gpu": "NVIDIA A100 80GB",
        "vram": 80,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (a2-ultragpu-1g Spot)",
        "provider_en": "Google Cloud (a2-ultragpu-1g Spot)",
        "region_type": "global",
        "tier": "spot",
        "usd_per_hr": 3.00,
        "price_median_usd": 3.00,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/spot-vms/pricing",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：us-central1 a2-ultragpu-1g Spot ($3.00–$3.04/h)",
        "verified_note_en": "Verified GCP us-central1 a2-ultragpu-1g Spot ($3.00–$3.04/h)",
    },
    {
        "id": "gcp-a100-80g-ondemand",
        "gpu_id": "a100-80g",
        "gpu": "NVIDIA A100 80GB",
        "vram": 80,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (a2-ultragpu-1g 按需)",
        "provider_en": "Google Cloud (a2-ultragpu-1g On-Demand)",
        "region_type": "global",
        "tier": "ondemand",
        "usd_per_hr": 5.07,
        "price_median_usd": 5.07,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：us-central1 a2-ultragpu-1g 按需价 ($5.0688/h)",
        "verified_note_en": "Verified GCP us-central1 a2-ultragpu-1g On-Demand ($5.0688/h)",
    },
    {
        "id": "gcp-h100-80g-spot",
        "gpu_id": "h100-80g",
        "gpu": "NVIDIA H100 80GB",
        "vram": 80,
        "provider_key": "gcp",
        "provider_zh": "Google Cloud (a3-highgpu-1g Spot)",
        "provider_en": "Google Cloud (a3-highgpu-1g Spot)",
        "region_type": "global",
        "tier": "spot",
        "usd_per_hr": 6.59,
        "price_median_usd": 6.59,
        "source_type": "verified_catalog",
        "source": "https://cloud.google.com/spot-vms/pricing",
        "pricing_page_url": "https://cloud.google.com/products/compute/pricing/accelerator-optimized",
        "verified_note_zh": "官网核验：us-central1 a3-highgpu-1g Spot ($6.5876/h)",
        "verified_note_en": "Verified GCP us-central1 a3-highgpu-1g Spot ($6.5876/h)",
    },
    # AutoDL CN Reference Benchmark (诚实对照标尺，无返佣，按实时汇率折算 USD)
    {
        "id": "autodl-rtx-3090-cnref",
        "gpu_id": "rtx-3090",
        "gpu": "NVIDIA RTX 3090",
        "vram": 24,
        "provider_key": "autodl",
        "provider_zh": "AutoDL 国内参考基准 (¥1.32/h)",
        "provider_en": "AutoDL CN Reference (¥1.32/h)",
        "region_type": "cn_ref",
        "tier": "ondemand",
        "cny_per_hr": 1.32,
        "source_type": "verified_catalog",
        "source": "https://www.autodl.com/",
        "pricing_page_url": "https://www.autodl.com/",
        "verified_note_zh": "国内标尺无返佣：AutoDL 官网按量挂牌价 ¥1.32/h 折算",
        "verified_note_en": "CN domestic reference (no affiliate): AutoDL listed ¥1.32/hr",
    },
    {
        "id": "autodl-rtx-4090-cnref",
        "gpu_id": "rtx-4090",
        "gpu": "NVIDIA RTX 4090",
        "vram": 24,
        "provider_key": "autodl",
        "provider_zh": "AutoDL 国内参考基准 (¥1.88/h)",
        "provider_en": "AutoDL CN Reference (¥1.88/h)",
        "region_type": "cn_ref",
        "tier": "ondemand",
        "cny_per_hr": 1.88,
        "source_type": "verified_catalog",
        "source": "https://www.autodl.com/",
        "pricing_page_url": "https://www.autodl.com/",
        "verified_note_zh": "国内标尺无返佣：AutoDL 官网按量挂牌价 ¥1.88/h 折算",
        "verified_note_en": "CN domestic reference (no affiliate): AutoDL listed ¥1.88/hr",
    },
    {
        "id": "autodl-rtx-5090-cnref",
        "gpu_id": "rtx-5090",
        "gpu": "NVIDIA RTX 5090",
        "vram": 32,
        "provider_key": "autodl",
        "provider_zh": "AutoDL 国内参考基准 (¥2.78/h)",
        "provider_en": "AutoDL CN Reference (¥2.78/h)",
        "region_type": "cn_ref",
        "tier": "ondemand",
        "cny_per_hr": 2.78,
        "source_type": "verified_catalog",
        "source": "https://www.autodl.com/",
        "pricing_page_url": "https://www.autodl.com/",
        "verified_note_zh": "国内标尺无返佣：AutoDL 官网按量挂牌价 ¥2.78/h 折算",
        "verified_note_en": "CN domestic reference (no affiliate): AutoDL listed ¥2.78/hr",
    },
    {
        "id": "autodl-a100-80g-cnref",
        "gpu_id": "a100-80g",
        "gpu": "NVIDIA A800 / A100 80GB",
        "vram": 80,
        "provider_key": "autodl",
        "provider_zh": "AutoDL 国内参考基准 (A800 80G ¥5.59/h)",
        "provider_en": "AutoDL CN Reference (A800 80G ¥5.59/h)",
        "region_type": "cn_ref",
        "tier": "ondemand",
        "cny_per_hr": 5.59,
        "source_type": "verified_catalog",
        "source": "https://www.autodl.com/",
        "pricing_page_url": "https://www.autodl.com/",
        "verified_note_zh": "国内标尺无返佣：AutoDL 官网 A800-80GB 挂牌价 ¥5.59/h 折算",
        "verified_note_en": "CN domestic reference (no affiliate): AutoDL A800 80GB ¥5.59/hr",
    },
    {
        "id": "autodl-h100-80g-cnref",
        "gpu_id": "h100-80g",
        "gpu": "NVIDIA H800 / H100 80GB",
        "vram": 80,
        "provider_key": "autodl",
        "provider_zh": "AutoDL 国内参考基准 (H800 80G ¥9.98/h)",
        "provider_en": "AutoDL CN Reference (H800 80G ¥9.98/h)",
        "region_type": "cn_ref",
        "tier": "ondemand",
        "cny_per_hr": 9.98,
        "source_type": "verified_catalog",
        "source": "https://www.autodl.com/",
        "pricing_page_url": "https://www.autodl.com/",
        "verified_note_zh": "国内标尺无返佣：AutoDL 官网 H800-80GB 挂牌价 ¥9.98/h 折算",
        "verified_note_en": "CN domestic reference (no affiliate): AutoDL H800 80GB ¥9.98/hr",
    },
]

# 回退目录（仅当网络拉取 DigitalOcean / Lambda / Vultr / RunPod 失败时使用，保持与 2026-11 官网一致）
FALLBACK_DO_RATES: dict[str, tuple[str, int, float]] = {
    "l40s-48g": ("NVIDIA L40S", 48, 1.57),
    "h100-80g": ("NVIDIA H100 80GB", 80, 4.41),
    "h200-140g": ("NVIDIA H200 141GB", 141, 4.47),
}

FALLBACK_LAMBDA_RATES: dict[str, tuple[str, int, float, str]] = {
    "a6000-48g": ("NVIDIA RTX A6000", 48, 1.09, "1x RTX A6000"),
    "a100-80g": ("NVIDIA A100 80GB", 80, 3.19, "8x HGX A100 80GB 折合单卡"),
    "h100-80g": ("NVIDIA H100 80GB", 80, 3.79, "1x H100 PCIe"),
}

FALLBACK_VULTR_RATES: dict[str, tuple[str, int, float]] = {
    "l40s-48g": ("NVIDIA L40S", 48, 1.67),
    "a6000-48g": ("NVIDIA A40", 48, 1.71),
    "a100-80g": ("NVIDIA A100 80GB", 80, 2.40),
}


def _http_get_text(url: str, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def _http_get_json(url: str, timeout: int = 15) -> Any:
    return json.loads(_http_get_text(url, timeout=timeout))


def _http_post_json(url: str, body: dict[str, Any], timeout: int = 15) -> Any:
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": USER_AGENT},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _quantile(sorted_vals: list[float], q: float) -> float:
    if not sorted_vals:
        return 0.0
    if len(sorted_vals) == 1:
        return float(sorted_vals[0])
    pos = (len(sorted_vals) - 1) * q
    lo = int(pos)
    hi = min(len(sorted_vals) - 1, lo + 1)
    frac = pos - lo
    return sorted_vals[lo] * (1.0 - frac) + sorted_vals[hi] * frac


def fetch_usd_to_cny() -> tuple[float, str]:
    """实时获取 USD->CNY 汇率，失败时回退至近期核验汇率 6.67。"""
    endpoints = [
        ("https://open.er-api.com/v6/latest/USD", lambda d: d["rates"]["CNY"]),
        ("https://api.frankfurter.app/latest?from=USD&to=CNY", lambda d: d["rates"]["CNY"]),
    ]
    for url, extractor in endpoints:
        try:
            data = _http_get_json(url, timeout=10)
            rate = float(extractor(data))
            if 5.5 <= rate <= 8.5:
                return round(rate, 4), url
        except Exception:
            continue
    return 6.67, "fallback_static"


def fetch_vast_offers(checked_at: str) -> list[dict[str, Any]]:
    """
    按 10 大标准 GPU 家族逐一查询 Vast.ai 公开 bundles API，彻底绕开全局 64 条截断。
    过滤条件：verified=true, rentable=true, num_gpus=1, reliability2>=0.98,
    严格按标准显卡 VRAM 上下限过滤，并剔除 < $0.03/h 的损坏/诱饵节点。
    """
    results: list[dict[str, Any]] = []
    endpoint = "https://console.vast.ai/api/v0/bundles/"

    for gpu_id, specs in VAST_FAMILY_SPECS:
        cmeta = CANONICAL_BY_ID[gpu_id]
        clean_prices: list[float] = []
        reliabilities: list[float] = []

        for vast_gpu_name, min_ram_gb, max_ram_gb in specs:
            query = {
                "verified": {"eq": True},
                "rentable": {"eq": True},
                "num_gpus": {"eq": 1},
                "reliability2": {"gte": 0.98},
                "gpu_name": {"eq": vast_gpu_name},
                "order": [["dph_total", "asc"]],
                "limit": 200,
            }
            url = f"{endpoint}?q={urllib.parse.quote(json.dumps(query))}"
            data = _http_get_json(url, timeout=18)
            for offer in data.get("offers") or []:
                ram_gb = float(offer.get("gpu_ram") or 0.0) / 1024.0
                dph = offer.get("dph_total")
                rel = offer.get("reliability2")
                if dph is None:
                    continue
                price = float(dph)
                if price < 0.03:
                    continue
                if not (min_ram_gb <= ram_gb <= max_ram_gb):
                    continue
                clean_prices.append(price)
                if rel is not None:
                    reliabilities.append(float(rel))

        if not clean_prices:
            continue

        clean_prices.sort()
        floor_usd = round(clean_prices[0], 2)
        p25_usd = round(_quantile(clean_prices, 0.25), 2)
        median_usd = round(statistics.median(clean_prices), 2)
        p75_usd = round(_quantile(clean_prices, 0.75), 2)
        rel_min = round(min(reliabilities), 2) if reliabilities else 0.98

        results.append(
            {
                "id": f"vast-{gpu_id}-spot",
                "gpu_id": gpu_id,
                "gpu": cmeta["name"],
                "vram": cmeta["vram"],
                "provider_key": "vast",
                "provider_zh": "Vast.ai 实时市场",
                "provider_en": "Vast.ai Marketplace",
                "region_type": "global",
                "tier": "spot",
                "usd_per_hr": floor_usd,
                "price_p25_usd": p25_usd,
                "price_median_usd": median_usd,
                "price_p75_usd": p75_usd,
                "reliability_min": rel_min,
                "source_type": "live_api",
                "source": endpoint,
                "pricing_page_url": "https://vast.ai/pricing",
                "checked_at": checked_at,
                "verified_note_zh": f"实时 API 按卡拉取 {len(clean_prices)} 个节点（已过滤可信度 ≥98% 及异常低价）",
                "verified_note_en": f"Live API per-GPU fetch ({len(clean_prices)} nodes, reliability ≥98%, outlier-cleaned)",
                "payment_cn": PAYMENTS["vast"],
            }
        )
    return results


def fetch_runpod_offers(checked_at: str) -> list[dict[str, Any]]:
    """
    通过 RunPod 无密钥公开 GraphQL endpoint (https://api.runpod.io/graphql) 实时获取
    Community Cloud 与 Secure Cloud 价格。
    """
    endpoint = "https://api.runpod.io/graphql"
    gql = {
        "query": """query {
  gpuTypes {
    id
    displayName
    memoryInGb
    communityCloud
    secureCloud
    communityPrice
    securePrice
  }
}"""
    }
    data = _http_post_json(endpoint, gql, timeout=15)
    gpu_types = (data.get("data") or {}).get("gpuTypes") or []
    by_id = {g["id"]: g for g in gpu_types if g.get("id")}

    offers: list[dict[str, Any]] = []
    for rp_id, (gpu_id, vram) in RUNPOD_GPU_MAP.items():
        row = by_id.get(rp_id)
        if not row:
            continue
        cmeta = CANONICAL_BY_ID[gpu_id]
        comm_price = row.get("communityPrice")
        sec_price = row.get("securePrice")

        if row.get("communityCloud") and comm_price and float(comm_price) > 0:
            p = round(float(comm_price), 2)
            offers.append(
                {
                    "id": f"runpod-{gpu_id}-community",
                    "gpu_id": gpu_id,
                    "gpu": cmeta["name"],
                    "vram": vram,
                    "provider_key": "runpod",
                    "provider_zh": "RunPod Community Cloud",
                    "provider_en": "RunPod Community Cloud",
                    "region_type": "global",
                    "tier": "spot",
                    "usd_per_hr": p,
                    "price_median_usd": p,
                    "source_type": "live_api",
                    "source": endpoint,
                    "pricing_page_url": "https://www.runpod.io/pricing",
                    "checked_at": checked_at,
                    "verified_note_zh": "RunPod GraphQL 实时接口 (Community Cloud 社区算力)",
                    "verified_note_en": "Live RunPod GraphQL API (Community Cloud)",
                    "payment_cn": PAYMENTS["runpod"],
                }
            )

        if row.get("secureCloud") and sec_price and float(sec_price) > 0:
            p = round(float(sec_price), 2)
            offers.append(
                {
                    "id": f"runpod-{gpu_id}-secure",
                    "gpu_id": gpu_id,
                    "gpu": cmeta["name"],
                    "vram": vram,
                    "provider_key": "runpod",
                    "provider_zh": "RunPod Secure Cloud",
                    "provider_en": "RunPod Secure Cloud",
                    "region_type": "global",
                    "tier": "ondemand",
                    "usd_per_hr": p,
                    "price_median_usd": p,
                    "source_type": "live_api",
                    "source": endpoint,
                    "pricing_page_url": "https://www.runpod.io/pricing",
                    "checked_at": checked_at,
                    "verified_note_zh": "RunPod GraphQL 实时接口 (Secure Cloud 企业机房独享)",
                    "verified_note_en": "Live RunPod GraphQL API (Secure Cloud Tier-3/4 Datacenter)",
                    "payment_cn": PAYMENTS["runpod"],
                }
            )

    return offers


def fetch_vultr_offers(checked_at: str) -> list[dict[str, Any]]:
    """
    通过 Vultr 公开 Plans API (https://api.vultr.com/v2/plans?per_page=500)
    拉取单卡 L40S / A40 / A100 80GB 实时按需价格（失败时使用官网核验价兜底）。
    """
    endpoint = "https://api.vultr.com/v2/plans?per_page=500"
    parsed: dict[str, tuple[str, int, float, str]] = {}
    try:
        data = _http_get_json(endpoint, timeout=15)
        for plan in data.get("plans") or []:
            pid = str(plan.get("id") or "")
            hourly = plan.get("hourly_cost")
            if not hourly or float(hourly) <= 0:
                continue
            p = round(float(hourly), 2)
            if pid == "vcg-l40s-16c-180g-48vram":
                parsed["l40s-48g"] = ("NVIDIA L40S", 48, p, "live_api")
            elif pid == "vcg-a40-24c-120g-48vram":
                parsed["a6000-48g"] = ("NVIDIA A40", 48, p, "live_api")
            elif pid == "vcg-a100-12c-120g-80vram":
                parsed["a100-80g"] = ("NVIDIA A100 80GB", 80, p, "live_api")
    except Exception as exc:
        print(f"[WARN] Vultr live API fallback ({exc})")

    if not parsed:
        for gid, (gname, vram, price) in FALLBACK_VULTR_RATES.items():
            parsed[gid] = (gname, vram, price, "verified_catalog")

    offers: list[dict[str, Any]] = []
    for gid, (gname, vram, price, src_type) in parsed.items():
        offers.append(
            {
                "id": f"vultr-{gid}-ondemand",
                "gpu_id": gid,
                "gpu": gname,
                "vram": vram,
                "provider_key": "vultr",
                "provider_zh": "Vultr Cloud GPU",
                "provider_en": "Vultr Cloud GPU",
                "region_type": "global",
                "tier": "ondemand",
                "usd_per_hr": price,
                "price_median_usd": price,
                "source_type": src_type,
                "source": endpoint if src_type == "live_api" else "https://www.vultr.com/pricing/",
                "pricing_page_url": "https://www.vultr.com/pricing/",
                "checked_at": checked_at,
                "verified_note_zh": (
                    "Vultr v2 公开 Plans API 实时报价（支持支付宝/PayPal）"
                    if src_type == "live_api"
                    else "Vultr 官网价格页核验报价（支持支付宝/PayPal）"
                ),
                "verified_note_en": (
                    "Live Vultr v2 public plans API (Alipay/PayPal supported)"
                    if src_type == "live_api"
                    else "Verified Vultr official pricing page"
                ),
                "payment_cn": PAYMENTS["vultr"],
            }
        )
    return offers


def fetch_digitalocean_offers(checked_at: str) -> list[dict[str, Any]]:
    """
    实时解析 DigitalOcean 官方 GPU Droplets 定价页面公开价格（https://www.digitalocean.com/pricing/gpu-droplets）。
    若页面结构变动则回退至 2026-11 官网核验目录价。
    """
    url = "https://www.digitalocean.com/pricing/gpu-droplets"
    parsed: dict[str, tuple[str, int, float, str]] = {}
    try:
        html = _http_get_text(url, timeout=15)
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
        sku_map = [
            ("NVIDIA L40S", "l40s-48g", "NVIDIA L40S", 48),
            ("NVIDIA HGX H100", "h100-80g", "NVIDIA H100 80GB", 80),
            ("NVIDIA HGX H200", "h200-140g", "NVIDIA H200 141GB", 141),
        ]
        for label, gid, gname, vram in sku_map:
            m = re.search(re.escape(label) + r"\s+\$([0-9]+\.[0-9]+)\s*/GPU/hour\s+On-Demand", text)
            if m:
                parsed[gid] = (gname, vram, round(float(m.group(1)), 2), "live_api")
    except Exception as exc:
        print(f"[WARN] DigitalOcean live page fallback ({exc})")

    if len(parsed) < len(FALLBACK_DO_RATES):
        for gid, (gname, vram, price) in FALLBACK_DO_RATES.items():
            parsed.setdefault(gid, (gname, vram, price, "verified_catalog"))

    offers: list[dict[str, Any]] = []
    for gid, (gname, vram, price, src_type) in parsed.items():
        offers.append(
            {
                "id": f"digitalocean-{gid}-ondemand",
                "gpu_id": gid,
                "gpu": gname,
                "vram": vram,
                "provider_key": "digitalocean",
                "provider_zh": "DigitalOcean GPU Droplet",
                "provider_en": "DigitalOcean GPU Droplet",
                "region_type": "global",
                "tier": "ondemand",
                "usd_per_hr": price,
                "price_median_usd": price,
                "source_type": src_type,
                "source": url,
                "pricing_page_url": url,
                "checked_at": checked_at,
                "verified_note_zh": "DigitalOcean 官方 GPU Droplets 定价页实时核验（含 5TB 本地盘及 10–15TB 流量）",
                "verified_note_en": "Verified DigitalOcean official GPU Droplets pricing page",
                "payment_cn": PAYMENTS["digitalocean"],
            }
        )
    return offers


def fetch_lambda_offers(checked_at: str) -> list[dict[str, Any]]:
    """
    实时解析 Lambda 官方定价页 (https://lambda.com/pricing)，失败时回退至官网核验目录价。
    """
    url = "https://lambda.com/pricing"
    parsed: dict[str, tuple[str, int, float, str, str]] = {}
    try:
        html = _http_get_text(url, timeout=15)
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
        patterns = [
            ("a6000-48g", "NVIDIA RTX A6000", 48, r"NVIDIA A6000\s+48 GB\s+\d+\s+[\d,]+\s+GiB\s+[\d.]+\s+\w+\s+SSD\s+\$([0-9.]+)", "1x RTX A6000"),
            ("a100-80g", "NVIDIA A100 80GB", 80, r"NVIDIA HGX A100\s+80 GB\s+\d+\s+[\d,]+\s+GiB\s+[\d.]+\s+TiB SSD\s+\$([0-9.]+)", "8x HGX A100 80GB 折合单卡"),
            ("h100-80g", "NVIDIA H100 80GB", 80, r"NVIDIA H100 PCIe\s+80 GB\s+\d+\s+[\d,]+\s+GiB\s+[\d.]+\s+TiB SSD\s+\$([0-9.]+)", "1x H100 PCIe"),
        ]
        for gid, gname, vram, pat, note in patterns:
            m = re.search(pat, text)
            if m:
                parsed[gid] = (gname, vram, round(float(m.group(1)), 2), note, "live_api")
    except Exception as exc:
        print(f"[WARN] Lambda live page fallback ({exc})")

    if len(parsed) < len(FALLBACK_LAMBDA_RATES):
        for gid, (gname, vram, price, note) in FALLBACK_LAMBDA_RATES.items():
            parsed.setdefault(gid, (gname, vram, price, note, "verified_catalog"))

    offers: list[dict[str, Any]] = []
    for gid, (gname, vram, price, note, src_type) in parsed.items():
        offers.append(
            {
                "id": f"lambda-{gid}-ondemand",
                "gpu_id": gid,
                "gpu": gname,
                "vram": vram,
                "provider_key": "lambda",
                "provider_zh": "Lambda Cloud (直连集群)",
                "provider_en": "Lambda Cloud (On-Demand)",
                "region_type": "global",
                "tier": "ondemand",
                "usd_per_hr": price,
                "price_median_usd": price,
                "source_type": src_type,
                "source": url,
                "pricing_page_url": url,
                "checked_at": checked_at,
                "verified_note_zh": f"Lambda 官方定价页核验：{note}（零出网流量费）",
                "verified_note_en": f"Verified Lambda official pricing: {note} (zero egress fee)",
                "payment_cn": PAYMENTS["lambda"],
            }
        )
    return offers


def build_static_catalog_offers(checked_at: str, usd_to_cny: float) -> list[dict[str, Any]]:
    offers: list[dict[str, Any]] = []
    for spec in STATIC_CATALOG_SPECS:
        item = dict(spec)
        if "cny_per_hr" in item:
            cny_val = float(item.pop("cny_per_hr"))
            usd_val = round(cny_val / usd_to_cny, 2)
            item["usd_per_hr"] = usd_val
            item["price_median_usd"] = usd_val
            item["cny_per_hr"] = cny_val
        item["checked_at"] = checked_at
        item["payment_cn"] = PAYMENTS[item["provider_key"]]
        offers.append(item)
    return offers


def validate_offers(offers: list[dict[str, Any]]) -> None:
    required_keys = {
        "id",
        "gpu_id",
        "gpu",
        "vram",
        "provider_key",
        "provider_zh",
        "provider_en",
        "region_type",
        "tier",
        "usd_per_hr",
        "price_median_usd",
        "source_type",
        "source",
        "pricing_page_url",
        "checked_at",
        "verified_note_zh",
        "verified_note_en",
        "payment_cn",
    }
    valid_gpu_ids = set(CANONICAL_BY_ID.keys())
    seen_ids: set[str] = set()

    for idx, offer in enumerate(offers):
        for key in ("usd_per_hr", "price_median_usd"):
            value = offer.get(key)
            if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value < 0:
                raise ValueError(f"Invalid {key}: {value}")
        for key in ("source", "pricing_page_url"):
            if not str(offer.get(key, "")).startswith("https://"):
                raise ValueError(f"Invalid URL: {key}")
        missing = required_keys - set(offer.keys())
        if missing:
            raise ValueError(f"Offer #{idx} ({offer.get('id')}) missing required keys: {sorted(missing)}")
        if offer["gpu_id"] not in valid_gpu_ids:
            raise ValueError(f"Offer {offer['id']} has unknown gpu_id: {offer['gpu_id']}")
        if offer["region_type"] not in ("global", "cn_ref"):
            raise ValueError(f"Offer {offer['id']} invalid region_type: {offer['region_type']}")
        if offer["tier"] not in ("spot", "ondemand", "free"):
            raise ValueError(f"Offer {offer['id']} invalid tier: {offer['tier']}")
        if offer["source_type"] not in ("live_api", "verified_catalog"):
            raise ValueError(f"Offer {offer['id']} invalid source_type: {offer['source_type']}")
        if not isinstance(offer["payment_cn"], list) or not offer["payment_cn"]:
            raise ValueError(f"Offer {offer['id']} payment_cn must be a non-empty list")
        if offer["id"] in seen_ids:
            raise ValueError(f"Duplicate offer id: {offer['id']}")
        seen_ids.add(offer["id"])

    # 确保 10 大标准 GPU 都有覆盖
    covered = {o["gpu_id"] for o in offers}
    missing_gpus = valid_gpu_ids - covered
    if missing_gpus:
        raise ValueError(f"Missing offers for canonical GPUs: {sorted(missing_gpus)}")


def atomic_write(path, text):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(text, encoding="utf-8")
    os.replace(temp, path)


def main() -> None:
    now_iso = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    usd_to_cny, fx_source = fetch_usd_to_cny()
    print(f"[INFO] USD->CNY rate: {usd_to_cny} (source: {fx_source})")

    vast_offers: list[dict[str, Any]] = []
    try:
        vast_offers = fetch_vast_offers(now_iso)
        print(f"[OK] Vast.ai live_api: {len(vast_offers)} canonical GPUs fetched")
    except Exception as exc:
        print(f"[WARN] Vast.ai fetch failed ({exc})")

    runpod_offers: list[dict[str, Any]] = []
    try:
        runpod_offers = fetch_runpod_offers(now_iso)
        print(f"[OK] RunPod GraphQL live_api: {len(runpod_offers)} offers fetched")
    except Exception as exc:
        print(f"[WARN] RunPod GraphQL fetch failed ({exc})")

    vultr_offers = fetch_vultr_offers(now_iso)
    print(f"[OK] Vultr: {len(vultr_offers)} offers ({vultr_offers[0]['source_type'] if vultr_offers else 'none'})")

    do_offers = fetch_digitalocean_offers(now_iso)
    print(f"[OK] DigitalOcean: {len(do_offers)} offers ({do_offers[0]['source_type'] if do_offers else 'none'})")

    lambda_offers = fetch_lambda_offers(now_iso)
    print(f"[OK] Lambda: {len(lambda_offers)} offers ({lambda_offers[0]['source_type'] if lambda_offers else 'none'})")

    static_offers = build_static_catalog_offers(now_iso, usd_to_cny)
    print(f"[OK] Verified catalog (GCP / Colab / AutoDL CN): {len(static_offers)} offers")

    combined = vast_offers + runpod_offers + vultr_offers + do_offers + lambda_offers + static_offers
    previous_path = ROOT_DIR / "prices.json"
    if previous_path.exists():
        previous = json.loads(previous_path.read_text(encoding="utf-8"))
        old = {o["id"]: o for o in previous.get("offers", [])}
        fresh = {o["id"]: o for o in combined}
        for oid, offer in old.items():
            if oid not in fresh or fresh[oid].get("source_type") != "live_api":
                fresh[oid] = dict(offer, stale=True, fetch_attempted_at=now_iso)
        combined = list(fresh.values())
    combined.sort(key=lambda x: (float(x["usd_per_hr"]), -int(x["vram"]), x["id"]))

    validate_offers(combined)

    payload: dict[str, Any] = {
        "updated_at": now_iso,
        "usd_to_cny": usd_to_cny,
        "gpus_canonical": CANONICAL_GPUS,
        "offers": combined,
    }

    root_json = ROOT_DIR / "prices.json"
    data_dir = ROOT_DIR / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    data_json = data_dir / "prices.json"
    root_js = ROOT_DIR / "prices_data.js"

    serialized_json = json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    atomic_write(root_json, serialized_json)
    atomic_write(data_json, serialized_json)
    atomic_write(root_js,
        "window.GPU_RADAR_DATA = " + json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False) + ";\n",
    )

    print(f"[DONE] Wrote {len(combined)} offers to prices.json, data/prices.json, and prices_data.js ({now_iso})")

    # 自动归档当日历史快照并更新 data/history/index.json & data/history_data.js
    history = archive_snapshot(payload)
    print(
        f"[DONE] Archived daily snapshot -> data/history/{history['dates'][-1]}.json "
        f"(total_days={history['total_days']})"
    )


if __name__ == "__main__":
    main()
