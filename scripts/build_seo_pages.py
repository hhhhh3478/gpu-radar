#!/usr/bin/env python3
"""
GPU Radar v3.0 — 30 Models × 10 GPUs (300+ Pages) Programmatic SEO Builder (T2.1)
Reads:
  - data/models_db.json
  - data/benchmarks_tco.json
  - data/prices.json
  - data/templates_db.json
  - Exact calcExactVRAM / estimateThroughput / calcThreeWayTCO logic (verified 1:1 with JS)
Generates:
  - seo/<model_id>--<gpu_id>.html  (300 data-rich pages)
  - seo/index.html                 (searchable & categorized directory of all 300 pages)
  - sitemap.xml                    (302 canonical URLs)
  - robots.txt
"""

from __future__ import annotations

import html
import json
import math
import subprocess

def round(value, ndigits=0):
    scale = 10 ** ndigits
    return math.floor(value * scale + 0.5) / scale

import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
SEO_DIR = ROOT_DIR / "seo"
BASE_URL = "https://hhhhh3478.github.io/gpu-radar"

QUANT_BPP_MAP = {
    "fp16": 2.0,
    "bf16": 2.0,
    "fp8": 1.05,
    "q8": 1.05,
    "q8_0": 1.05,
    "int8": 1.05,
    "q6_k": 0.82,
    "q6": 0.82,
    "q4_k_m": 0.56,
    "q4": 0.56,
    "awq": 0.56,
    "gptq": 0.56,
    "int4": 0.56,
    "nf4": 0.56,
    "iq3_xs": 0.43,
    "q3_k_m": 0.46,
    "qlora": 0.56,
}

RECOMMENDED_VRAM_TIERS = [16, 24, 32, 48, 80, 96, 140, 160, 192, 256, 320, 384, 512, 640, 1120, 1400]
GIB = 1024 * 1024 * 1024


def normalize_quant_key(raw: str | None) -> str:
    k = str(raw or "q4_k_m").lower().strip()
    if k in ("bf16", "fp16"):
        return "fp16"
    if k in ("fp8", "q8_0", "q8", "int8"):
        return "fp8"
    if k in ("q6_k", "q6"):
        return "q6_k"
    if k in ("iq3_xs", "iq3", "q3"):
        return "iq3_xs"
    if k == "qlora":
        return "qlora"
    if k in ("awq", "gptq", "int4", "nf4", "q4", "q4_k_m"):
        return "q4_k_m"
    return k if k in QUANT_BPP_MAP else "q4_k_m"


def parse_resolution(res_str: str | None) -> tuple[int, int] | None:
    s = str(res_str or "").lower().strip()
    if s == "720p":
        return (1280, 720)
    if s == "480p":
        return (832, 480)
    if s == "1080p":
        return (1920, 1080)
    for sep in ("x", "*"):
        if sep in s:
            parts = s.split(sep)
            if len(parts) == 2 and parts[0].strip().isdigit() and parts[1].strip().isdigit():
                return (int(parts[0].strip()), int(parts[1].strip()))
    return None


def recommend_vram_tier(total_gb: float) -> int:
    for tier in RECOMMENDED_VRAM_TIERS:
        if total_gb <= tier * 0.96:
            return tier
    return int(math.ceil(total_gb / 80.0) * 80)


def calc_exact_vram(
    model: dict[str, Any],
    quant: str | None = None,
    context: int | None = None,
    batch_size: int = 1,
    kv_quant_bits: int = 16,
    gpu_count: int = 1,
) -> dict[str, Any]:
    quant_key = normalize_quant_key(quant or model.get("default_quant") or "q4_k_m")
    is_qlora = quant_key == "qlora"
    bpp = QUANT_BPP_MAP.get(quant_key, 0.56)
    for key, value in (("batch_size", batch_size), ("gpu_count", gpu_count), ("kv_quant_bits", kv_quant_bits)):
        if not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0 or int(value) != value:
            raise ValueError(f"Invalid {key}")
    if context is not None and (not math.isfinite(context) or context <= 0 or int(context) != context):
        raise ValueError("Invalid context")
    batch_size = max(1, int(batch_size))
    bytes_per_kv = kv_quant_bits / 8.0
    gpu_count = max(1, int(gpu_count))

    weights_gb = 0.0
    kv_cache_gb = 0.0
    activation_gb = 0.0
    cuda_context_gb = 0.8
    multi_gpu_overhead_gb = 0.0
    arch_type = model.get("arch_type", "gqa")
    formula_used = ""

    if arch_type == "flux_mmdit":
        dit_b = float(model.get("params_dit_b") or 11.9)
        enc_b = float(model.get("params_text_encoder_b") or 4.88)
        vae_gb = 0.42
        dit_bpp = 2.0 if quant_key == "fp16" else (1.0 if quant_key == "fp8" else (0.82 if quant_key == "q6_k" else bpp))
        enc_bpp = 1.0 if quant_key == "fp16" else (0.97 if quant_key == "fp8" else bpp)
        weights_gb = dit_b * dit_bpp + enc_b * enc_bpp + vae_gb
        if is_qlora:
            weights_gb += 3.2
        res = parse_resolution(model.get("default_resolution")) or (1024, 1024)
        latent_tokens = max(1024.0, (res[0] / 16.0) * (res[1] / 16.0))
        dim = float(model.get("hidden_size") or 3072)
        act_scale = 1.0 if quant_key == "fp16" else (0.78 if quant_key == "fp8" else 0.55)
        kv_cache_gb = ((latent_tokens * dim * 2) / GIB) * 43.0 * act_scale * batch_size * (2.6 if is_qlora else 1.0)
        formula_used = "diffusion_mmdit_components"
    elif arch_type == "wan_dit":
        dit_b = float(model.get("params_dit_b") or model.get("params_total_b") or 14.29)
        vae_gb = float(model.get("params_vae_b") or 0.51)
        weights_gb = dit_b * bpp + vae_gb
        if is_qlora:
            weights_gb += max(1.5, dit_b * 0.25)
        res = parse_resolution(model.get("default_resolution")) or (832, 480)
        frames = max(1, int(model.get("default_frames") or 81))
        latent_t = math.ceil(frames / 4.0)
        latent_h = math.ceil(res[1] / 16.0)
        latent_w = math.ceil(res[0] / 16.0)
        sp_tokens = latent_t * latent_h * latent_w
        dim = float(model.get("hidden_size") or 5120)
        act_scale = 1.0 if quant_key == "fp16" else (0.78 if quant_key == "fp8" else 0.55)
        kv_cache_gb = ((sp_tokens * dim * 2) / GIB) * 43.0 * act_scale * batch_size * (2.2 if is_qlora else 1.0)
        formula_used = "video_spatiotemporal_dit"
    else:
        params_b = float(model.get("params_total_b") or 7.0)
        weights_gb = params_b * bpp
        ctx = max(128, int(context or model.get("default_ctx") or 8192))
        layers = int(model.get("num_hidden_layers") or 32)
        hidden_size = int(model.get("hidden_size") or 4096)

        if arch_type == "mla":
            kv_lora_rank = int(model.get("kv_lora_rank") or 512)
            qk_rope_head_dim = int(model.get("qk_rope_head_dim") or 64)
            kv_cache_gb = (layers * (kv_lora_rank + qk_rope_head_dim) * bytes_per_kv * ctx * batch_size) / GIB
            formula_used = "deepseek_mla"
        else:
            kv_heads = int(model.get("num_key_value_heads") or model.get("num_attention_heads") or 8)
            head_dim = int(model.get("head_dim") or (hidden_size // int(model.get("num_attention_heads") or 32)) or 128)
            kv_cache_gb = (2 * layers * kv_heads * head_dim * bytes_per_kv * ctx * batch_size) / GIB
            formula_used = "gqa"

        raw_act_gb = ((hidden_size * ctx * batch_size * 2) / GIB) * 1.5
        activation_gb = min(2.4, raw_act_gb)
        if model.get("category") == "vlm":
            activation_gb += float(model.get("vision_overhead_gb") or 0.6)
        if is_qlora:
            qlora_extra = max(
                2.2,
                params_b * 0.14 + min(8.0, (hidden_size * min(ctx, 16384) * batch_size * 4) / GIB * 6.0),
            )
            activation_gb += qlora_extra
            formula_used += "+qlora"

    base_subtotal = weights_gb + kv_cache_gb + cuda_context_gb + activation_gb
    if gpu_count > 1:
        multi_gpu_overhead_gb = base_subtotal * 0.06 + (gpu_count - 1) * 0.4

    overhead_gb = cuda_context_gb + activation_gb + multi_gpu_overhead_gb
    total_gb = weights_gb + kv_cache_gb + overhead_gb
    per_gpu_gb = total_gb / gpu_count
    return {
        "quant_key": quant_key,
        "gpu_count": gpu_count,
        "formula": formula_used,
        "weights_gb": round(weights_gb, 2),
        "kv_cache_gb": round(kv_cache_gb, 2),
        "overhead_gb": round(overhead_gb, 2),
        "total_gb": round(total_gb, 2),
        "per_gpu_gb": round(per_gpu_gb, 2),
        "recommended_vram_gb": recommend_vram_tier(total_gb),
    }


def required_gpu_count_for_quant(model: dict[str, Any], gpu: dict[str, Any], quant: str) -> tuple[int, dict[str, Any]]:
    vram_per_gpu = float(gpu.get("vram_gb") or gpu.get("vram") or 24)
    # Try standard cluster sizes 1, 2, 4, 8, 16
    for count in (1, 2, 4, 8, 16):
        v = calc_exact_vram(model, quant=quant, gpu_count=count)
        if v["total_gb"] <= vram_per_gpu * count * 0.96:
            return count, v
    # Beyond 16 GPUs fallback
    v1 = calc_exact_vram(model, quant=quant, gpu_count=1)
    est = max(16, math.ceil(v1["total_gb"] / (vram_per_gpu * 0.90)))
    return est, calc_exact_vram(model, quant=quant, gpu_count=est)


def estimate_throughput(
    model: dict[str, Any],
    gpu: dict[str, Any],
    quant: str,
    gpu_count: int,
    tco_data: dict[str, Any],
) -> dict[str, Any]:
    quant_key = normalize_quant_key(quant)
    bpp = QUANT_BPP_MAP.get(quant_key, 0.56)
    gpu_count = max(1, int(gpu_count))
    v = calc_exact_vram(model, quant=quant_key, gpu_count=gpu_count)
    required_vram_gb = v["total_gb"]
    total_gpu_vram = float(gpu.get("vram_gb") or gpu.get("vram") or 24) * gpu_count
    fits_vram = required_vram_gb <= total_gpu_vram * 0.98

    benchmarks = tco_data.get("throughput_benchmarks", [])
    sources = {s["id"]: s for s in tco_data.get("benchmark_sources", [])}
    for b in benchmarks:
        if (
            b["model_id"] == model["id"]
            and b["gpu_id"] == gpu["id"]
            and int(b["gpu_count"]) == gpu_count
            and normalize_quant_key(b["quant"]) == quant_key
        ):
            src = sources.get(b.get("source_id", ""), {})
            return {
                "single_user_tps": float(b["single_user_tps"]),
                "batched_vllm_tps": float(b["batched_vllm_tps"]),
                "fits_vram": fits_vram,
                "required_vram_gb": required_vram_gb,
                "available_vram_gb": total_gpu_vram,
                "method": "measured_benchmark",
                "source_title": src.get("title", "Measured vLLM / llama.cpp Benchmark"),
                "source_url": src.get("url", ""),
                "note": b.get("note", ""),
            }

    category = model.get("category", "llm")
    if category in ("diffusion", "video"):
        bw = float(gpu.get("bandwidth_gbps") or 1008) * gpu_count
        tflops = (
            float(gpu["fp8_tflops"]) if quant_key == "fp8" and float(gpu.get("fp8_tflops", 0)) > 0 else float(gpu.get("fp16_tflops") or 165)
        ) * gpu_count
        compute_factor = math.sqrt((tflops / 165.2) * (bw / 1008.0))
        base_tps = 28.0 if category == "video" else 95.0
        est_tps = round(base_tps * compute_factor, 2)
        return {
            "single_user_tps": est_tps,
            "batched_vllm_tps": round(est_tps * 1.4, 2),
            "fits_vram": fits_vram,
            "required_vram_gb": required_vram_gb,
            "available_vram_gb": total_gpu_vram,
            "method": "compute_roofline",
            "source_title": "DiT Compute/Bandwidth Roofline Model",
            "source_url": "https://www.koyeb.com/docs/hardware/gpu-benchmarks",
            "note": "按 Tensor Core 算力与显存带宽 Roofline 估算等效采样/帧吞吐",
        }

    total_bw_gbps = float(gpu.get("bandwidth_gbps") or 1008) * gpu_count
    has_nvlink = bool(gpu.get("nvlink"))
    tp_eff = 1.0
    if gpu_count == 2:
        tp_eff = 0.93 if has_nvlink else 0.85
    elif gpu_count == 4:
        tp_eff = 0.88 if has_nvlink else 0.76
    elif gpu_count >= 8:
        tp_eff = 0.84 if has_nvlink else 0.68

    active_b = float(model.get("params_active_b") or model.get("params_total_b") or 8)
    moe_penalty = 0.78 if model.get("is_moe") else 1.0
    arch = gpu.get("arch", "")
    bw_util = 0.56 if arch == "Hopper" else (0.63 if arch == "Blackwell" else 0.68)
    active_bytes_gb = max(0.8, active_b * bpp)

    single_tps = (total_bw_gbps * bw_util * tp_eff * moe_penalty) / active_bytes_gb
    single_cap = 135.0 if gpu["id"] in ("t4-16g", "l4-24g") else 320.0
    single_tps = min(single_cap, max(1.5, single_tps))

    eff_tflops = (
        float(gpu["fp8_tflops"]) if quant_key == "fp8" and float(gpu.get("fp8_tflops", 0)) > 0 else float(gpu.get("fp16_tflops") or 165)
    ) * gpu_count * tp_eff
    kv_headroom_gb = max(1.5, total_gpu_vram * 0.92 - required_vram_gb)
    max_concurrent_seqs = max(2, min(96, int(math.floor(kv_headroom_gb / 0.45)) + 2))
    compute_util = 0.34 if quant_key in ("fp8", "q4_k_m") else 0.28
    compute_roof_tps = (eff_tflops * 1000.0 * compute_util) / max(2.0, 2.0 * active_b)
    batch_gain = min(max_concurrent_seqs * 0.68, 1.0 + math.sqrt(max_concurrent_seqs) * 4.2)
    batched_tps = max(single_tps * 1.5, min(compute_roof_tps, single_tps * batch_gain))

    if not fits_vram:
        single_tps *= 0.18
        batched_tps *= 0.15

    return {
        "single_user_tps": round(single_tps, 2),
        "batched_vllm_tps": round(batched_tps, 2),
        "fits_vram": fits_vram,
        "required_vram_gb": required_vram_gb,
        "available_vram_gb": total_gpu_vram,
        "method": "bandwidth_compute_roofline",
        "source_title": "Memory-Bandwidth & Compute Roofline (calibrated on Koyeb/vLLM/llama.cpp)",
        "source_url": "https://www.koyeb.com/docs/hardware/gpu-benchmarks",
        "note": "显存带宽 + Compute Roofline 物理学估算（已校准 Koyeb/vLLM 基准）",
    }


def pick_reference_api(model: dict[str, Any], apis: list[dict[str, Any]]) -> dict[str, Any]:
    by_id = {a["id"]: a for a in apis}
    mid = model["id"]
    fam = model.get("family", "")
    if "deepseek-r1" in mid:
        return by_id.get("deepseek-official-r1", apis[0])
    if "deepseek" in mid:
        return by_id.get("deepseek-official-flash", apis[0])
    if fam == "Qwen":
        if "235b" in mid or "72b" in mid:
            return by_id.get("aliyun-bailian-qwen-plus", apis[0])
        return by_id.get("siliconflow-qwen-32b", apis[0])
    if "70b" in mid or "405b" in mid or "scout" in mid:
        return by_id.get("openrouter-llama-3.3-70b", apis[0])
    return by_id.get("siliconflow-qwen-32b", apis[0])


def calc_three_way_tco(params):
    """Use the frontend engine directly; no independent Python TCO implementation."""
    code = "require('./data/models_db.js');require('./data/benchmarks_tco.js');let s='';process.stdin.on('data',c=>s+=c);process.stdin.on('end',()=>console.log(JSON.stringify(calcThreeWayTCO(JSON.parse(s)))));"
    result = subprocess.run(["node", "-e", code], input=json.dumps(params, allow_nan=False), cwd=ROOT_DIR, text=True, capture_output=True, check=True)
    return json.loads(result.stdout)


def calc_token_economics(
    tp: dict[str, Any],
    hourly_usd_per_gpu: float,
    gpu_count: int,
    api_prov: dict[str, Any],
    daily_active_hours: float = 8.0,
) -> dict[str, Any]:
    cloud_hourly = max(0.0, hourly_usd_per_gpu) * gpu_count
    eff_decode_tps = max(1.0, tp["batched_vllm_tps"] * 0.55)
    input_ratio = 0.70
    output_ratio = 0.30
    decode_sec_1m = (output_ratio * 1e6) / eff_decode_tps
    prefill_tps = max(eff_decode_tps * 6.0, 800.0)
    prefill_sec_1m = (input_ratio * 1e6) / prefill_tps
    blended_tps = 1e6 / (decode_sec_1m + prefill_sec_1m)
    floor_per_1m_usd = (cloud_hourly * 1e6) / max(1.0, blended_tps * 3600.0)

    api_blended_1m_usd = input_ratio * float(api_prov["input_usd_per_1m"]) + output_ratio * float(api_prov["output_usd_per_1m"])
    # Break-even daily tokens at `daily_active_hours` pod uptime
    daily_pod_cost = cloud_hourly * daily_active_hours
    break_even_daily_tokens = round((daily_pod_cost / api_blended_1m_usd) * 1e6) if api_blended_1m_usd > floor_per_1m_usd else float("inf")
    return {
        "cloud_hourly_usd": round(cloud_hourly, 2),
        "blended_tps": round(blended_tps, 1),
        "floor_per_1m_usd": round(floor_per_1m_usd, 3),
        "api_blended_1m_usd": round(api_blended_1m_usd, 3),
        "break_even_daily_tokens": break_even_daily_tokens,
    }


def esc(val: Any) -> str:
    return html.escape(str(val if val is not None else ""), quote=True)


def source_badge(source_type: str, region_type: str) -> str:
    if region_type == "cn_ref":
        return '<span class="badge badge-neutral">国内参考 (无返佣)</span>'
    if source_type == "live_api":
        return '<span class="badge badge-live">实时 API</span>'
    return '<span class="badge badge-catalog">官网核验目录</span>'


def tier_badge(tier: str) -> str:
    if tier == "free":
        return '<span class="badge badge-live">免费额度</span>'
    if tier == "spot":
        return '<span class="badge badge-warn">Spot / 社区底价</span>'
    return '<span class="badge badge-catalog">On-Demand 按需</span>'


def render_model_gpu_page(
    model: dict[str, Any],
    gpu: dict[str, Any],
    all_models: list[dict[str, Any]],
    all_gpus: list[dict[str, Any]],
    gpu_offers: list[dict[str, Any]],
    tco_data: dict[str, Any],
    templates_by_id: dict[str, dict[str, Any]],
    usd_to_cny: float,
    updated_at: str,
) -> str:
    default_quant = normalize_quant_key(model.get("default_quant") or "q4_k_m")
    gpu_vram = int(gpu.get("vram_gb") or 24)

    # Compute exact VRAM across 4 key modes
    quants_to_show = [
        ("fp16", "FP16 / BF16 全精度"),
        ("fp8", "FP8 / Q8_0 近无损"),
        ("q4_k_m", "Q4_K_M / AWQ 4-bit"),
        ("qlora", "QLoRA 微调训练"),
    ]
    vram_rows = []
    for qk, qlabel in quants_to_show:
        req_cnt, v_info = required_gpu_count_for_quant(model, gpu, qk)
        vram_rows.append((qk, qlabel, req_cnt, v_info))

    # Default / primary deployment scenario
    req_count_default, vram_default = required_gpu_count_for_quant(model, gpu, default_quant)
    tp = estimate_throughput(model, gpu, default_quant, req_count_default, tco_data)

    # Cheapest global cloud hourly rate for this GPU
    global_paid = [o for o in gpu_offers if o.get("region_type") != "cn_ref" and float(o.get("usd_per_hr", 0)) > 0]
    floor_unit_usd = min((float(o["usd_per_hr"]) for o in global_paid), default=float(gpu.get("ref_cloud_usd_hr") or 0.45))

    api_prov = pick_reference_api(model, tco_data.get("api_providers", []))
    econ = calc_token_economics(tp, floor_unit_usd, req_count_default, api_prov, daily_active_hours=8.0)

    tpl = templates_by_id.get(model.get("recommended_template_id", "ollama-webui")) or next(iter(templates_by_id.values()))
    slug = f"{model['id']}--{gpu['id']}.html"
    canonical = f"{BASE_URL}/seo/{slug}"

    # Fit verdict text
    is_single_fit = req_count_default == 1
    if is_single_fit:
        fit_badge_html = f'<span class="badge badge-live">单卡可运行 · 1× {esc(gpu["name"])}</span>'
        verdict_zh = (
            f"在默认推荐精度（<strong>{default_quant.upper()}</strong>）下，<strong>{esc(model['name'])}</strong> "
            f"总显存需求为 <strong>{vram_default['total_gb']} GB</strong>，单张 <strong>{esc(gpu['name'])} ({gpu_vram}GB)</strong> "
            f"即可直接装下（剩余约 {max(0.0, round(gpu_vram - vram_default['total_gb'], 1))} GB 冗余缓冲），"
            f"实测/估算单并发速度 <strong>{tp['single_user_tps']} tok/s</strong>，vLLM 高并发吞吐可达 <strong>{tp['batched_vllm_tps']} tok/s</strong>。"
        )
        verdict_en = (
            f"At {default_quant.upper()}, {model['name']} requires {vram_default['total_gb']} GB VRAM and fits on a single "
            f"1× {gpu['name']} ({gpu_vram} GB) at ~{tp['single_user_tps']} tok/s single-user ({tp['batched_vllm_tps']} tok/s batched)."
        )
    else:
        fit_badge_html = f'<span class="badge badge-warn">需 {req_count_default}× 多卡并联 ({req_count_default * gpu_vram}GB)</span>'
        verdict_zh = (
            f"在默认推荐精度（<strong>{default_quant.upper()}</strong>）下，<strong>{esc(model['name'])}</strong> "
            f"总显存需求为 <strong>{vram_default['total_gb']} GB</strong>（含多卡 NCCL 通信开销），单张 {gpu_vram}GB {esc(gpu['name'])} 无法直接装下，"
            f"需租用 <strong>{req_count_default}× {esc(gpu['name'])}</strong>（合计 {req_count_default * gpu_vram}GB 显存）做张量并行（TP={req_count_default}）。"
        )
        verdict_en = (
            f"At {default_quant.upper()}, {model['name']} needs {vram_default['total_gb']} GB VRAM, exceeding a single {gpu_vram} GB card. "
            f"Deploy on {req_count_default}× {gpu['name']} ({req_count_default * gpu_vram} GB total) via Tensor Parallelism."
        )

    title = f"在 {gpu['name']} 上运行 {model['name']}：显存占用、tokens/s 速度与最低云端租用价 | GPU Radar"
    desc = (
        f"实测与 config.json 精确计算：{model['name']} 在 {gpu['name']} ({gpu_vram}GB) 上 {default_quant.upper()} 需 {vram_default['total_gb']}GB 显存"
        f"（建议 {req_count_default}× 卡），单并发 {tp['single_user_tps']} tok/s，云端底价 ${econ['cloud_hourly_usd']:.2f}/h。"
    )

    # JSON-LD TechArticle + FAQPage
    json_ld = json.dumps(
        {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "TechArticle",
                    "headline": title,
                    "description": desc,
                    "dateModified": updated_at[:10],
                    "mainEntityOfPage": canonical,
                    "author": {"@type": "Organization", "name": "GPU Radar"},
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": f"一张 {gpu['name']} ({gpu_vram}GB) 能跑 {model['name']} 吗？",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": f"在 {default_quant.upper()} 精度下总显存需求为 {vram_default['total_gb']} GB，"
                                + (
                                    f"单张 {gpu['name']} 可直接运行。"
                                    if is_single_fit
                                    else f"需要 {req_count_default} 张 {gpu['name']} 并联运行（总显存 {req_count_default * gpu_vram} GB）。"
                                ),
                            },
                        },
                        {
                            "@type": "Question",
                            "name": f"在 {gpu['name']} 上跑 {model['name']} 速度和每小时价格是多少？",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": f"单并发生成速度约 {tp['single_user_tps']} tokens/s，vLLM 批处理约 {tp['batched_vllm_tps']} tokens/s；"
                                f"当前云端 {req_count_default}× {gpu['name']} 最低时薪约 ${econ['cloud_hourly_usd']:.2f}/h（约 ¥{econ['cloud_hourly_usd'] * usd_to_cny:.2f}/h）。",
                            },
                        },
                    ],
                },
            ],
        },
        ensure_ascii=False,
    ).replace("<", "\\u003c")

    # Section 1 table rows
    vram_table_html = []
    for qk, qlabel, cnt, vi in vram_rows:
        status = (
            f'<span class="badge badge-live">1× 单卡可跑</span>'
            if cnt == 1
            else f'<span class="badge badge-warn">需 {cnt}× {esc(gpu["name"])}</span>'
        )
        vram_table_html.append(
            f"""<tr>
              <td><strong>{esc(qlabel)}</strong>{' <span class="badge badge-catalog">推荐默认</span>' if qk == default_quant else ''}</td>
              <td class="mono">{vi['weights_gb']:.2f} GB</td>
              <td class="mono">{vi['kv_cache_gb']:.2f} GB</td>
              <td class="mono">{vi['overhead_gb']:.2f} GB</td>
              <td class="mono"><strong>{vi['total_gb']:.2f} GB</strong></td>
              <td>{status}</td>
            </tr>"""
        )

    # Section 3 cloud offers rows (scaled by req_count_default)
    sorted_offers = sorted(gpu_offers, key=lambda o: float(o.get("usd_per_hr", 0)))
    offers_rows_html = []
    for o in sorted_offers:
        unit_usd = float(o.get("usd_per_hr", 0))
        scaled_usd = unit_usd * req_count_default
        scaled_cny = scaled_usd * usd_to_cny
        pk = o.get("provider_key", "vast")
        is_ref = o.get("region_type") == "cn_ref"
        price_url = o.get("pricing_page_url") or o.get("source") or "#"
        if not str(price_url).startswith("https://"):
            price_url = "#"
        if unit_usd == 0:
            usd_str = "Free"
            cny_str = "免费"
        else:
            usd_str = f"${scaled_usd:.2f}/h"
            cny_str = f"¥{scaled_cny:.2f}/h"
        cfg_label = f"{req_count_default}× {gpu['name']}" if req_count_default > 1 else gpu["name"]
        pay_tags = "".join(f'<span class="badge badge-neutral">{esc(p)}</span>' for p in (o.get("payment_cn") or [])[:3])
        cta_cls = "btn-action btn-secondary btn-sm" if is_ref else "btn-action btn-primary btn-sm"
        cta_txt = "查看官网 (无返佣)" if is_ref else "直达租用 / 领赠金 →"
        offers_rows_html.append(
            f"""<tr class="{'row-ref-cn' if is_ref else ''}">
              <td>
                <div class="gpu-title">{esc(cfg_label)}</div>
                <div class="gpu-meta">{req_count_default * gpu_vram} GB 总显存 · {esc(o.get('verified_note_zh', ''))}</div>
              </td>
              <td>
                <div><strong>{esc(o.get('provider_zh', pk))}</strong></div>
                <div class="gpu-meta" data-aff-bonus="{esc(pk)}"></div>
              </td>
              <td>{tier_badge(o.get('tier', 'ondemand'))} {source_badge(o.get('source_type', 'verified_catalog'), o.get('region_type', 'global'))}</td>
              <td><div class="payment-tags">{pay_tags}</div></td>
              <td class="mono"><span class="price-primary">{usd_str}</span><span class="price-sub">{cny_str}</span></td>
              <td class="mono" style="font-size:11.5px;">{esc((o.get('checked_at') or updated_at)[:10])}</td>
              <td><a class="{cta_cls} aff-link" data-provider="{esc(pk)}" data-ctx="seo_table" data-target="{esc(model['id'] + '--' + gpu['id'])}" data-base-url="{esc(price_url)}" href="{esc(price_url)}" target="_blank" rel="noopener sponsored">{cta_txt}</a></td>
            </tr>"""
        )

    # Related GPUs for same model
    related_gpus_links = "".join(
        f'<a class="seo-link-item" href="{esc(model["id"])}--{esc(g["id"])}.html">'
        f'<strong>{esc(g["name"])} ({g["vram_gb"]}GB)</strong>'
        f'<span>跑 {esc(model["name"])} · {g["bandwidth_gbps"]} GB/s</span></a>'
        for g in all_gpus
        if g["id"] != gpu["id"]
    )

    # Related Models for same GPU (top 8 from same/popular families)
    same_cat = [m for m in all_models if m["id"] != model["id"]]
    # Prefer same family/category first
    same_cat.sort(key=lambda m: (0 if m["family"] == model["family"] else 1, 0 if m["category"] == model["category"] else 1))
    related_models_links = "".join(
        f'<a class="seo-link-item" href="{esc(m["id"])}--{esc(gpu["id"])}.html">'
        f'<strong>{esc(m["name"])}</strong>'
        f'<span>{m["params_total_b"]}B · 在 {esc(gpu["name"])} 上跑</span></a>'
        for m in same_cat[:9]
    )

    arch_line = (
        f"MLA: kv_lora_rank={model.get('kv_lora_rank', 512)}, qk_rope_head_dim={model.get('qk_rope_head_dim', 64)}"
        if model.get("arch_type") == "mla"
        else f"GQA/DiT: layers={model.get('num_hidden_layers')}, kv_heads={model.get('num_key_value_heads')}, head_dim={model.get('head_dim')}"
    )

    pitfalls_li = "".join(f"<li>{esc(p)}</li>" for p in tpl.get("pitfalls_zh", []))
    steps_li = "".join(f"<li>{esc(s)}</li>" for s in tpl.get("steps_zh", [])[:4])
    ports_str = " / ".join(f"{p['port']} ({p['service']})" for p in tpl.get("ports", []))

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}" />
  <link rel="canonical" href="{esc(canonical)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">{json_ld}</script>
</head>
<body>
  <header class="site-header">
    <div class="container header-top">
      <a href="../index.html" class="brand">
        <span class="brand-mark" aria-hidden="true">GR</span>
        <div>
          <span class="brand-name">GPU Radar <span class="badge badge-neutral">v3.0</span></span>
          <span class="brand-tagline">← 返回主交互计算器与实时比价面板</span>
        </div>
      </a>
      <div class="header-actions">
        <a href="./index.html" class="btn-action btn-secondary btn-sm">300+ 选卡目录</a>
        <a href="../index.html#vram" class="btn-action btn-secondary btn-sm">显存计算器</a>
        <a href="../index.html#tco" class="btn-action btn-primary btn-sm">三方算账器 →</a>
      </div>
    </div>
  </header>

  <main class="container" style="padding-top:18px; padding-bottom:36px;">
    <nav class="section-sub" style="margin-bottom:10px;">
      <a href="../index.html" style="color:var(--steel-blue);text-decoration:none;">首页</a> /
      <a href="./index.html" style="color:var(--steel-blue);text-decoration:none;">模型×显卡专题库</a> /
      <span>{esc(model['name'])} × {esc(gpu['name'])}</span>
    </nav>

    <section class="surface-box">
      <div class="section-header" style="margin-bottom:8px;">
        <div>
          <h1 style="font-size:clamp(20px,2.4vw,26px);line-height:1.3;margin-bottom:6px;">
            在 {esc(gpu['name'])} ({gpu_vram}GB) 上运行 {esc(model['name'])}：显存、速度与租用底价
          </h1>
          <p class="section-sub">
            Run {esc(model['name'])} on {esc(gpu['name'])} · HF 仓库：<a href="https://huggingface.co/{esc(model['hf_repo'])}" target="_blank" rel="noopener" style="color:var(--steel-blue);">{esc(model['hf_repo'])}</a> · 快照更新：<span class="mono">{esc(updated_at[:10])}</span>
          </p>
        </div>
        {fit_badge_html}
      </div>

      <div class="verdict-banner" style="margin-top:12px;">
        <div>{verdict_zh}</div>
        <div class="section-sub" style="margin-top:4px;">{esc(verdict_en)}</div>
      </div>

      <div class="tco-kpi-strip" style="margin-top:14px;">
        <div class="stat-tile">
          <span class="stat-tile-label">推荐配置最低总显存 ({default_quant.upper()})</span>
          <span class="stat-tile-val">{vram_default['total_gb']} GB</span>
          <span class="stat-tile-sub">{req_count_default}× {esc(gpu['name'])} 共 {req_count_default * gpu_vram} GB</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">单并发生成速度 (Decode)</span>
          <span class="stat-tile-val">{tp['single_user_tps']} tok/s</span>
          <span class="stat-tile-sub">vLLM 高并发吞吐：{tp['batched_vllm_tps']} tok/s</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">海外云底价 ({req_count_default}× 卡合计)</span>
          <span class="stat-tile-val">${econ['cloud_hourly_usd']:.2f} /h</span>
          <span class="stat-tile-sub">约 ¥{econ['cloud_hourly_usd'] * usd_to_cny:.2f}/h · 显存带宽 {gpu['bandwidth_gbps']} GB/s</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">满载每百万 Token 成本</span>
          <span class="stat-tile-val">${econ['floor_per_1m_usd']:.3f}</span>
          <span class="stat-tile-sub">对照 API ({esc(api_prov['provider_zh'])})：${econ['api_blended_1m_usd']:.3f}/1M</span>
        </div>
      </div>
    </section>

    <!-- Section 1: Exact VRAM Breakdown -->
    <section class="surface-box">
      <div class="section-header">
        <div>
          <h2>1. 兼容性与精确显存拆解（基于真实 config.json）</h2>
          <p class="section-sub">模型架构参数：<span class="mono">{esc(arch_line)}</span> · 默认上下文 <span class="mono">{model.get('default_ctx', 8192)}</span> tokens · Batch=1</p>
        </div>
        <a href="../index.html#vram" class="btn-action btn-secondary btn-sm">自定义上下文 / Batch 测算 →</a>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>精度 / 任务模式</th>
              <th>模型权重显存</th>
              <th>KV Cache / 激活</th>
              <th>CUDA &amp; 通信开销</th>
              <th>合计所需显存</th>
              <th>{esc(gpu['name'])} ({gpu_vram}GB) 适配结论</th>
            </tr>
          </thead>
          <tbody>
            {''.join(vram_table_html)}
          </tbody>
        </table>
      </div>
      <p class="section-sub" style="margin-top:10px;">
        实测校验说明：{esc(model.get('notes_zh', ''))}
        {f"（社区基准参考：{esc(model.get('community_ref_vram_gb', {}).get('ref_source', ''))}）" if model.get('community_ref_vram_gb', {}).get('ref_source') else ""}
      </p>
    </section>

    <!-- Section 2: Throughput & Token Economics -->
    <section class="surface-box">
      <div class="section-header">
        <div>
          <h2>2. 推理速度与每百万 Token 成本估算</h2>
          <p class="section-sub">测算基准：{esc(tp['source_title'])}（按 70% 输入 + 30% 输出、8h/天运行折算）</p>
        </div>
        <a href="../index.html#tco" class="btn-action btn-secondary btn-sm">打开租卡 vs API vs 买卡完整对比 →</a>
      </div>
      <div class="tco-cards" style="margin:0;">
        <div class="tco-card">
          <h3><span>单并发 vs vLLM 批处理</span><span class="badge badge-catalog">{esc(tp['method'])}</span></h3>
          <div class="tco-metric-big">{tp['single_user_tps']} / {tp['batched_vllm_tps']} tok/s</div>
          <div class="tco-sub-rows">
            <div>硬件规格：{esc(gpu['name'])} · {esc(gpu.get('arch', ''))} · {esc(gpu.get('memory_type', ''))}</div>
            <div>单卡显存带宽：<span class="mono">{gpu['bandwidth_gbps']} GB/s</span> · FP16 <span class="mono">{gpu['fp16_tflops']} TFLOPS</span></div>
            <div>估算备注：{esc(tp['note'])}</div>
          </div>
        </div>
        <div class="tco-card winner">
          <h3><span>租卡自建满载 Token 底价</span><span class="badge badge-live">私有部署</span></h3>
          <div class="tco-metric-big">${econ['floor_per_1m_usd']:.3f} / 1M Tokens</div>
          <div class="tco-sub-rows">
            <div>折合人民币：<span class="mono">¥{econ['floor_per_1m_usd'] * usd_to_cny:.2f}</span> / 百万 Token</div>
            <div>混合有效吞吐：<span class="mono">{econ['blended_tps']} tok/s</span> (含 Prefill)</div>
            <div>{req_count_default}× 卡日均 8 小时电/租成本：<span class="mono">${econ['cloud_hourly_usd'] * 8:.2f}/天</span></div>
          </div>
        </div>
        <div class="tco-card">
          <h3><span>盈亏平衡点 vs 官方 API</span><span class="badge badge-neutral">决策临界线</span></h3>
          <div class="tco-metric-big">{econ['break_even_daily_tokens'] / 1e4:,.0f} 万 / 天</div>
          <div class="tco-sub-rows">
            <div>对照 API：{esc(api_prov['provider_zh'])}</div>
            <div>API 加权均价：<span class="mono">${econ['api_blended_1m_usd']:.3f}</span> / 1M Tokens</div>
            <div>结论：日均低于 {(econ['break_even_daily_tokens'] / 1e4):,.0f} 万 Token 且无隐私要求时，直接调 API 更省钱；仅当 API 单价高于租卡满载底价且产能足够时，超过临界点才可能节省成本；inf 表示不存在有限盈亏平衡点。</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 3: Live Cloud GPU Pricing Table -->
    <section class="surface-box">
      <div class="section-header">
        <div>
          <h2>3. {esc(gpu['name'])} 实时云平台比价表（按需 / Spot / 国内对照）</h2>
          <p class="section-sub">已按运行该模型所需的 <strong>{req_count_default}× {esc(gpu['name'])}</strong> 自动折算合计每小时费用（1 USD = {usd_to_cny:.3f} CNY）。</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>显卡配置</th>
              <th>云平台与福利</th>
              <th>计费模式 &amp; 核验来源</th>
              <th>国内可用支付方式</th>
              <th>{req_count_default}× 卡合计每小时</th>
              <th>核验日期</th>
              <th>直达租用</th>
            </tr>
          </thead>
          <tbody>
            {''.join(offers_rows_html)}
          </tbody>
        </table>
      </div>
    </section>

    <!-- Section 4: Recommended 1-Click Deployment Template -->
    <section class="surface-box">
      <div class="section-header">
        <div>
          <h2>4. 推荐部署模板（待核验）：{esc(tpl['title_zh'])}</h2>
          <p class="section-sub">推荐镜像：<span class="mono">{esc(tpl['docker_image'])}</span> · 开放端口：<span class="mono">{esc(ports_str)}</span> · 最低磁盘 <span class="mono">{tpl['disk_gb']} GB</span></p>
        </div>
      </div>
      <div class="template-cta-row" style="margin-bottom:12px;">
        <a class="btn-action btn-primary aff-link" data-provider="vast" data-ctx="seo_tpl" data-target="{esc(tpl['id'])}" data-base-url="{esc(tpl['vast_launch_url'])}" href="{esc(tpl['vast_launch_url'])}" target="_blank" rel="noopener sponsored">🚀 在 Vast.ai 打开模板（待核验） →</a>
        <a class="btn-action btn-steel aff-link" data-provider="runpod" data-ctx="seo_tpl" data-target="{esc(tpl['id'])}" data-base-url="{esc(tpl['runpod_launch_url'])}" href="{esc(tpl['runpod_launch_url'])}" target="_blank" rel="noopener sponsored">⚡ 在 RunPod 打开模板（待核验） →</a>
        <a class="btn-action btn-secondary" href="../index.html#templates">查看全部 5 大部署模板</a>
      </div>
      <pre class="code-snippet">{esc(tpl['quick_cmd'])}</pre>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:12px;">
        <div class="tip-card">
          <h3>快速启动步骤</h3>
          <ol class="steps-list" style="margin-top:0;">{steps_li}</ol>
        </div>
        <div class="pitfall-box">
          <strong>出海部署避坑提醒（磁盘 &amp; 计费）：</strong>
          <ul>{pitfalls_li}</ul>
        </div>
      </div>
    </section>

    <!-- Internal Linking Matrix -->
    <section class="surface-box">
      <div class="section-header">
        <div>
          <h2>5. 同模型其他显卡对比 &amp; 同显卡可跑其他模型</h2>
          <p class="section-sub">继续横向比较不同显存档位或换用更轻量模型，所有计算基于同一套 config.json 引擎。</p>
        </div>
      </div>
      <h3 style="font-size:14px;margin-bottom:8px;">用其他显卡跑 {esc(model['name'])}：</h3>
      <div class="seo-matrix-grid" style="margin-bottom:16px;">{related_gpus_links}</div>
      <h3 style="font-size:14px;margin-bottom:8px;">在 {esc(gpu['name'])} ({gpu_vram}GB) 上运行其他热门模型：</h3>
      <div class="seo-matrix-grid">{related_models_links}</div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div style="max-width:740px;">
        透明声明：本页对 Vast.ai、RunPod、DigitalOcean、Vultr 的部分直达链接包含合作伙伴推荐参数，不会增加你的租用价格，部分平台还可解锁 $5–$200 新人体验额度；AutoDL 与 Colab 无返佣，仅作诚实参考基准。
      </div>
      <div class="mono" style="display:flex;gap:14px;">
        <a href="../index.html" style="color:var(--steel-blue);text-decoration:none;">主工作台</a>
        <a href="./index.html" style="color:var(--steel-blue);text-decoration:none;">300+ 选卡目录</a>
      </div>
    </div>
  </footer>

  <script src="../affiliate_config.js"></script>
  <script>
    (function () {{
      var affs = window.GPU_RADAR_AFFILIATES || {{}};
      document.querySelectorAll("[data-aff-bonus]").forEach(function (el) {{
        var pk = el.getAttribute("data-aff-bonus");
        if (affs[pk] && affs[pk].bonus_zh) {{
          el.textContent = affs[pk].bonus_zh;
        }}
      }});
      document.querySelectorAll(".aff-link").forEach(function (a) {{
        var pk = a.getAttribute("data-provider");
        var baseUrl = a.getAttribute("data-base-url") || a.getAttribute("href");
        if (typeof window.buildAffiliateUrl === "function") {{
          a.href = window.buildAffiliateUrl(pk, baseUrl);
        }}
        a.addEventListener("click", function () {{
          if (typeof window.trackOutboundClick === "function") {{
            window.trackOutboundClick(
              pk,
              a.getAttribute("data-ctx") || "seo",
              a.getAttribute("data-target") || ""
            );
          }}
        }});
      }});
    }})();
  </script>
</body>
</html>
"""


def render_seo_index(
    models: list[dict[str, Any]],
    gpus: list[dict[str, Any]],
    tco_data: dict[str, Any],
    updated_at: str,
) -> str:
    family_order = ["DeepSeek", "Qwen", "Llama", "Gemma", "Mistral", "Microsoft", "GLM", "Yi", "Black Forest Labs", "Wan-AI"]
    family_labels = {
        "DeepSeek": "DeepSeek 系列 (671B MLA / R1 蒸馏)",
        "Qwen": "Qwen3 & Qwen2.5 系列",
        "Llama": "Meta Llama 3 & Llama 4 系列",
        "Gemma": "Google Gemma 3 系列",
        "Mistral": "Mistral & Mixtral 系列",
        "Microsoft": "Microsoft Phi-4",
        "GLM": "智谱 GLM-4",
        "Yi": "零一万物 Yi-1.5",
        "Black Forest Labs": "FLUX.1 图像生成",
        "Wan-AI": "Wan 2.1 视频生成",
    }

    sections_html = []
    for fam in family_order:
        fam_models = [m for m in models if m.get("family") == fam]
        if not fam_models:
            continue
        cards = []
        for m in fam_models:
            dq = normalize_quant_key(m.get("default_quant") or "q4_k_m")
            v1 = calc_exact_vram(m, quant=dq)
            gpu_links = []
            for g in gpus:
                cnt, _ = required_gpu_count_for_quant(m, g, dq)
                tag = "1×" if cnt == 1 else f"{cnt}×"
                cls = "badge badge-live" if cnt == 1 else "badge badge-neutral"
                gpu_links.append(
                    f'<a class="{cls}" style="text-decoration:none;padding:4px 8px;" '
                    f'data-search="{esc((m["name"] + " " + m["id"] + " " + g["name"] + " " + g["id"] + " " + fam).lower())}" '
                    f'href="{esc(m["id"])}--{esc(g["id"])}.html">{esc(g["name"].replace("NVIDIA ", ""))} ({tag})</a>'
                )
            cards.append(
                f"""<div class="surface-box seo-model-block" data-model-search="{esc((m['name'] + ' ' + m['id'] + ' ' + fam).lower())}" style="padding:16px;margin-bottom:12px;">
                  <div class="section-header" style="margin-bottom:10px;">
                    <div>
                      <h3 style="font-size:15.5px;">{esc(m['name'])} <span class="badge badge-catalog">{m['params_total_b']}B</span></h3>
                      <p class="section-sub">{dq.upper()} 需 <span class="mono">{v1['total_gb']} GB</span> 显存 · {esc(m.get('notes_zh', ''))}</p>
                    </div>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:7px;">{''.join(gpu_links)}</div>
                </div>"""
            )
        sections_html.append(
            f"""<section class="seo-family-section" style="margin-bottom:20px;">
              <h2 style="font-size:18px;margin-bottom:10px;">{esc(family_labels.get(fam, fam))}</h2>
              {''.join(cards)}
            </section>"""
        )

    gpu_tier_pills = " ".join(
        f'<span class="badge badge-neutral">{esc(g["name"])} · {g["vram_gb"]}GB</span>'
        for g in gpus
    )

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GPU Radar 300+ 模型×显卡专题选卡目录 — 显存测算与云端租卡导航</title>
  <meta name="description" content="覆盖 DeepSeek-R1/V3、Qwen3、Llama-3.3/4、FLUX.1、Wan 2.1 等 30 款开源模型与 T4/L4/3090/4090/5090/A6000/L40S/A100/H100/H200 全部 300 个组合的精确显存与实时比价专题页。" />
  <link rel="canonical" href="{BASE_URL}/seo/index.html" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+SC:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-top">
      <a href="../index.html" class="brand">
        <span class="brand-mark" aria-hidden="true">GR</span>
        <div>
          <span class="brand-name">GPU Radar <span class="badge badge-neutral">v3.0</span></span>
          <span class="brand-tagline">← 返回主交互计算器与实时比价面板</span>
        </div>
      </a>
      <div class="header-actions">
        <a href="../index.html#prices" class="btn-action btn-secondary btn-sm">实时比价表</a>
        <a href="../index.html#vram" class="btn-action btn-secondary btn-sm">显存计算器</a>
        <a href="../index.html#tco" class="btn-action btn-primary btn-sm">三方算账器 →</a>
      </div>
    </div>
  </header>

  <main class="container" style="padding-top:20px;padding-bottom:36px;">
    <section class="surface-box">
      <h1 style="font-size:clamp(20px,2.5vw,26px);margin-bottom:6px;">
        30 款热门开源模型 × 10 款主力云显卡（300 页精确选卡专题库）
      </h1>
      <p class="section-sub" style="margin-bottom:12px;">
        基于 HuggingFace 真实 config.json 显存计算、实测/Roofline tokens/s 与每日自动抓取的 Vast.ai / RunPod / AutoDL 报价快照（更新于 {esc(updated_at[:10])}）。绿色徽章代表单卡（1×）即可装下默认推荐量化版本。
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">{gpu_tier_pills}</div>
      <div class="controls-grid" style="grid-template-columns:minmax(220px,420px);margin-bottom:0;">
        <div class="field">
          <label for="dir-search">按模型名称或系列实时过滤（如 DeepSeek、Qwen3、Wan2.1、Llama-4）</label>
          <input id="dir-search" type="search" placeholder="输入关键词快速定位..." />
        </div>
      </div>
    </section>

    <div id="seo-dir-root">
      {''.join(sections_html)}
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>GPU Radar v3.0 · 300 Model × GPU Programmatic Directory</div>
      <div class="mono"><a href="../index.html" style="color:var(--steel-blue);text-decoration:none;">返回首页</a></div>
    </div>
  </footer>

  <script src="../affiliate_config.js"></script>
  <script>
    (function () {{
      var input = document.getElementById("dir-search");
      if (!input) return;
      input.addEventListener("input", function () {{
        var q = input.value.trim().toLowerCase();
        document.querySelectorAll(".seo-model-block").forEach(function (blk) {{
          var txt = blk.getAttribute("data-model-search") || "";
          blk.style.display = (!q || txt.indexOf(q) !== -1) ? "" : "none";
        }});
        document.querySelectorAll(".seo-family-section").forEach(function (sec) {{
          var visible = Array.from(sec.querySelectorAll(".seo-model-block")).some(function (b) {{
            return b.style.display !== "none";
          }});
          sec.style.display = visible ? "" : "none";
        }});
      }});
    }})();
  </script>
</body>
</html>
"""


def main() -> None:
    t0 = time.perf_counter()
    models_data = json.loads((DATA_DIR / "models_db.json").read_text(encoding="utf-8"))
    tco_data = json.loads((DATA_DIR / "benchmarks_tco.json").read_text(encoding="utf-8"))
    prices_data = json.loads((DATA_DIR / "prices.json").read_text(encoding="utf-8"))
    templates_data = json.loads((DATA_DIR / "templates_db.json").read_text(encoding="utf-8"))

    models: list[dict[str, Any]] = models_data.get("models", [])
    gpus: list[dict[str, Any]] = tco_data.get("gpus", [])
    offers: list[dict[str, Any]] = prices_data.get("offers", [])
    templates_by_id = {t["id"]: t for t in templates_data.get("templates", [])}
    usd_to_cny = float(prices_data.get("usd_to_cny") or tco_data.get("usd_to_cny") or 7.24)
    updated_at = str(prices_data.get("updated_at") or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    lastmod = updated_at[:10] if len(updated_at) >= 10 else datetime.now(timezone.utc).strftime("%Y-%m-%d")

    offers_by_gpu: dict[str, list[dict[str, Any]]] = {}
    for o in offers:
        gid = o.get("gpu_id")
        if gid:
            offers_by_gpu.setdefault(gid, []).append(o)

    SEO_DIR.mkdir(parents=True, exist_ok=True)
    # Remove legacy placeholder files that do not match `<model_id>--<gpu_id>.html` or `index.html`
    expected_names = {"index.html"} | {f"{m['id']}--{g['id']}.html" for m in models for g in gpus}
    for old_file in SEO_DIR.glob("*.html"):
        if old_file.name not in expected_names:
            old_file.unlink()

    sitemap_urls: list[tuple[str, str]] = [
        (f"{BASE_URL}/index.html", "1.0"),
        (f"{BASE_URL}/seo/index.html", "0.9"),
    ]

    built_count = 0
    for m in models:
        for g in gpus:
            slug = f"{m['id']}--{g['id']}.html"
            page_html = render_model_gpu_page(
                model=m,
                gpu=g,
                all_models=models,
                all_gpus=gpus,
                gpu_offers=offers_by_gpu.get(g["id"], []),
                tco_data=tco_data,
                templates_by_id=templates_by_id,
                usd_to_cny=usd_to_cny,
                updated_at=updated_at,
            )
            if m.get("category") in ("diffusion", "video"):
                import re
                page_html = re.sub(r'<!-- Section 2:.*?<!-- Section 3:', '<section class="surface-box"><h2>图像 / 视频成本</h2><p>不适用文本 Token 计费；需按图片、视频时长与实际工作流单独测量。</p></section><!-- Section 3:', page_html, flags=re.S)
            page_html = page_html.replace("inf 万", "无有限交点（不适用）")
            (SEO_DIR / slug).write_text(page_html, encoding="utf-8")
            sitemap_urls.append((f"{BASE_URL}/seo/{slug}", "0.8"))
            built_count += 1

    (SEO_DIR / "index.html").write_text(
        render_seo_index(models=models, gpus=gpus, tco_data=tco_data, updated_at=updated_at),
        encoding="utf-8",
    )

    sitemap_items = "\n".join(
        f"  <url><loc>{esc(url)}</loc><lastmod>{lastmod}</lastmod><priority>{prio}</priority></url>"
        for url, prio in sitemap_urls
    )
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{sitemap_items}\n"
        "</urlset>\n"
    )
    (ROOT_DIR / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")
    (ROOT_DIR / "robots.txt").write_text(
        f"User-agent: *\nAllow: /\nSitemap: {BASE_URL}/sitemap.xml\n",
        encoding="utf-8",
    )

    elapsed = time.perf_counter() - t0
    print(f"[DONE] Built {built_count} modelxGPU SEO pages + seo/index.html ({len(sitemap_urls)} URLs in sitemap.xml) in {elapsed:.2f}s")


if __name__ == "__main__":
    main()
