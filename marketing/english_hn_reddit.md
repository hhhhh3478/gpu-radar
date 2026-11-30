# English Launch Drafts: Hacker News (`Show HN`) & Reddit (`r/LocalLLaMA`)

> **Community Rules Reminder**:
> - **Hacker News**: Avoid superlatives, marketing hype, or clickbait. Be blunt about limitations, explain the math and architecture, and openly state affiliate links.
> - **r/LocalLLaMA**: Explicitly disclose affiliate/referral parameters in the post body (and mark non-affiliate providers like Lambda/Colab/AutoDL clearly). Focus on exact `config.json` VRAM math (GQA vs DeepSeek MLA), Roofline throughput, and real rent-vs-API-vs-buy TCO break-evens.

---

## 1. Hacker News (`Show HN`) Post

**Title**:
`Show HN: GPU Radar – Open-data cloud GPU tracker, config.json VRAM math, and Rent vs. API vs. Buy TCO`

**URL**:
`https://<your-domain-or-pages-url>/`

**First Comment (Author Follow-up — post immediately after submitting)**:

Hi HN! I built GPU Radar as a zero-backend static web app (`HTML` + vanilla `JS`, automated daily via GitHub Actions) to scratch three itches I kept running into when spinning up cloud GPUs for LLM serving and LoRA fine-tuning:

1. **Most VRAM calculators use `params * 0.5 * 1.2`, which breaks at 32k context**:
   I pulled actual `config.json` fields (`num_hidden_layers`, `num_key_value_heads`, `head_dim`, `hidden_size`) for 30 open models (Qwen3, DeepSeek-R1/V3, Llama-3.3, Gemma, Mistral, FLUX.1, Wan 2.1).
   - For standard GQA models, KV cache scales as `2 * L * n_kv * head_dim * (kv_bits/8) * ctx * batch`.
   - For DeepSeek MLA models (V3 / R1), it uses compressed latent dimensions (`kv_lora_rank=512, qk_rope_head_dim=64`) instead of inflating KV cache across 128 attention heads.
   - Quantized weights include realistic group-size metadata overhead (e.g., `0.56 B/param` for AWQ/Q4_K_M rather than `0.50`).

2. **Real daily price snapshots instead of fake "90-day charts"**:
   A GitHub Action queries Vast.ai's live marketplace API (filtering `reliability >= 0.98`) and RunPod's live pricing daily, records min / P25 / median / on-demand rates, and archives `data/history/YYYY-MM-DD.json`. There is zero synthetic historical data—the chart explicitly tells you how many real days have been collected so far. I also included Mainland China's AutoDL as an honest reference-only benchmark (`is_reference_only: true`, no referral).

3. **Rent vs. API vs. Buy Hardware TCO calculator**:
   Keeping a $0.45/hr RTX 4090 running 24/7 for casual chat costs >$1,000 per million tokens if you only generate 30k tokens/day. The TCO tab lets you plug in daily token volume and active hours to find the exact break-even point between DeepSeek/Qwen/OpenRouter APIs, hourly GPU pods, and buying a 2×3090 / 2×4090 / Mac Studio rig (factoring 24-month depreciation + kWh power draw).

**Transparency / Limitations**:
- No cookies, no tracking banners, no backend database.
- Outbound links to Vast.ai, RunPod, DigitalOcean, and Vultr include partner referral parameters (some give new users $5–$200 credits) to help cover domain/maintenance time; Lambda, GCP, Colab, and AutoDL are pure non-affiliate links.
- Throughput `tokens/s` numbers are anchored to published vLLM / llama.cpp benchmarks and memory-bandwidth Roofline sanity checks, not private synthetic claims.

Would love feedback on the `config.json` VRAM overhead model (especially multi-GPU NCCL buffers and PagedAttention headroom) or any models you want added!

---

## 2. Reddit (`r/LocalLLaMA`) Deep-Dive Post

**Title**:
`I got tired of "params * 0.5 * 1.2" VRAM calculators causing OOMs, so I built an open-data config.json VRAM + Rent vs. API vs. Buy TCO tool (with daily Vast/RunPod tracking)`

**Flair**: `Resources` or `Discussion`

**Body**:

> **Full Disclosure**: This is an open-source, zero-backend static tool I built. Some outbound links to Vast.ai, RunPod, DigitalOcean, and Vultr use my referral codes (which unlock $5–$200 signup credits on RunPod/DO at no cost to you). Lambda Labs, Google Colab, and the AutoDL reference benchmark have zero affiliate links. No cookies or tracking scripts are forced on you.

Every time I wanted to spin up a cloud pod for **Qwen3-32B**, **DeepSeek-R1**, or **Wan 2.1**, I hit the same annoying wall: generic VRAM calculators told me a 16GB GPU was enough for a 32B Q4 model, or gave wild numbers for DeepSeek-V3 because they didn't account for MLA vs. GQA KV cache.

So I put together **GPU Radar v3.0** ([Live Tool](https://<your-domain-or-pages-url>/) | [GitHub Repo](https://github.com/<your-username>/gpu-price-radar)) with four parts that might be useful to folks here:

### 1. Exact `config.json` VRAM Breakdown (Weights + KV Cache + Overhead)
Instead of a magic `1.2x` multiplier, it pulls real HuggingFace `config.json` architecture parameters for 30 models and breaks down the memory bar into three segments:
- **Weights**: Accounts for quantization metadata overhead (`2.0 B` FP16, `1.05 B` FP8/Q8, `0.82 B` Q6_K, `0.56 B` AWQ/GPTQ/Q4_K_M). And yes, for MoE models like `Qwen3-30B-A3B` or `Mixtral-8x22B`, it uses `params_total_b`, not `params_active_b`.
- **KV Cache**:
  - Standard GQA/MHA: `2 * num_hidden_layers * num_key_value_heads * head_dim * (kv_bits / 8) * context * batch`
  - DeepSeek MLA (`DeepSeek-V3`, `DeepSeek-R1`): Uses `num_hidden_layers * (512 + 64) * (kv_bits / 8) * context * batch` so 32k–64k context math isn't overstated by 5x.
- **Runtime / CUDA Context / Multi-GPU Overhead**: Base `0.8 GB` CUDA context + activation buffer + `+6%` per GPU when tensor-parallelism spans multiple cards.

### 2. When Does Renting a GPU Actually Beat Calling an API (or Buying 2× 3090s)?
We ran the math across 10 GPUs (`T4`, `L4`, `3090`, `4090`, `5090`, `A6000/A40`, `L40S`, `A100 80G`, `H100 80G`, `H200`) using realistic vLLM single/batched `tokens/s` numbers:
- **Casual interactive use (~50k tokens/day)**: Leaving a `$0.40/hr` RTX 4090 pod running 24/7 costs ~$9.60/day = **~$192 per 1M tokens**. Calling DeepSeek/Qwen APIs is literally 200x cheaper.
- **Batch / Agent workloads (~5M+ tokens/day at 8–16 concurrency)**: A single RTX 4090 running `Qwen3-32B-AWQ` in vLLM pushes ~300–350 tok/s combined (~1.1M+ tokens/hr). At `$0.40/hr`, your effective cost drops to **~$0.36 per 1M output tokens** with full privacy and zero rate limits.
- **Buying vs. Renting**: A `$2,200` used dual-3090 rig or `$5,250` dual-4090 workstation (amortized over 24 months minus ~55% resale value + `$0.09/kWh` power) only breaks even if you saturate it **~4.5–5+ hours every single day**. If you only experiment 1–2 hours a day, renting on-demand/spot saves 60–75%.

### 3. Live Market Tracker + Honest Historical Snapshots
A daily GitHub Action pulls live Vast.ai bundles (filtering `reliability >= 98%`) and RunPod rates, logs min / P25 / median / on-demand bands, and appends daily snapshots to `data/history/YYYY-MM-DD.json`. No fake backfilled 90-day curves—day 1 starts honestly at 1 snapshot.

### 4. Ready-to-Paste Docker & Launch Templates
Includes tested Docker images, port mappings, disk minimums (so people stop hitting `no space left on device` on 20GB default Vast disks), and common fixes (`NCCL_P2P_DISABLE=1` for dual-4090 vLLM, `HF_HUB_ENABLE_HF_TRANSFER=1`, and Stop vs. Terminate storage billing warnings) for:
- `Ollama + Open WebUI` (`ghcr.io/open-webui/open-webui:ollama`)
- `ComfyUI + FLUX.1-dev` (`yanwk/comfyui-boot:cu124-megapak`)
- `vLLM OpenAI API` (`vllm/vllm-openai:latest`)
- `Unsloth + JupyterLab` (`unsloth/unsloth:latest`)
- `Wan 2.1 T2V/I2V`

If anyone spots an inaccurate `tokens/s` benchmark for a specific GPU + quantization combo, or wants another model's `config.json` added, drop a comment or open a PR!
