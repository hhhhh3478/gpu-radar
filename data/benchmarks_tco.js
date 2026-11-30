/* Throughput Benchmarks & 3-Way Token TCO Engine (T1.3) */
(function (root) {
  "use strict";

  const GPU_RADAR_TCO = {
  "schema_version": "3.0",
  "updated_at": "2026-11-29T16:30:00Z",
  "usd_to_cny": 7.24,
  "default_electricity_usd_kwh": 0.09,
  "default_electricity_cny_kwh": 0.65,
  "default_residual_ratio_24m": 0.55,
  "gpus": [
    {
      "id": "t4-16g",
      "name": "NVIDIA T4",
      "vram_gb": 16,
      "memory_type": "GDDR6 ECC",
      "bandwidth_gbps": 320,
      "fp16_tflops": 65.0,
      "fp8_tflops": 0.0,
      "int8_tops": 130.0,
      "tdp_watts": 70,
      "arch": "Turing",
      "nvlink": false,
      "ref_cloud_usd_hr": 0.19,
      "ref_cloud_source": "Google Cloud Spot T4 ($0.19/h) / On-Demand ($0.54/h)"
    },
    {
      "id": "l4-24g",
      "name": "NVIDIA L4",
      "vram_gb": 24,
      "memory_type": "GDDR6 ECC",
      "bandwidth_gbps": 300,
      "fp16_tflops": 121.0,
      "fp8_tflops": 242.0,
      "int8_tops": 242.0,
      "tdp_watts": 72,
      "arch": "Ada Lovelace",
      "nvlink": false,
      "ref_cloud_usd_hr": 0.42,
      "ref_cloud_source": "Google Cloud g2-standard-4 Spot ($0.42/h)"
    },
    {
      "id": "rtx-3090",
      "name": "NVIDIA RTX 3090",
      "vram_gb": 24,
      "memory_type": "GDDR6X",
      "bandwidth_gbps": 936,
      "fp16_tflops": 71.2,
      "fp8_tflops": 0.0,
      "int8_tops": 142.0,
      "tdp_watts": 350,
      "arch": "Ampere",
      "nvlink": true,
      "ref_cloud_usd_hr": 0.16,
      "ref_cloud_source": "Vast.ai Verified Floor ($0.16/h)"
    },
    {
      "id": "rtx-4090",
      "name": "NVIDIA RTX 4090",
      "vram_gb": 24,
      "memory_type": "GDDR6X",
      "bandwidth_gbps": 1008,
      "fp16_tflops": 165.2,
      "fp8_tflops": 330.3,
      "int8_tops": 330.3,
      "tdp_watts": 450,
      "arch": "Ada Lovelace",
      "nvlink": false,
      "ref_cloud_usd_hr": 0.34,
      "ref_cloud_source": "RunPod Community ($0.34/h) / Vast.ai ($0.38-$0.46/h)"
    },
    {
      "id": "rtx-5090",
      "name": "NVIDIA RTX 5090",
      "vram_gb": 32,
      "memory_type": "GDDR7",
      "bandwidth_gbps": 1792,
      "fp16_tflops": 209.5,
      "fp8_tflops": 419.0,
      "int8_tops": 838.0,
      "tdp_watts": 575,
      "arch": "Blackwell",
      "nvlink": false,
      "ref_cloud_usd_hr": 1.15,
      "ref_cloud_source": "Vast.ai Live Floor ($1.15/h)"
    },
    {
      "id": "a6000-48g",
      "name": "NVIDIA RTX A6000",
      "vram_gb": 48,
      "memory_type": "GDDR6 ECC",
      "bandwidth_gbps": 768,
      "fp16_tflops": 154.8,
      "fp8_tflops": 0.0,
      "int8_tops": 309.7,
      "tdp_watts": 300,
      "arch": "Ampere",
      "nvlink": true,
      "ref_cloud_usd_hr": 0.49,
      "ref_cloud_source": "RunPod Community ($0.49/h) / Vast.ai A40 ($0.47/h)"
    },
    {
      "id": "l40s-48g",
      "name": "NVIDIA L40S",
      "vram_gb": 48,
      "memory_type": "GDDR6 ECC",
      "bandwidth_gbps": 864,
      "fp16_tflops": 362.0,
      "fp8_tflops": 733.0,
      "int8_tops": 733.0,
      "tdp_watts": 350,
      "arch": "Ada Lovelace",
      "nvlink": false,
      "ref_cloud_usd_hr": 0.43,
      "ref_cloud_source": "Vast.ai Floor ($0.43/h) / Vultr ($1.25/h)"
    },
    {
      "id": "a100-80g",
      "name": "NVIDIA A100 80GB",
      "vram_gb": 80,
      "memory_type": "HBM2e ECC",
      "bandwidth_gbps": 2039,
      "fp16_tflops": 312.0,
      "fp8_tflops": 0.0,
      "int8_tops": 624.0,
      "tdp_watts": 400,
      "arch": "Ampere",
      "nvlink": true,
      "ref_cloud_usd_hr": 0.87,
      "ref_cloud_source": "Vast.ai PCIe/SXM ($0.87-$1.08/h) / RunPod ($1.69/h)"
    },
    {
      "id": "h100-80g",
      "name": "NVIDIA H100 80GB",
      "vram_gb": 80,
      "memory_type": "HBM3 ECC",
      "bandwidth_gbps": 3350,
      "fp16_tflops": 989.0,
      "fp8_tflops": 1979.0,
      "int8_tops": 1979.0,
      "tdp_watts": 700,
      "arch": "Hopper",
      "nvlink": true,
      "ref_cloud_usd_hr": 2.69,
      "ref_cloud_source": "RunPod Secure ($2.69/h) / DigitalOcean ($2.99/h)"
    },
    {
      "id": "h200-140g",
      "name": "NVIDIA H200 140GB",
      "vram_gb": 140,
      "memory_type": "HBM3e ECC",
      "bandwidth_gbps": 4800,
      "fp16_tflops": 989.0,
      "fp8_tflops": 1979.0,
      "int8_tops": 1979.0,
      "tdp_watts": 700,
      "arch": "Hopper",
      "nvlink": true,
      "ref_cloud_usd_hr": 3.61,
      "ref_cloud_source": "Vast.ai Live Floor ($3.61/h)"
    }
  ],
  "benchmark_sources": [
    {
      "id": "koyeb-vllm-2026",
      "title": "Koyeb GPU LLM Performance Benchmarks (vLLM)",
      "url": "https://www.koyeb.com/docs/hardware/gpu-benchmarks",
      "notes": "Measured vLLM batch=1, 8, 32 on H200, H100, A100, L40S for Llama-3.1-8B & Qwen2.5-7B FP16"
    },
    {
      "id": "databasemart-vllm-2026",
      "title": "DatabaseMart vLLM GPU Benchmarks (RTX 4090 / Dual 4090 / A100 80GB / H100)",
      "url": "https://www.databasemart.com/blog/vllm-gpu-benchmark-h100",
      "notes": "Measured vLLM 50-300 concurrent requests aggregate output & per-user eval rate on DeepSeek-R1-Distill 7B/8B/14B/32B"
    },
    {
      "id": "shattered-rtx5090-2026",
      "title": "RTX 5090 vs 4090 vs 3090 llama.cpp Local LLM Benchmarks",
      "url": "https://shattered.io/rtx-5090-vs-4090-vs-3090-local-llm-32gb-vs-24gb-vram/",
      "notes": "Measured llama.cpp Q4 decode: Qwen3-32B 61.4 tok/s (RTX 5090) vs 39.6 tok/s (RTX 4090)"
    },
    {
      "id": "llamaperf-community-2026",
      "title": "LlamaPerf Community Local LLM & Mac Studio Benchmarks",
      "url": "https://llamaperf.com/best/best-gpu-for-local-llm",
      "notes": "Community llama.cpp & MLX runs on RTX 3090/4090/5090 and Apple Ultra unified memory"
    },
    {
      "id": "qwen-speed-2025",
      "title": "Qwen3 Official Speed Benchmark (SGLang / vLLM / Transformers)",
      "url": "https://qwen.readthedocs.io/en/latest/getting_started/speed_benchmark.html",
      "notes": "Official Qwen3 4B/8B/14B/32B/30B-A3B/235B-A22B throughput across BF16, FP8, AWQ-INT4"
    },
    {
      "id": "bestllmfor-rtx5090-2026",
      "title": "RTX 5090 MoE & Dense Benchmarks (Qwen3-30B-A3B / Qwen3-32B)",
      "url": "https://bestllmfor.com/guide/llm-rtx-5090/",
      "notes": "Qwen3-30B-A3B 226.1 tok/s Q4 / 143.1 tok/s Q8 on RTX 5090; Qwen3-32B 61.4 tok/s"
    },
    {
      "id": "gpustack-deepseek-h200",
      "title": "GPUStack DeepSeek-R1/V3 Distributed vLLM H200 Benchmarks",
      "url": "https://docs.gpustack.ai/2.0/performance-lab/deepseek-v3.2/h200/",
      "notes": "8x H200 FP8 throughput benchmarks for DeepSeek 671B MLA MoE"
    },
    {
      "id": "apxml-l4-2026",
      "title": "APXML vLLM & llama.cpp L4 / T4 / Entry GPU Benchmarks",
      "url": "https://apxml.com/models/deepseek-r1-8b",
      "notes": "NVIDIA L4 24GB vLLM ~53 tok/s single-user on 8B FP16/FP8"
    }
  ],
  "throughput_benchmarks": [
    {
      "model_id": "qwen3-32b",
      "gpu_id": "rtx-3090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp",
      "single_user_tps": 36.2,
      "batched_vllm_tps": 165.0,
      "source_id": "llamaperf-community-2026",
      "note": "Measured 36-38 tok/s decode on 24GB GDDR6X (936 GB/s); vLLM continuous batching constrained by 24GB KV headroom"
    },
    {
      "model_id": "qwen3-32b",
      "gpu_id": "rtx-4090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp / vLLM AWQ",
      "single_user_tps": 39.6,
      "batched_vllm_tps": 220.0,
      "source_id": "shattered-rtx5090-2026",
      "note": "Measured 39.6 tok/s llama.cpp Q4_K_M on RTX 4090 (1008 GB/s)"
    },
    {
      "model_id": "qwen3-32b",
      "gpu_id": "rtx-5090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp / vLLM",
      "single_user_tps": 61.4,
      "batched_vllm_tps": 520.0,
      "source_id": "shattered-rtx5090-2026",
      "note": "Measured 61.4 tok/s llama.cpp Q4_K_M on RTX 5090 (1792 GB/s, 32GB VRAM leaves ~10GB KV)"
    },
    {
      "model_id": "qwen3-32b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 24.5,
      "batched_vllm_tps": 590.6,
      "source_id": "databasemart-vllm-2026",
      "note": "Measured 590.6 tok/s aggregate output at 300 concurrent requests on A100 80GB FP16"
    },
    {
      "model_id": "qwen3-32b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 42.0,
      "batched_vllm_tps": 1214.2,
      "source_id": "databasemart-vllm-2026",
      "note": "Measured 1214.2 tok/s aggregate output on H100 80GB FP16 (online serving)"
    },
    {
      "model_id": "qwen3-32b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp8",
      "engine": "vLLM FP8",
      "single_user_tps": 76.0,
      "batched_vllm_tps": 2480.0,
      "source_id": "qwen-speed-2025",
      "note": "FP8 halves weight traffic vs BF16 and doubles Hopper Tensor Core throughput"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-32b",
      "gpu_id": "rtx-4090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp",
      "single_user_tps": 39.2,
      "batched_vllm_tps": 215.0,
      "source_id": "shattered-rtx5090-2026",
      "note": "Identical Qwen2.5-32B dense backbone; ~39.2 tok/s single stream on RTX 4090"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-32b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 24.5,
      "batched_vllm_tps": 590.6,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart A100 80GB benchmark: 590.57 tok/s output @ 300 reqs"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-32b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 42.0,
      "batched_vllm_tps": 1214.2,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart H100 benchmark: 1214.19 tok/s online output"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-14b",
      "gpu_id": "rtx-4090",
      "gpu_count": 2,
      "quant": "fp16",
      "engine": "vLLM TP=2",
      "single_user_tps": 41.0,
      "batched_vllm_tps": 736.3,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart 2x RTX 4090 benchmark: 736.32 tok/s output @ 100 reqs"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-14b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 52.0,
      "batched_vllm_tps": 3334.6,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart A100 80GB benchmark: 3334.57 tok/s output @ 300 reqs"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-14b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 84.0,
      "batched_vllm_tps": 3840.1,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart H100 benchmark: 3840.07 tok/s online output"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-7b",
      "gpu_id": "rtx-4090",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 54.0,
      "batched_vllm_tps": 3576.7,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart RTX 4090 benchmark: 3576.69 tok/s offline output"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-7b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 94.0,
      "batched_vllm_tps": 6794.0,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart A100 80GB benchmark: 6794.01 tok/s output @ 300 reqs"
    },
    {
      "model_id": "deepseek-r1-distill-qwen-7b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 152.0,
      "batched_vllm_tps": 6269.9,
      "source_id": "databasemart-vllm-2026",
      "note": "Exact DatabaseMart H100 benchmark: 6269.87 tok/s output"
    },
    {
      "model_id": "llama-3.1-8b",
      "gpu_id": "l40s-48g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 46.0,
      "batched_vllm_tps": 1153.0,
      "source_id": "koyeb-vllm-2026",
      "note": "Exact Koyeb benchmark: 46 tok/s (B=1), 1153 tok/s (B=32)"
    },
    {
      "model_id": "llama-3.1-8b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 86.0,
      "batched_vllm_tps": 2112.0,
      "source_id": "koyeb-vllm-2026",
      "note": "Exact Koyeb benchmark: 86 tok/s (B=1), 2112 tok/s (B=32)"
    },
    {
      "model_id": "llama-3.1-8b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 99.0,
      "batched_vllm_tps": 3008.0,
      "source_id": "koyeb-vllm-2026",
      "note": "Exact Koyeb benchmark: 99 tok/s (B=1), 3008 tok/s (B=32)"
    },
    {
      "model_id": "llama-3.1-8b",
      "gpu_id": "h200-140g",
      "gpu_count": 1,
      "quant": "fp16",
      "engine": "vLLM",
      "single_user_tps": 169.0,
      "batched_vllm_tps": 4621.0,
      "source_id": "koyeb-vllm-2026",
      "note": "Exact Koyeb benchmark: 169 tok/s (B=1), 4621 tok/s (B=32)"
    },
    {
      "model_id": "llama-3.1-8b",
      "gpu_id": "rtx-5090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp",
      "single_user_tps": 200.0,
      "batched_vllm_tps": 2850.0,
      "source_id": "llamaperf-community-2026",
      "note": "PresencAI / LlamaPerf RTX 5090 Q4 ~200 tok/s single stream"
    },
    {
      "model_id": "qwen3-30b-a3b",
      "gpu_id": "rtx-4090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp",
      "single_user_tps": 128.0,
      "batched_vllm_tps": 1150.0,
      "source_id": "bestllmfor-rtx5090-2026",
      "note": "3.3B active parameters scaled by 1008 GB/s GDDR6X bandwidth"
    },
    {
      "model_id": "qwen3-30b-a3b",
      "gpu_id": "rtx-5090",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp / vLLM",
      "single_user_tps": 226.1,
      "batched_vllm_tps": 2549.1,
      "source_id": "bestllmfor-rtx5090-2026",
      "note": "Measured 226.1 tok/s single-user Q4 & 2549.14 tok/s batched vLLM on RTX 5090"
    },
    {
      "model_id": "llama-3.3-70b",
      "gpu_id": "a6000-48g",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "llama.cpp / vLLM AWQ",
      "single_user_tps": 14.5,
      "batched_vllm_tps": 110.0,
      "source_id": "llamaperf-community-2026",
      "note": "768 GB/s bandwidth across 39.6 GB Q4 weights -> ~14.5 tok/s"
    },
    {
      "model_id": "llama-3.3-70b",
      "gpu_id": "l40s-48g",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "vLLM AWQ",
      "single_user_tps": 16.8,
      "batched_vllm_tps": 185.0,
      "source_id": "koyeb-vllm-2026",
      "note": "864 GB/s GDDR6 + strong Ada tensor cores for batched prefill"
    },
    {
      "model_id": "llama-3.3-70b",
      "gpu_id": "a100-80g",
      "gpu_count": 1,
      "quant": "q4_k_m",
      "engine": "vLLM AWQ",
      "single_user_tps": 36.0,
      "batched_vllm_tps": 520.0,
      "source_id": "koyeb-vllm-2026",
      "note": "2039 GB/s HBM2e + 40 GB free KV headroom enables high continuous batching"
    },
    {
      "model_id": "llama-3.3-70b",
      "gpu_id": "h100-80g",
      "gpu_count": 1,
      "quant": "fp8",
      "engine": "vLLM FP8",
      "single_user_tps": 34.0,
      "batched_vllm_tps": 640.0,
      "source_id": "koyeb-vllm-2026",
      "note": "FP8 fits 80GB H100 (74 GB weights); 3350 GB/s HBM3 yields ~34 tok/s single stream"
    },
    {
      "model_id": "llama-3.3-70b",
      "gpu_id": "h200-140g",
      "gpu_count": 1,
      "quant": "fp8",
      "engine": "vLLM FP8",
      "single_user_tps": 48.5,
      "batched_vllm_tps": 1180.0,
      "source_id": "koyeb-vllm-2026",
      "note": "141GB HBM3e (4.8 TB/s) leaves >60GB KV cache for massive batch concurrency"
    },
    {
      "model_id": "deepseek-r1-671b",
      "gpu_id": "h200-140g",
      "gpu_count": 8,
      "quant": "fp8",
      "engine": "vLLM TP=8 EP",
      "single_user_tps": 58.0,
      "batched_vllm_tps": 2200.0,
      "source_id": "gpustack-deepseek-h200",
      "note": "8x H200 (1128 GB VRAM) FP8 with Wide-EP/MLA; ~58 tok/s per user, ~2200 tok/s node aggregate"
    }
  ],
  "api_providers": [
    {
      "id": "deepseek-official-flash",
      "provider_zh": "DeepSeek 官方 API (V3 / Flash 错峰基准)",
      "provider_en": "DeepSeek Official API (Chat / Off-Peak Baseline)",
      "tier_type": "official",
      "model_tier": "671B MoE",
      "input_usd_per_1m": 0.15,
      "cached_input_usd_per_1m": 0.003,
      "output_usd_per_1m": 0.6,
      "peak_multiplier": 2.0,
      "notes_zh": "官方错峰价 $0.15/$0.60 每百万 Token（工作日高峰翻倍至 $0.30/$1.20；缓存命中 $0.003）",
      "notes_en": "Off-peak $0.15 in / $0.60 out per 1M tokens (2x during weekday UTC peak; $0.003 cache hit)",
      "source_url": "https://api-docs.deepseek.com/quick_start/pricing/"
    },
    {
      "id": "deepseek-official-r1",
      "provider_zh": "DeepSeek 官方 API (R1 推理模型)",
      "provider_en": "DeepSeek Official API (R1 Reasoning)",
      "tier_type": "official",
      "model_tier": "DeepSeek-R1 671B",
      "input_usd_per_1m": 0.55,
      "cached_input_usd_per_1m": 0.14,
      "output_usd_per_1m": 2.19,
      "notes_zh": "DeepSeek-R1 深度推理标准定价 $0.55 输入 / $2.19 输出每百万 Token",
      "notes_en": "DeepSeek-R1 standard reasoning rate: $0.55 input / $2.19 output per 1M tokens",
      "source_url": "https://api-docs.deepseek.com/quick_start/pricing/"
    },
    {
      "id": "aliyun-bailian-qwen-plus",
      "provider_zh": "阿里云百炼 (Qwen-Plus 主力版)",
      "provider_en": "Alibaba Cloud Model Studio (Qwen-Plus)",
      "tier_type": "official",
      "model_tier": "Qwen-Plus",
      "input_usd_per_1m": 0.4,
      "cached_input_usd_per_1m": 0.04,
      "output_usd_per_1m": 1.2,
      "notes_zh": "阿里云百炼国际/国内标准调用价 $0.40/$1.20（约 ¥2.9/¥8.7），Batch API 半价",
      "notes_en": "Alibaba Cloud Model Studio Qwen-Plus ($0.40 in / $1.20 out per 1M; Batch 50% off)",
      "source_url": "https://www.alibabacloud.com/help/en/model-studio/model-pricing"
    },
    {
      "id": "aliyun-bailian-qwen-max",
      "provider_zh": "阿里云百炼 (Qwen-Max 旗舰版)",
      "provider_en": "Alibaba Cloud Model Studio (Qwen-Max)",
      "tier_type": "official",
      "model_tier": "Qwen-Max",
      "input_usd_per_1m": 1.6,
      "cached_input_usd_per_1m": 0.16,
      "output_usd_per_1m": 6.4,
      "notes_zh": "千问旗舰模型定价 $1.60 输入 / $6.40 输出每百万 Token",
      "notes_en": "Alibaba Cloud Qwen-Max flagship rate: $1.60 input / $6.40 output per 1M tokens",
      "source_url": "https://www.alibabacloud.com/help/en/model-studio/model-pricing"
    },
    {
      "id": "siliconflow-r1",
      "provider_zh": "硅基流动 SiliconFlow (DeepSeek-R1 FP8)",
      "provider_en": "SiliconFlow (DeepSeek-R1 FP8)",
      "tier_type": "cn_cloud_api",
      "model_tier": "DeepSeek-R1 671B",
      "input_usd_per_1m": 0.5,
      "cached_input_usd_per_1m": 0.044,
      "output_usd_per_1m": 2.18,
      "notes_zh": "国内开发者常用免翻墙聚合 API，支持支付宝/微信支付，$0.50/$2.18 每百万 Token",
      "notes_en": "Popular CN serverless API (Alipay/WeChat Pay supported), $0.50 in / $2.18 out per 1M",
      "source_url": "https://www.siliconflow.com/pricing"
    },
    {
      "id": "siliconflow-qwen-32b",
      "provider_zh": "硅基流动 SiliconFlow (Qwen3-32B / QwQ)",
      "provider_en": "SiliconFlow (Qwen 32B / QwQ-32B)",
      "tier_type": "cn_cloud_api",
      "model_tier": "32B Dense",
      "input_usd_per_1m": 0.15,
      "cached_input_usd_per_1m": 0.03,
      "output_usd_per_1m": 0.58,
      "notes_zh": "32B 开源模型云端托管 API 参考价 $0.15 输入 / $0.58 输出每百万 Token",
      "notes_en": "Hosted 32B open-weight API rate: $0.15 input / $0.58 output per 1M tokens",
      "source_url": "https://www.siliconflow.com/pricing"
    },
    {
      "id": "openrouter-qwen3-32b",
      "provider_zh": "OpenRouter (Qwen3-32B 多路由聚合)",
      "provider_en": "OpenRouter (Qwen3-32B)",
      "tier_type": "aggregator",
      "model_tier": "Qwen3-32B",
      "input_usd_per_1m": 0.08,
      "cached_input_usd_per_1m": 0.02,
      "output_usd_per_1m": 0.28,
      "notes_zh": "OpenRouter 实测路由均价 $0.08 输入 / $0.28 输出每百万 Token（另收 5.5% 充值费）",
      "notes_en": "OpenRouter live catalog rate for Qwen3-32B: $0.08 in / $0.28 out per 1M tokens",
      "source_url": "https://openrouter.ai/api/v1/models"
    },
    {
      "id": "openrouter-llama-3.3-70b",
      "provider_zh": "OpenRouter (Llama-3.3-70B-Instruct)",
      "provider_en": "OpenRouter (Llama-3.3-70B)",
      "tier_type": "aggregator",
      "model_tier": "70B Dense",
      "input_usd_per_1m": 0.59,
      "cached_input_usd_per_1m": 0.15,
      "output_usd_per_1m": 0.79,
      "notes_zh": "OpenRouter Llama-3.3-70B 实测路由价 $0.59 输入 / $0.79 输出每百万 Token",
      "notes_en": "OpenRouter live catalog rate for Llama-3.3-70B: $0.59 in / $0.79 out per 1M tokens",
      "source_url": "https://openrouter.ai/api/v1/models"
    },
    {
      "id": "openai-gpt-4o-ref",
      "provider_zh": "OpenAI GPT-4o (闭源标杆参照)",
      "provider_en": "OpenAI GPT-4o (Closed-Source Reference)",
      "tier_type": "closed_ref",
      "model_tier": "GPT-4o",
      "input_usd_per_1m": 2.5,
      "cached_input_usd_per_1m": 1.25,
      "output_usd_per_1m": 10.0,
      "notes_zh": "OpenAI GPT-4o 标准价 $2.50 输入 / $10.00 输出每百万 Token（Batch 半价），作私有部署平替锚点",
      "notes_en": "OpenAI GPT-4o reference rate: $2.50 in / $10.00 out per 1M tokens (anchor for ROI)",
      "source_url": "https://openrouter.ai/models/openai/gpt-4o"
    }
  ],
  "hardware_buy_options": [
    {
      "id": "used-rtx-3090-rig",
      "name_zh": "二手 RTX 3090 24G 整机",
      "name_en": "Used RTX 3090 24GB Rig",
      "gpu_id": "rtx-3090",
      "gpu_count": 1,
      "vram_gb": 24,
      "bandwidth_gbps": 936,
      "purchase_price_usd": 1750,
      "purchase_price_cny": 12670,
      "idle_watts": 65,
      "load_watts": 430,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "Qwen3-32B / DeepSeek-R1-32B (Q4) · FLUX.1-dev",
      "suitable_models_en": "32B Q4 LLMs & FLUX.1-dev FP8",
      "notes_zh": "闲鱼/海鲜市场二手 3090 (~¥5500–6500) + 12代 i5/64G 整机，个人本地跑 32B 回本极快",
      "notes_en": "Best-value entry 24GB CUDA build using a used RTX 3090 (~$1,100-$1,350 GPU + tower)"
    },
    {
      "id": "used-dual-rtx-3090-ws",
      "name_zh": "二手双卡 RTX 3090 48G 工作站",
      "name_en": "Used Dual RTX 3090 48GB Workstation",
      "gpu_id": "rtx-3090",
      "gpu_count": 2,
      "vram_gb": 48,
      "bandwidth_gbps": 1872,
      "purchase_price_usd": 3600,
      "purchase_price_cny": 26060,
      "idle_watts": 110,
      "load_watts": 780,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "Llama-3.3-70B / Qwen2.5-72B (Q4) · 32B FP8",
      "suitable_models_en": "70B-72B Q4 LLMs & 32B FP8",
      "notes_zh": "双卡 48GB 显存跑 70B Q4 或 32B 高并发，需 1300W+ 电源与机箱风道",
      "notes_en": "48GB combined VRAM runs 70B-class models at Q4_K_M with NVLink/PCIe P2P"
    },
    {
      "id": "new-rtx-4090-rig",
      "name_zh": "全新 RTX 4090 24G 主机",
      "name_en": "New RTX 4090 24GB PC",
      "gpu_id": "rtx-4090",
      "gpu_count": 1,
      "vram_gb": 24,
      "bandwidth_gbps": 1008,
      "purchase_price_usd": 3400,
      "purchase_price_cny": 24616,
      "idle_watts": 60,
      "load_watts": 520,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "Qwen3-32B (Q4) · Qwen3-30B-A3B · FLUX.1-dev FP8",
      "suitable_models_en": "32B Q4, 30B-A3B MoE & FLUX.1-dev",
      "notes_zh": "Ada 架构支持 FP8 加速，Prefill 速度比 3090 快约 2 倍",
      "notes_en": "Ada Lovelace FP8 Tensor Cores give ~2x faster prompt processing than 3090"
    },
    {
      "id": "dual-rtx-4090-ws",
      "name_zh": "双卡 RTX 4090 48G 工作站",
      "name_en": "Dual RTX 4090 48GB Workstation",
      "gpu_id": "rtx-4090",
      "gpu_count": 2,
      "vram_gb": 48,
      "bandwidth_gbps": 2016,
      "purchase_price_usd": 6900,
      "purchase_price_cny": 49956,
      "idle_watts": 105,
      "load_watts": 920,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "70B Q4 / 32B FP8 高并发 vLLM / QLoRA 微调",
      "suitable_models_en": "70B Q4, 32B FP8 vLLM serving & QLoRA",
      "notes_zh": "中小企业团队私有化 AI 工作站标配，双 4090 TP=2 稳定服务 20–50 人团队",
      "notes_en": "Team-grade 48GB workstation for 70B Q4 / 32B FP8 serving & LoRA training"
    },
    {
      "id": "new-rtx-5090-rig",
      "name_zh": "全新 RTX 5090 32G 主机",
      "name_en": "New RTX 5090 32GB PC",
      "gpu_id": "rtx-5090",
      "gpu_count": 1,
      "vram_gb": 32,
      "bandwidth_gbps": 1792,
      "purchase_price_usd": 5200,
      "purchase_price_cny": 37648,
      "idle_watts": 70,
      "load_watts": 660,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "32B Q4+32K 上下文 · Mixtral-8x7B · FLUX.1-dev BF16",
      "suitable_models_en": "32B Q4 (32K ctx), Mixtral-8x7B & FLUX BF16",
      "notes_zh": "1792 GB/s GDDR7 带宽，单卡 32B 跑 61 tok/s、30B MoE 跑 226 tok/s",
      "notes_en": "1,792 GB/s GDDR7 delivers 61 tok/s on 32B Q4 and 226 tok/s on Qwen3-30B-A3B"
    },
    {
      "id": "mac-studio-m3-ultra-96g",
      "name_zh": "Mac Studio M3 Ultra 96GB",
      "name_en": "Mac Studio M3 Ultra 96GB",
      "gpu_id": "mac-m3-ultra-96g",
      "gpu_count": 1,
      "vram_gb": 96,
      "usable_vram_gb": 80,
      "bandwidth_gbps": 819,
      "purchase_price_usd": 4299,
      "purchase_price_cny": 31125,
      "idle_watts": 15,
      "load_watts": 210,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "70B Q4/Q6 · Llama-4-Scout Q4 · 32B FP16 (MLX)",
      "suitable_models_en": "70B Q4/Q6, Llama-4-Scout Q4 & 32B FP16",
      "notes_zh": "静音低功耗 210W 满载，819 GB/s 统一内存单机吃下 70B 级模型",
      "notes_en": "Whisper-quiet 210W unified memory (819 GB/s); runs 70B models via MLX/llama.cpp"
    },
    {
      "id": "mac-studio-m3-ultra-192g",
      "name_zh": "Mac Studio M3 Ultra 192GB/256GB 大内存版",
      "name_en": "Mac Studio M3 Ultra 192GB/256GB",
      "gpu_id": "mac-m3-ultra-192g",
      "gpu_count": 1,
      "vram_gb": 192,
      "usable_vram_gb": 168,
      "bandwidth_gbps": 819,
      "purchase_price_usd": 5899,
      "purchase_price_cny": 42709,
      "idle_watts": 18,
      "load_watts": 240,
      "electricity_usd_per_kwh": 0.09,
      "residual_ratio_24m": 0.55,
      "amortization_months": 24,
      "suitable_models_zh": "Qwen3-235B-A22B (Q4) · 70B FP16 · 超大 MoE",
      "suitable_models_en": "Qwen3-235B-A22B Q4 & 70B FP16",
      "notes_zh": "192GB/256GB 统一内存档位，唯一能静音放在桌面上跑 235B MoE 的低功耗主机",
      "notes_en": "High-memory desktop tier capable of running 235B MoE models silently at 240W"
    }
  ]
};

  const QUANT_BPP_MAP = {
    fp16: 2.0,
    bf16: 2.0,
    fp8: 1.05,
    q8: 1.05,
    q8_0: 1.05,
    int8: 1.05,
    q6_k: 0.82,
    q4_k_m: 0.56,
    awq: 0.56,
    gptq: 0.56,
    int4: 0.56,
    nf4: 0.56,
    iq3_xs: 0.43,
    qlora: 0.56
  };

  function normalizeQuantKey(raw) {
    const k = String(raw || "q4_k_m").toLowerCase().trim();
    if (k === "bf16" || k === "fp16") return "fp16";
    if (k === "fp8" || k === "q8_0" || k === "q8" || k === "int8") return "fp8";
    if (k === "q6_k" || k === "q6") return "q6_k";
    if (k === "iq3_xs" || k === "iq3") return "iq3_xs";
    if (k === "awq" || k === "gptq" || k === "int4" || k === "nf4" || k === "q4" || k === "q4_k_m") return "q4_k_m";
    return QUANT_BPP_MAP[k] ? k : "q4_k_m";
  }

  function round2(v) {
    return Math.round((Number(v) || 0) * 100) / 100;
  }

  function round3(v) {
    return Math.round((Number(v) || 0) * 1000) / 1000;
  }

  function getGpuById(gpuId) {
    const gpus = GPU_RADAR_TCO.gpus || [];
    const key = String(gpuId || "rtx-4090").toLowerCase().trim();
    return gpus.find((g) => g.id === key) || gpus.find((g) => g.id === "rtx-4090");
  }

  function getModelFromGlobal(modelOrId) {
    if (modelOrId && typeof modelOrId === "object") return modelOrId;
    const modelsDb = root.GPU_RADAR_MODELS || (typeof require !== "undefined" ? require("./models_db.js").GPU_RADAR_MODELS : null);
    const list = (modelsDb && modelsDb.models) || [];
    const idStr = String(modelOrId || "qwen3-32b").toLowerCase().trim();
    return (
      list.find((m) => m.id.toLowerCase() === idStr) ||
      list.find((m) => m.name.toLowerCase() === idStr) ||
      {
        id: idStr,
        name: idStr,
        category: "llm",
        params_total_b: 32.76,
        params_active_b: 32.76,
        is_moe: false,
        arch_type: "gqa",
        num_hidden_layers: 64,
        hidden_size: 5120,
        num_key_value_heads: 8,
        head_dim: 128,
        default_ctx: 8192
      }
    );
  }

  function getApiProvider(apiIdOrObj) {
    if (apiIdOrObj && typeof apiIdOrObj === "object") return apiIdOrObj;
    const apis = GPU_RADAR_TCO.api_providers || [];
    if (!apiIdOrObj) return apis[0];
    const key = String(apiIdOrObj).toLowerCase().trim();
    return apis.find((a) => a.id === key) || apis[0];
  }

  function getHardwareOption(hwIdOrObj) {
    if (hwIdOrObj && typeof hwIdOrObj === "object") return hwIdOrObj;
    const list = GPU_RADAR_TCO.hardware_buy_options || [];
    if (!hwIdOrObj) return list[0];
    const key = String(hwIdOrObj).toLowerCase().trim();
    return list.find((h) => h.id === key) || list[0];
  }

  /**
   * Look up measured benchmark or estimate tokens/s using memory-bandwidth roofline + compute ceiling physics.
   * Returns { single_user_tps, batched_vllm_tps, effective_batch_tps, fits_vram, required_vram_gb, source, source_url }
   */
  function estimateThroughput(opts) {
    const params = opts || {};
    const model = getModelFromGlobal(params.model || params.modelId || "qwen3-32b");
    const gpuSpec = params.gpuSpec || getGpuById(params.gpuId || "rtx-4090");
    const quantKey = normalizeQuantKey(params.quant || model.default_quant || "q4_k_m");
    const bpp = QUANT_BPP_MAP[quantKey] || 0.56;
    const gpuCount = Math.max(1, Number(params.gpuCount || 1));

    // Check VRAM fit using calcExactVRAM if available
    const calcFn = root.calcExactVRAM || (typeof require !== "undefined" ? require("./models_db.js").calcExactVRAM : null);
    let requiredVramGb = (model.params_total_b || 32) * bpp * 1.15;
    if (calcFn && model.id) {
      try {
        const v = calcFn(model, {
          quant: quantKey,
          context: Number(params.context || model.default_ctx || 8192),
          batchSize: 1,
          gpuCount
        });
        requiredVramGb = v.total_gb;
      } catch (_) {}
    }

    const totalGpuVram = (gpuSpec.vram_gb || gpuSpec.vram || 24) * gpuCount;
    const fitsVram = requiredVramGb <= totalGpuVram * 0.98;

    // 1. Exact measured benchmark lookup
    const benchmarks = GPU_RADAR_TCO.throughput_benchmarks || [];
    const exactMatch = benchmarks.find(
      (b) =>
        b.model_id === model.id &&
        b.gpu_id === gpuSpec.id &&
        b.gpu_count === gpuCount &&
        normalizeQuantKey(b.quant) === quantKey
    );

    if (exactMatch) {
      const srcObj = (GPU_RADAR_TCO.benchmark_sources || []).find((s) => s.id === exactMatch.source_id);
      return {
        model_id: model.id,
        gpu_id: gpuSpec.id,
        gpu_count: gpuCount,
        quant: quantKey,
        single_user_tps: exactMatch.single_user_tps,
        batched_vllm_tps: exactMatch.batched_vllm_tps,
        fits_vram: fitsVram,
        required_vram_gb: round2(requiredVramGb),
        available_vram_gb: totalGpuVram,
        method: "measured_benchmark",
        source: srcObj ? srcObj.title : "Community/vLLM Benchmark",
        source_url: srcObj ? srcObj.url : "",
        note: exactMatch.note || ""
      };
    }

    // 2. Memory-bandwidth roofline + tensor-core compute ceiling physics
    if (model.category === "diffusion" || model.category === "video") {
      // Diffusion / Video models report equivalent throughput tokens/sec proxy or steps/sec
      const bw = (gpuSpec.bandwidth_gbps || 1008) * gpuCount;
      const tflops = (quantKey === "fp8" && gpuSpec.fp8_tflops > 0 ? gpuSpec.fp8_tflops : gpuSpec.fp16_tflops || 165) * gpuCount;
      const computeFactor = Math.sqrt((tflops / 165.2) * (bw / 1008));
      const baseTps = model.category === "video" ? 28.0 : 95.0;
      const estTps = round2(baseTps * computeFactor);
      return {
        model_id: model.id,
        gpu_id: gpuSpec.id,
        gpu_count: gpuCount,
        quant: quantKey,
        single_user_tps: estTps,
        batched_vllm_tps: round2(estTps * 1.4),
        fits_vram: fitsVram,
        required_vram_gb: round2(requiredVramGb),
        available_vram_gb: totalGpuVram,
        method: "compute_roofline",
        source: "DiT Compute/Bandwidth Roofline Model",
        source_url: "https://www.koyeb.com/docs/hardware/gpu-benchmarks",
        note: "Estimated from Tensor Core TFLOPS and memory bandwidth"
      };
    }

    const totalBwGbps = (gpuSpec.bandwidth_gbps || 1008) * gpuCount;
    // TP scaling efficiency: 1 GPU = 1.0, 2 GPUs = 0.86 (PCIe) / 0.93 (NVLink), 4-8 GPUs = 0.78 / 0.88
    const hasNvlink = Boolean(gpuSpec.nvlink);
    let tpEfficiency = 1.0;
    if (gpuCount === 2) tpEfficiency = hasNvlink ? 0.93 : 0.85;
    else if (gpuCount === 4) tpEfficiency = hasNvlink ? 0.88 : 0.76;
    else if (gpuCount >= 8) tpEfficiency = hasNvlink ? 0.84 : 0.68;

    const activeB = Number(model.params_active_b || model.params_total_b || 8);
    // MoE scatter-gather adds ~22% effective bandwidth overhead for active experts + router
    const moePenalty = model.is_moe ? 0.78 : 1.0;
    // Bandwidth utilization factor empirically calibrated against Koyeb & llama.cpp (0.58-0.72)
    const bwUtil = gpuSpec.arch === "Hopper" ? 0.56 : gpuSpec.arch === "Blackwell" ? 0.63 : 0.68;
    const activeBytesGb = Math.max(0.8, activeB * bpp);

    // Single-user memory-bandwidth-bound decode tok/s
    let singleTps = (totalBwGbps * bwUtil * tpEfficiency * moePenalty) / activeBytesGb;
    // Quantized dequantization / kernel launch ceiling for very small active models
    const singleCap = gpuSpec.id === "t4-16g" || gpuSpec.id === "l4-24g" ? 135 : 320;
    singleTps = Math.min(singleCap, Math.max(1.5, singleTps));

    // High-concurrency vLLM continuous-batching aggregate tok/s:
    // Bounded by both compute TFLOPS (2 * activeB FLOPs/tok) and KV-headroom concurrency
    const effectiveTflops =
      (quantKey === "fp8" && gpuSpec.fp8_tflops > 0 ? gpuSpec.fp8_tflops : gpuSpec.fp16_tflops || 165) *
      gpuCount *
      tpEfficiency;
    const kvHeadroomGb = Math.max(1.5, totalGpuVram * 0.92 - requiredVramGb);
    // Larger KV headroom allows higher concurrent batch size (up to ~48-128 active sequences)
    const maxConcurrentSeqs = Math.max(2, Math.min(96, Math.floor(kvHeadroomGb / 0.45) + 2));
    // Compute roofline: TFLOPS * util / (2 * activeB GFLOPs/tok) -> theoretical tokens/s * 1000
    const computeUtil = quantKey === "fp8" || quantKey === "q4_k_m" ? 0.34 : 0.28;
    const computeRoofTps = (effectiveTflops * 1000 * computeUtil) / Math.max(2.0, 2 * activeB);
    // Batch scaling curve (memory reuse across shared weights saturates toward compute roof)
    const batchGain = Math.min(maxConcurrentSeqs * 0.68, 1 + Math.sqrt(maxConcurrentSeqs) * 4.2);
    let batchedTps = Math.min(computeRoofTps, singleTps * batchGain);
    batchedTps = Math.max(singleTps * 1.5, batchedTps);

    if (!fitsVram) {
      // Partial CPU/RAM offload penalty if forced
      singleTps = round2(singleTps * 0.18);
      batchedTps = round2(batchedTps * 0.15);
    }

    return {
      model_id: model.id,
      gpu_id: gpuSpec.id,
      gpu_count: gpuCount,
      quant: quantKey,
      single_user_tps: round2(singleTps),
      batched_vllm_tps: round2(batchedTps),
      fits_vram: fitsVram,
      required_vram_gb: round2(requiredVramGb),
      available_vram_gb: totalGpuVram,
      method: "bandwidth_compute_roofline",
      source: "Memory-Bandwidth & Compute Roofline (calibrated on Koyeb/vLLM/llama.cpp)",
      source_url: "https://www.koyeb.com/docs/hardware/gpu-benchmarks",
      note: fitsVram ? "Fits in VRAM with KV headroom" : "Exceeds VRAM; requires CPU offload or more GPUs"
    };
  }

  /**
   * 3-Way Token TCO Calculator:
   * (A) Rent Cloud GPU  vs  (B) Official/Cloud API  vs  (C) Buy Local Hardware
   */
  function calcThreeWayTCO(params) {
    const p = params || {};
    for (const [key, value] of Object.entries(p)) {
      if (typeof value === "number" && (!Number.isFinite(value) || value < 0)) throw new Error("Invalid numeric input: " + key);
    }
    const usdToCny = Number(p.usdToCny || GPU_RADAR_TCO.usd_to_cny || 7.24);
    const model = getModelFromGlobal(p.modelId || p.model || "qwen3-32b");
    if (["diffusion", "video"].includes(model.category)) throw new Error("图像/视频不适用文本 Token 成本比较");
    const quantKey = normalizeQuantKey(p.quant || model.default_quant || "q4_k_m");
    const gpuSpec = getGpuById(p.gpuId || "rtx-4090");
    const gpuCount = Math.max(1, Number(p.gpuCount || 1));

    // Workload volume parameters
    const dailyTokens = Math.max(10000, Number(p.dailyTokens || (p.dailyMillionTokens ? p.dailyMillionTokens * 1e6 : 2000000)));
    const dailyActiveHours = Math.max(0.25, Math.min(24, Number(p.dailyActiveHours || p.activeHoursPerDay || 8)));
    const daysPerMonth = Math.max(1, Math.min(31, Number(p.daysPerMonth || 30)));
    const inputRatio = Math.max(0.05, Math.min(0.95, Number(p.inputRatio || 0.7)));
    const outputRatio = 1 - inputRatio;
    const cacheHitRate = Math.max(0, Math.min(0.95, Number(p.cacheHitRate || 0)));

    const monthlyTokens = dailyTokens * daysPerMonth;
    const monthlyMillionTokens = monthlyTokens / 1e6;

    // 1. Estimate throughput on rented Cloud GPU & utilization mode
    const tpInfo = estimateThroughput({
      model,
      gpuId: gpuSpec.id,
      gpuSpec,
      quant: quantKey,
      gpuCount,
      context: p.context || model.default_ctx || 8192
    });

    // If user specifies concurrency mode: "single" | "batched" | "auto"
    const servingMode = p.servingMode || "batched";
    // Realistic sustained utilization factor on rented/local GPU (accounting for prefill, idle gaps, prompt variance)
    const sustainedDutyCycle = Number(p.sustainedUtil || 0.55);
    const effectiveTps =
      servingMode === "single"
        ? tpInfo.single_user_tps
        : servingMode === "auto"
        ? Math.max(tpInfo.single_user_tps, tpInfo.batched_vllm_tps * 0.45)
        : tpInfo.batched_vllm_tps * sustainedDutyCycle;

    // --- (A) Rent Cloud GPU ---
    const unitHourlyUsd = Number(p.cloudHourlyUsd != null ? p.cloudHourlyUsd : gpuSpec.ref_cloud_usd_hr || 0.34);
    const cloudHourlyUsd = unitHourlyUsd * gpuCount;
    // Prefill is typically ~6x-10x faster than decode; effective total tokens/s (input+output)
    // given decode-only effectiveTps and outputRatio:
    const decodeTimeSecPer1M = (outputRatio * 1e6) / Math.max(1, effectiveTps);
    const prefillTps = Math.max(effectiveTps * 6, 800);
    const prefillTimeSecPer1M = (inputRatio * 1e6) / prefillTps;
    const totalTpsBlended = 1e6 / (decodeTimeSecPer1M + prefillTimeSecPer1M);

    const cloudCapacityTokensPerDay = totalTpsBlended * 3600 * dailyActiveHours;
    const cloudCapacityTokensPerMonth = cloudCapacityTokensPerDay * daysPerMonth;
    // If daily demand exceeds single-node capacity within dailyActiveHours, compute required active hours (capped at 24h) or scale needed GPUs
    const minComputeHoursPerDay = dailyTokens / Math.max(1, totalTpsBlended * 3600);
    const cloudBillingHoursPerDay = p.cloudAlwaysOn
      ? 24
      : Math.min(24, Math.max(dailyActiveHours, minComputeHoursPerDay));
    const cloudMonthlyUsd = cloudHourlyUsd * cloudBillingHoursPerDay * daysPerMonth;
    const billedCapacityTokensPerMonth = totalTpsBlended * 3600 * cloudBillingHoursPerDay * daysPerMonth;
    const cloudCostPer1mActualUsd = cloudMonthlyUsd / Math.max(0.001, Math.min(monthlyMillionTokens, billedCapacityTokensPerMonth / 1e6));
    const cloudCostPer1mAtCapacityUsd =
      (cloudHourlyUsd * 1e6) / Math.max(1, totalTpsBlended * 3600);

    // --- (B) Official / Cloud API ---
    const apiProv = getApiProvider(p.apiProviderId || p.apiProvider);
    const apiInRate = Number(p.apiInputUsdPer1m != null ? p.apiInputUsdPer1m : apiProv.input_usd_per_1m);
    const apiCachedRate = Number(
      apiProv.cached_input_usd_per_1m != null ? apiProv.cached_input_usd_per_1m : apiInRate * 0.25
    );
    const apiOutRate = Number(p.apiOutputUsdPer1m != null ? p.apiOutputUsdPer1m : apiProv.output_usd_per_1m);
    const effectiveApiInRate = apiInRate * (1 - cacheHitRate) + apiCachedRate * cacheHitRate;
    const apiBlendedPer1mUsd = inputRatio * effectiveApiInRate + outputRatio * apiOutRate;
    const apiMonthlyUsd = apiBlendedPer1mUsd * monthlyMillionTokens;

    // --- (C) Buy Local Hardware ---
    const hwOpt = getHardwareOption(p.hardwareOptionId || p.hardwareId);
    const purchasePriceUsd = Number(p.hardwarePriceUsd != null ? p.hardwarePriceUsd : hwOpt.purchase_price_usd);
    const amortMonths = Math.max(6, Number(p.amortizationMonths || hwOpt.amortization_months || 24));
    const residualRatio = Math.max(0, Math.min(0.85, Number(p.residualRatio != null ? p.residualRatio : hwOpt.residual_ratio_24m || 0.55)));
    const electricityRateUsd = Number(
      p.electricityUsdPerKwh != null ? p.electricityUsdPerKwh : GPU_RADAR_TCO.default_electricity_usd_kwh || 0.09
    );

    const netCapexLossUsd = purchasePriceUsd * (1 - residualRatio);
    const monthlyDepreciationUsd = netCapexLossUsd / amortMonths;
    const monthlyHardwareFullAmortUsd = purchasePriceUsd / amortMonths;

    // Electricity: load_watts during active hours + idle_watts for remaining hours
    const loadHours = dailyActiveHours;
    const idleHours = Math.max(0, 24 - loadHours);
    const dailyKwh = ((hwOpt.load_watts * loadHours) + (hwOpt.idle_watts * idleHours)) / 1000;
    const monthlyElectricityUsd = dailyKwh * daysPerMonth * electricityRateUsd;

    const hwMonthlyNetTcoUsd = monthlyDepreciationUsd + monthlyElectricityUsd;
    const hwCostPer1mUsd = hwMonthlyNetTcoUsd / Math.max(0.001, monthlyMillionTokens);

    // Local throughput estimate on selected buy hardware
    const hwGpuSpec = hwOpt.gpu_id && !String(hwOpt.gpu_id).startsWith("mac-")
      ? getGpuById(hwOpt.gpu_id)
      : { id: hwOpt.gpu_id, vram_gb: hwOpt.usable_vram_gb || hwOpt.vram_gb, bandwidth_gbps: hwOpt.bandwidth_gbps, fp16_tflops: 108, fp8_tflops: 0, arch: "AppleSilicon", nvlink: false };
    const hwTp = estimateThroughput({
      model,
      gpuId: hwGpuSpec.id,
      gpuSpec: hwGpuSpec,
      quant: quantKey,
      gpuCount: hwOpt.gpu_count || 1
    });

    // --- Break-Even & Payback Calculations ---
    // 1. Break-even daily tokens where Cloud GPU monthly cost <= API monthly cost:
    //    apiBlendedPer1mUsd * (breakEvenDaily * daysPerMonth / 1e6) = cloudMonthlyUsd
    const breakEvenDailyTokensCloudVsApi =
      apiBlendedPer1mUsd > cloudCostPer1mAtCapacityUsd && tpInfo.fits_vram ? Math.round((cloudHourlyUsd * (p.cloudAlwaysOn ? 24 : dailyActiveHours) / apiBlendedPer1mUsd) * 1e6) : null;

    // 2. Break-even daily tokens where Local Hardware net monthly TCO <= API monthly cost:
    const breakEvenDailyTokensBuyVsApi =
      apiBlendedPer1mUsd > 0 ? Math.round((hwMonthlyNetTcoUsd / (apiBlendedPer1mUsd * daysPerMonth)) * 1e6) : null;

    // 3. Hardware payback months vs Cloud GPU & vs API (comparing gross capex vs monthly savings after electricity)
    const monthlySavingsBuyVsCloud = cloudMonthlyUsd - monthlyElectricityUsd;
    const paybackMonthsVsCloud =
      monthlySavingsBuyVsCloud > 0 ? round2(purchasePriceUsd / monthlySavingsBuyVsCloud) : null;
    const netPaybackMonthsVsCloud =
      monthlySavingsBuyVsCloud > 0 ? round2(netCapexLossUsd / monthlySavingsBuyVsCloud) : null;

    const monthlySavingsBuyVsApi = apiMonthlyUsd - monthlyElectricityUsd;
    const paybackMonthsVsApi =
      monthlySavingsBuyVsApi > 0 ? round2(purchasePriceUsd / monthlySavingsBuyVsApi) : null;
    const netPaybackMonthsVsApi =
      monthlySavingsBuyVsApi > 0 ? round2(netCapexLossUsd / monthlySavingsBuyVsApi) : null;

    // Determine cheapest option at current workload
    const ranked = [
      { key: "cloud_rent", monthly_usd: cloudMonthlyUsd, cost_per_1m_usd: cloudCostPer1mActualUsd },
      { key: "cloud_api", monthly_usd: apiMonthlyUsd, cost_per_1m_usd: apiBlendedPer1mUsd },
      { key: "buy_hardware", monthly_usd: hwMonthlyNetTcoUsd, cost_per_1m_usd: hwCostPer1mUsd }
    ].filter(a => a.key === "cloud_api" || (a.key === "cloud_rent" ? tpInfo.fits_vram && billedCapacityTokensPerMonth >= monthlyTokens : hwTp.fits_vram && hwTp.single_user_tps * 3600 * dailyActiveHours >= dailyTokens)).sort((a, b) => a.monthly_usd - b.monthly_usd);

    const winner = ranked[0].key;
    const cloudSavingsVsApiPct = apiMonthlyUsd > 0 ? round2(((apiMonthlyUsd - cloudMonthlyUsd) / apiMonthlyUsd) * 100) : 0;

    return {
      inputs: {
        model_id: model.id,
        quant: quantKey,
        gpu_id: gpuSpec.id,
        gpu_count: gpuCount,
        daily_tokens: dailyTokens,
        monthly_million_tokens: round2(monthlyMillionTokens),
        daily_active_hours: dailyActiveHours,
        days_per_month: daysPerMonth,
        input_ratio: inputRatio,
        output_ratio: round2(outputRatio),
        cache_hit_rate: cacheHitRate,
        usd_to_cny: usdToCny
      },
      throughput: tpInfo,
      cloud_rent: {
        gpu_id: gpuSpec.id,
        gpu_name: gpuSpec.name,
        gpu_count: gpuCount,
        hourly_usd: round3(cloudHourlyUsd),
        billed_hours_month: round2(cloudBillingHoursPerDay * daysPerMonth),
        effective_decode_tps: round2(effectiveTps),
        effective_tps: round2(totalTpsBlended),
        monthly_capacity_million_tokens: round2(billedCapacityTokensPerMonth / 1e6),
        capacity_sufficient: billedCapacityTokensPerMonth >= monthlyTokens,
        monthly_usd: round2(cloudMonthlyUsd),
        monthly_cny: round2(cloudMonthlyUsd * usdToCny),
        cost_per_1m_usd: round3(cloudCostPer1mActualUsd),
        cost_per_1m_cny: round3(cloudCostPer1mActualUsd * usdToCny),
        floor_cost_per_1m_at_capacity_usd: round3(cloudCostPer1mAtCapacityUsd)
      },
      cloud_api: {
        provider_id: apiProv.id,
        provider_zh: apiProv.provider_zh,
        provider_en: apiProv.provider_en,
        input_usd_per_1m: apiInRate,
        output_usd_per_1m: apiOutRate,
        blended_cost_per_1m_usd: round3(apiBlendedPer1mUsd),
        blended_cost_per_1m_cny: round3(apiBlendedPer1mUsd * usdToCny),
        monthly_usd: round2(apiMonthlyUsd),
        monthly_cny: round2(apiMonthlyUsd * usdToCny)
      },
      buy_hardware: {
        option_id: hwOpt.id,
        name_zh: hwOpt.name_zh,
        name_en: hwOpt.name_en,
        purchase_price_usd: purchasePriceUsd,
        purchase_price_cny: round2(purchasePriceUsd * usdToCny),
        residual_ratio_24m: residualRatio,
        monthly_depreciation_usd: round2(monthlyDepreciationUsd),
        monthly_gross_amort_usd: round2(monthlyHardwareFullAmortUsd),
        monthly_electricity_usd: round2(monthlyElectricityUsd),
        daily_kwh: round2(dailyKwh),
        monthly_net_tco_usd: round2(hwMonthlyNetTcoUsd),
        monthly_net_tco_cny: round2(hwMonthlyNetTcoUsd * usdToCny),
        cost_per_1m_usd: round3(hwCostPer1mUsd),
        cost_per_1m_cny: round3(hwCostPer1mUsd * usdToCny),
        estimated_tps: hwTp.single_user_tps,
        fits_vram: hwTp.fits_vram
      },
      comparison: {
        cheapest_option: winner,
        cloud_vs_api_savings_pct: cloudSavingsVsApiPct,
        break_even_daily_tokens_cloud_vs_api: breakEvenDailyTokensCloudVsApi,
        break_even_daily_tokens_buy_vs_api: breakEvenDailyTokensBuyVsApi,
        payback_months_vs_cloud: paybackMonthsVsCloud,
        net_depreciation_payback_months_vs_cloud: netPaybackMonthsVsCloud,
        payback_months_vs_api: paybackMonthsVsApi,
        net_depreciation_payback_months_vs_api: netPaybackMonthsVsApi,
        summary_zh:
          `当前日均 ${(dailyTokens / 1e4).toFixed(0)} 万 Token（每日运行 ${dailyActiveHours}h）：最省钱方案为「` +
          (winner === "cloud_rent" ? "租用海外云卡" : winner === "cloud_api" ? "直接调 API" : "自购本地硬件") +
          `」；租卡 vs API 盈亏平衡线约为日均 ${breakEvenDailyTokensCloudVsApi ? (breakEvenDailyTokensCloudVsApi / 1e4).toFixed(0) : "—"} 万 Token` +
          (paybackMonthsVsCloud ? `，自购硬件相对租卡约 ${paybackMonthsVsCloud} 个月全额回本（计入24个月残值折旧仅 ${netPaybackMonthsVsCloud} 个月）。` : "。"),
        summary_en:
          `At ${(dailyTokens / 1e6).toFixed(2)}M tokens/day (${dailyActiveHours}h/day): cheapest path is ${winner}; Cloud GPU breaks even vs API above ${breakEvenDailyTokensCloudVsApi ? (breakEvenDailyTokensCloudVsApi / 1e6).toFixed(2) : "N/A"}M tokens/day` +
          (paybackMonthsVsCloud ? `, and buying local hardware pays back in ${paybackMonthsVsCloud} months gross (${netPaybackMonthsVsCloud} months net of 24m resale value).` : ".")
      }
    };
  }

  root.GPU_RADAR_TCO = GPU_RADAR_TCO;
  root.estimateThroughput = estimateThroughput;
  root.calcThreeWayTCO = calcThreeWayTCO;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { GPU_RADAR_TCO, estimateThroughput, calcThreeWayTCO };
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this);
