/* Auto-generated & verified from HuggingFace config.json parameters (T1.1) */
(function (root) {
  "use strict";

  const GPU_RADAR_MODELS = {
  "schema_version": "3.0",
  "updated_at": "2026-11-29T16:25:00Z",
  "quant_profiles": [
    {
      "key": "fp16",
      "label_zh": "FP16 / BF16 全精度 (2.0 B/param)",
      "label_en": "FP16 / BF16 Full Precision (2.0 B/param)",
      "bytes_per_param": 2.0
    },
    {
      "key": "fp8",
      "label_zh": "FP8 / Q8_0 近无损 (1.05 B/param)",
      "label_en": "FP8 / Q8_0 Near-Lossless (1.05 B/param)",
      "bytes_per_param": 1.05
    },
    {
      "key": "q6_k",
      "label_zh": "GGUF Q6_K 高精度 (0.82 B/param)",
      "label_en": "GGUF Q6_K High Precision (0.82 B/param)",
      "bytes_per_param": 0.82
    },
    {
      "key": "q4_k_m",
      "label_zh": "Q4_K_M / AWQ 4-bit (0.56 B/param)",
      "label_en": "Q4_K_M / AWQ 4-bit (0.56 B/param)",
      "bytes_per_param": 0.56
    },
    {
      "key": "iq3_xs",
      "label_zh": "IQ3_XS 极限压缩 (0.43 B/param)",
      "label_en": "IQ3_XS Extreme Quant (0.43 B/param)",
      "bytes_per_param": 0.43
    },
    {
      "key": "qlora",
      "label_zh": "QLoRA 微调训练 (4-bit 权重 + 优化器状态)",
      "label_en": "QLoRA Fine-Tuning (4-bit + Optimizer)",
      "bytes_per_param": 0.56
    }
  ],
  "models": [
    {
      "id": "deepseek-r1-671b",
      "name": "DeepSeek-R1 (671B MoE)",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-R1",
      "params_total_b": 671.0,
      "params_active_b": 37.0,
      "is_moe": true,
      "num_experts": 256,
      "num_experts_per_tok": 8,
      "arch_type": "mla",
      "num_hidden_layers": 61,
      "hidden_size": 7168,
      "intermediate_size": 18432,
      "moe_intermediate_size": 2048,
      "num_attention_heads": 128,
      "num_key_value_heads": 128,
      "head_dim": 128,
      "kv_lora_rank": 512,
      "qk_rope_head_dim": 64,
      "qk_nope_head_dim": 128,
      "v_head_dim": 128,
      "vocab_size": 129280,
      "max_position_embeddings": 163840,
      "default_ctx": 8192,
      "default_quant": "fp8",
      "native_quant": "fp8",
      "community_ref_vram_gb": {
        "q4_ctx8k": 385.0,
        "fp8_ctx8k": 706.0,
        "ref_source": "unsloth/DeepSeek-R1-GGUF Q4_K_M (376.65 GiB weights) & vLLM/RedHat 8x/16x H100 FP8 docs"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "671B 总参数 / 37B 激活参数，MLA 潜在注意力将 8K 上下文 KV 压至 0.54GB",
      "notes_en": "671B total / 37B active MoE; MLA latent cache compresses 8K KV cache to 0.54 GB"
    },
    {
      "id": "deepseek-v3-0324",
      "name": "DeepSeek-V3-0324 (671B MoE)",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-V3-0324",
      "params_total_b": 671.0,
      "params_active_b": 37.0,
      "is_moe": true,
      "num_experts": 256,
      "num_experts_per_tok": 8,
      "arch_type": "mla",
      "num_hidden_layers": 61,
      "hidden_size": 7168,
      "intermediate_size": 18432,
      "moe_intermediate_size": 2048,
      "num_attention_heads": 128,
      "num_key_value_heads": 128,
      "head_dim": 128,
      "kv_lora_rank": 512,
      "qk_rope_head_dim": 64,
      "qk_nope_head_dim": 128,
      "v_head_dim": 128,
      "vocab_size": 129280,
      "max_position_embeddings": 163840,
      "default_ctx": 8192,
      "default_quant": "fp8",
      "native_quant": "fp8",
      "community_ref_vram_gb": {
        "q4_ctx8k": 385.0,
        "fp8_ctx8k": 706.0,
        "ref_source": "unsloth/DeepSeek-V3-0324-GGUF & DeepSeek-V3 FP8 cluster guide"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "MIT 开源 671B MoE 对话/代码旗舰，原生 FP8 权重 685GB，MLA 架构极省 KV",
      "notes_en": "MIT-licensed 671B MoE flagship; native FP8 weights ~685 GB with MLA KV compression"
    },
    {
      "id": "deepseek-r1-distill-qwen-32b",
      "name": "DeepSeek-R1-Distill-Qwen-32B",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
      "params_total_b": 32.76,
      "params_active_b": 32.76,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 64,
      "hidden_size": 5120,
      "intermediate_size": 27648,
      "num_attention_heads": 40,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 21.8,
        "fp16_ctx8k": 68.5,
        "ref_source": "unsloth/DeepSeek-R1-Distill-Qwen-32B-GGUF (18.49 GiB) & DatabaseMart H100/A100 vLLM (65.5 GB FP16)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "24GB 单卡（RTX 4090/3090）最受欢迎的 32B 推理蒸馏模型",
      "notes_en": "Most popular 32B reasoning distill fitting a single 24 GB GPU at Q4_K_M"
    },
    {
      "id": "deepseek-r1-distill-qwen-14b",
      "name": "DeepSeek-R1-Distill-Qwen-14B",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-R1-Distill-Qwen-14B",
      "params_total_b": 14.77,
      "params_active_b": 14.77,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 48,
      "hidden_size": 5120,
      "intermediate_size": 13824,
      "num_attention_heads": 40,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 10.6,
        "fp16_ctx8k": 31.8,
        "ref_source": "unsloth/DeepSeek-R1-Distill-Qwen-14B-GGUF (8.37 GiB) & DatabaseMart A100/H100 vLLM (29.5 GB FP16)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "16GB T4/24GB RTX 4090 轻快部署，性价比极高的 CoT 推理模型",
      "notes_en": "Fits 16 GB T4 at Q4_K_M and runs ultra-fast FP8 on 24 GB GPUs"
    },
    {
      "id": "deepseek-r1-distill-qwen-7b",
      "name": "DeepSeek-R1-Distill-Qwen-7B",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-R1-Distill-Qwen-7B",
      "params_total_b": 7.62,
      "params_active_b": 7.62,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 28,
      "hidden_size": 3584,
      "intermediate_size": 18944,
      "num_attention_heads": 28,
      "num_key_value_heads": 4,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 5.7,
        "fp16_ctx8k": 16.9,
        "ref_source": "unsloth/DeepSeek-R1-Distill-Qwen-7B-GGUF (4.36 GiB) & DatabaseMart RTX 4090 vLLM (15.2 GB FP16)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "轻量级推理模型，免费 Colab T4 即可 FP8 流畅跑",
      "notes_en": "Lightweight reasoning model; runs comfortably even on free 16 GB T4"
    },
    {
      "id": "deepseek-r1-distill-llama-70b",
      "name": "DeepSeek-R1-Distill-Llama-70B",
      "family": "DeepSeek",
      "category": "llm",
      "hf_repo": "deepseek-ai/DeepSeek-R1-Distill-Llama-70B",
      "params_total_b": 70.55,
      "params_active_b": 70.55,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 80,
      "hidden_size": 8192,
      "intermediate_size": 28672,
      "num_attention_heads": 64,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 128256,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 43.2,
        "fp16_ctx8k": 145.0,
        "ref_source": "unsloth/DeepSeek-R1-Distill-Llama-70B-GGUF (39.60 GiB) & llama.cpp 48GB GPU sizing"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "48GB 单卡（L40S / A6000）或 2×24GB 双卡跑 Q4 70B 推理主力",
      "notes_en": "Runs Q4_K_M on single 48 GB GPU (L40S/A6000) or 2x24 GB GPUs"
    },
    {
      "id": "qwen3-235b-a22b",
      "name": "Qwen3-235B-A22B (MoE)",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-235B-A22B",
      "params_total_b": 235.09,
      "params_active_b": 22.0,
      "is_moe": true,
      "num_experts": 128,
      "num_experts_per_tok": 8,
      "arch_type": "gqa",
      "num_hidden_layers": 94,
      "hidden_size": 4096,
      "intermediate_size": 12288,
      "moe_intermediate_size": 1536,
      "num_attention_heads": 64,
      "num_key_value_heads": 4,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 138.0,
        "fp8_ctx8k": 252.0,
        "ref_source": "unsloth/Qwen3-235B-A22B-GGUF (132.39 GiB Q4_K_M) & Qwen Speed Benchmark (TP=4 FP8)"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "235B 总参数 / 22B 激活，仅 4 个 KV 头，单张 H200 140GB 接近塞下 Q4",
      "notes_en": "235B total / 22B active MoE with only 4 KV heads; Q4 fits on 1x H200 or 2x80 GB"
    },
    {
      "id": "qwen3-32b",
      "name": "Qwen3-32B",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-32B",
      "params_total_b": 32.76,
      "params_active_b": 32.76,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 64,
      "hidden_size": 5120,
      "intermediate_size": 25600,
      "num_attention_heads": 64,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 21.8,
        "fp16_ctx8k": 68.5,
        "ref_source": "Qwen Speed Benchmark (62.7 GB BF16 / 19.1 GB AWQ) & unsloth/Qwen3-32B-GGUF (18.40 GiB)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "24GB 单卡（RTX 4090 / 3090）中文与代码全能首选，32GB RTX 5090 可拉满 32K 上下文",
      "notes_en": "All-rounder 32B dense model for 24 GB GPUs at Q4_K_M; 32 GB RTX 5090 unlocks 32K ctx"
    },
    {
      "id": "qwen3-30b-a3b",
      "name": "Qwen3-30B-A3B (MoE)",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-30B-A3B",
      "params_total_b": 30.53,
      "params_active_b": 3.3,
      "is_moe": true,
      "num_experts": 128,
      "num_experts_per_tok": 8,
      "arch_type": "gqa",
      "num_hidden_layers": 48,
      "hidden_size": 2048,
      "intermediate_size": 6144,
      "moe_intermediate_size": 768,
      "num_attention_heads": 32,
      "num_key_value_heads": 4,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 19.3,
        "fp8_ctx8k": 33.5,
        "fp16_ctx8k": 62.8,
        "ref_source": "Qwen Speed Benchmark (58.5 GB BF16 / 30.3 GB FP8) & unsloth/Qwen3-30B-A3B-GGUF (17.28 GiB)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "30.5B 总参数仅激活 3.3B，RTX 4090/5090 单卡 Q4 生成速度超 130–220 tok/s",
      "notes_en": "30.5B total / 3.3B active MoE; hits 130-220+ tok/s on RTX 4090/5090"
    },
    {
      "id": "qwen3-14b",
      "name": "Qwen3-14B",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-14B",
      "params_total_b": 14.77,
      "params_active_b": 14.77,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 40,
      "hidden_size": 5120,
      "intermediate_size": 17408,
      "num_attention_heads": 40,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 10.6,
        "fp16_ctx8k": 31.5,
        "ref_source": "Qwen Speed Benchmark (28.4 GB BF16 / 9.96 GB AWQ) & unsloth/Qwen3-14B-GGUF (8.38 GiB)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "16GB T4 即可跑 Q4 长上下文，24GB 显卡可跑 FP8 无损",
      "notes_en": "Runs Q4 on 16 GB T4 or near-lossless FP8 on 24 GB RTX 4090/L4"
    },
    {
      "id": "qwen3-8b",
      "name": "Qwen3-8B",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-8B",
      "params_total_b": 8.19,
      "params_active_b": 8.19,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 36,
      "hidden_size": 4096,
      "intermediate_size": 12288,
      "num_attention_heads": 32,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 6.6,
        "fp16_ctx8k": 18.2,
        "ref_source": "Qwen Speed Benchmark (15.9 GB BF16 / 6.18 GB AWQ) & unsloth/Qwen3-8B-GGUF (4.68 GiB)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "高性价比 8B 主力模型，16GB T4 即可跑 FP8 高并发",
      "notes_en": "High-value 8B dense model; runs FP8 cleanly on 16 GB T4"
    },
    {
      "id": "qwen3-4b",
      "name": "Qwen3-4B",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen3-4B",
      "params_total_b": 4.02,
      "params_active_b": 4.02,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 36,
      "hidden_size": 2560,
      "intermediate_size": 9728,
      "num_attention_heads": 32,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 151936,
      "max_position_embeddings": 40960,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 4.2,
        "fp16_ctx8k": 10.0,
        "ref_source": "Qwen Speed Benchmark (7.97 GB BF16 / 2.92 GB AWQ) & unsloth/Qwen3-4B-GGUF (2.33 GiB)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "极速端侧/小卡模型，免费 Colab T4 可全精度 FP16 运行并保留大量 KV",
      "notes_en": "Ultra-fast 4B model; fits full FP16 on 16 GB T4 with ample KV headroom"
    },
    {
      "id": "qwen2.5-72b-instruct",
      "name": "Qwen2.5-72B-Instruct",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen2.5-72B-Instruct",
      "params_total_b": 72.71,
      "params_active_b": 72.71,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 80,
      "hidden_size": 8192,
      "intermediate_size": 29568,
      "num_attention_heads": 64,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 32768,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 46.5,
        "fp16_ctx8k": 149.0,
        "ref_source": "bartowski/Qwen2.5-72B-Instruct-GGUF (44.16 GiB Q4_K_M) & vLLM multi-GPU docs"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "经典 72B 企业级全能模型，48GB 单卡或双卡 RTX 3090/4090 Q4 稳定运行",
      "notes_en": "Classic 72B flagship; fits 48 GB L40S/A6000 or 2x24 GB GPUs at Q4_K_M"
    },
    {
      "id": "qwen2.5-coder-32b",
      "name": "Qwen2.5-Coder-32B-Instruct",
      "family": "Qwen",
      "category": "llm",
      "hf_repo": "Qwen/Qwen2.5-Coder-32B-Instruct",
      "params_total_b": 32.76,
      "params_active_b": 32.76,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 64,
      "hidden_size": 5120,
      "intermediate_size": 27648,
      "num_attention_heads": 40,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 32768,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 21.8,
        "fp16_ctx8k": 68.5,
        "ref_source": "Qwen/Qwen2.5-Coder-32B-Instruct-GGUF (18.49 GiB Q4_K_M) & vLLM docs"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "24GB 单卡（RTX 4090）私有化编程助手最优解之一",
      "notes_en": "Top local coding model for single 24 GB RTX 4090/3090 GPUs"
    },
    {
      "id": "qwen2.5-vl-72b",
      "name": "Qwen2.5-VL-72B-Instruct",
      "family": "Qwen",
      "category": "vlm",
      "hf_repo": "Qwen/Qwen2.5-VL-72B-Instruct",
      "params_total_b": 73.41,
      "params_active_b": 73.41,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 80,
      "hidden_size": 8192,
      "intermediate_size": 29568,
      "num_attention_heads": 64,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 128000,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 47.0,
        "fp16_ctx8k": 151.0,
        "ref_source": "unsloth/Qwen2.5-VL-72B-Instruct-GGUF (44.16 GiB + mmproj) & vLLM VLM docs"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "旗舰多模态文档/OCR/视频理解模型，需 48GB+（推荐 80GB A100/H100 跑长图序列）",
      "notes_en": "Flagship 73.4B vision-language model; requires 48 GB+ (80 GB A100 recommended for high-res)"
    },
    {
      "id": "qwen2.5-vl-7b",
      "name": "Qwen2.5-VL-7B-Instruct",
      "family": "Qwen",
      "category": "vlm",
      "hf_repo": "Qwen/Qwen2.5-VL-7B-Instruct",
      "params_total_b": 8.29,
      "params_active_b": 8.29,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 28,
      "hidden_size": 3584,
      "intermediate_size": 18944,
      "num_attention_heads": 28,
      "num_key_value_heads": 4,
      "head_dim": 128,
      "vocab_size": 152064,
      "max_position_embeddings": 128000,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 6.7,
        "fp16_ctx8k": 18.6,
        "ref_source": "unsloth/Qwen2.5-VL-7B-Instruct-GGUF (4.36 GiB + mmproj) & DatabaseMart RTX 4090 vLLM (16.6 GB FP16)"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "轻量级 OCR/多模态理解，RTX 4090 24GB 可原生 FP16 高并发部署",
      "notes_en": "Lightweight 8.3B VLM; runs full FP16 with vLLM on 24 GB RTX 4090"
    },
    {
      "id": "llama-3.3-70b",
      "name": "Llama-3.3-70B-Instruct",
      "family": "Llama",
      "category": "llm",
      "hf_repo": "meta-llama/Llama-3.3-70B-Instruct",
      "params_total_b": 70.55,
      "params_active_b": 70.55,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 80,
      "hidden_size": 8192,
      "intermediate_size": 28672,
      "num_attention_heads": 64,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 128256,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 43.2,
        "fp16_ctx8k": 145.0,
        "ref_source": "unsloth/Llama-3.3-70B-Instruct-GGUF (39.60 GiB) & VorluxAI / Catharsis sizing guide"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "70B 行业基准模型，80 层 8 KV 头，48GB 卡跑 Q4 留约 5GB 上下文空间",
      "notes_en": "Industry baseline 70B dense GQA model; fits 48 GB GPU at Q4_K_M with ~5 GB headroom"
    },
    {
      "id": "llama-3.1-8b",
      "name": "Llama-3.1-8B-Instruct",
      "family": "Llama",
      "category": "llm",
      "hf_repo": "meta-llama/Llama-3.1-8B-Instruct",
      "params_total_b": 8.03,
      "params_active_b": 8.03,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 32,
      "hidden_size": 4096,
      "intermediate_size": 14336,
      "num_attention_heads": 32,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 128256,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 6.4,
        "fp16_ctx8k": 18.0,
        "ref_source": "lmstudio-community/Meta-Llama-3.1-8B-Instruct-GGUF (4.58 GiB) & Koyeb / mlq.ai docs"
      },
      "recommended_template_id": "unsloth-finetune",
      "notes_zh": "微调/LoRA 与高并发 Benchmark 常青树，16GB 卡即可跑 QLoRA 微调",
      "notes_en": "Benchmark staple for vLLM serving and Unsloth QLoRA fine-tuning on 16 GB+ GPUs"
    },
    {
      "id": "llama-3.1-405b",
      "name": "Llama-3.1-405B-Instruct",
      "family": "Llama",
      "category": "llm",
      "hf_repo": "meta-llama/Llama-3.1-405B-Instruct",
      "params_total_b": 405.85,
      "params_active_b": 405.85,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 126,
      "hidden_size": 16384,
      "intermediate_size": 53248,
      "num_attention_heads": 128,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 128256,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "fp8",
      "community_ref_vram_gb": {
        "q4_ctx8k": 235.0,
        "fp8_ctx8k": 435.0,
        "fp16_ctx8k": 820.0,
        "ref_source": "RedHatAI/Meta-Llama-3.1-405B-Instruct-FP8 & mlq.ai Llama 3.1 config derivation"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "405B 稠密超大模型，FP8 需 8×80GB H100/A100 或 4×140GB H200，Q4 需 4×80GB",
      "notes_en": "405B dense giant; FP8 requires 8x80 GB H100/A100 or 4x140 GB H200"
    },
    {
      "id": "llama-4-scout-17b-16e",
      "name": "Llama-4-Scout-17B-16E",
      "family": "Llama",
      "category": "vlm",
      "hf_repo": "meta-llama/Llama-4-Scout-17B-16E-Instruct",
      "params_total_b": 108.64,
      "params_active_b": 17.0,
      "is_moe": true,
      "num_experts": 16,
      "num_experts_per_tok": 1,
      "arch_type": "gqa",
      "num_hidden_layers": 48,
      "hidden_size": 5120,
      "intermediate_size": 8192,
      "moe_intermediate_size": 16384,
      "num_attention_heads": 40,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 202048,
      "max_position_embeddings": 10485760,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 66.5,
        "fp8_ctx8k": 118.0,
        "ref_source": "unsloth/Llama-4-Scout-17B-16E-Instruct-GGUF (60.87 GiB) & llamabuilds.ai (~70 GB @ 8K)"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "108.6B 总参数 / 17B 激活 MoE 原生多模态，单张 80GB A100/H100 可跑 Q4",
      "notes_en": "109B total / 17B active MoE multimodal; Q4 fits on a single 80 GB A100/H100"
    },
    {
      "id": "gemma-3-27b",
      "name": "Gemma-3-27B-IT",
      "family": "Gemma",
      "category": "vlm",
      "hf_repo": "google/gemma-3-27b-it",
      "params_total_b": 27.43,
      "params_active_b": 27.43,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 62,
      "hidden_size": 5376,
      "intermediate_size": 21504,
      "num_attention_heads": 32,
      "num_key_value_heads": 16,
      "head_dim": 128,
      "vocab_size": 262208,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 19.5,
        "fp16_ctx8k": 59.5,
        "ref_source": "unsloth/gemma-3-27b-it-GGUF (15.41 GiB) & llamabuilds.ai / Netray Gemma-3 sizing"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "16 个 KV 头比同级 Qwen3-32B KV 更大，24GB 显卡跑 Q4 8K-16K 上下文很稳",
      "notes_en": "Multimodal 27.4B with 16 KV heads; runs comfortably on 24 GB GPUs at Q4_K_M"
    },
    {
      "id": "gemma-3-12b",
      "name": "Gemma-3-12B-IT",
      "family": "Gemma",
      "category": "vlm",
      "hf_repo": "google/gemma-3-12b-it",
      "params_total_b": 12.19,
      "params_active_b": 12.19,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 48,
      "hidden_size": 3840,
      "intermediate_size": 15360,
      "num_attention_heads": 16,
      "num_key_value_heads": 8,
      "head_dim": 256,
      "vocab_size": 262208,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 11.2,
        "fp16_ctx8k": 28.8,
        "ref_source": "unsloth/gemma-3-12b-it-GGUF (6.80 GiB) & Gemma-3 config head_dim=256"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "注意 head_dim=256（常见模型的 2 倍），16GB T4 可跑 Q4，24GB 显卡适合长上下文",
      "notes_en": "Notable head_dim=256 doubles KV per head; fits 16 GB T4 at Q4_K_M"
    },
    {
      "id": "mistral-small-3.1-24b",
      "name": "Mistral-Small-3.1-24B",
      "family": "Mistral",
      "category": "vlm",
      "hf_repo": "mistralai/Mistral-Small-3.1-24B-Instruct-2503",
      "params_total_b": 24.01,
      "params_active_b": 24.01,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 40,
      "hidden_size": 5120,
      "intermediate_size": 32768,
      "num_attention_heads": 32,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 131072,
      "max_position_embeddings": 131072,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "vision_overhead_gb": 0.6,
      "community_ref_vram_gb": {
        "q4_ctx8k": 15.8,
        "fp16_ctx8k": 50.5,
        "ref_source": "unsloth/Mistral-Small-3.1-24B-Instruct-2503-GGUF (13.35 GiB) & Intecca 16GB tier"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "24B 仅 40 层，KV 占用极低，16GB 卡极限可塞下 Q4，24GB RTX 4090 极宽裕",
      "notes_en": "Only 40 layers keeps KV lean; fits 16 GB T4 at Q4_K_M and flies on 24 GB GPUs"
    },
    {
      "id": "mixtral-8x7b",
      "name": "Mixtral-8x7B-Instruct",
      "family": "Mistral",
      "category": "llm",
      "hf_repo": "mistralai/Mixtral-8x7B-Instruct-v0.1",
      "params_total_b": 46.7,
      "params_active_b": 12.9,
      "is_moe": true,
      "num_experts": 8,
      "num_experts_per_tok": 2,
      "arch_type": "gqa",
      "num_hidden_layers": 32,
      "hidden_size": 4096,
      "intermediate_size": 14336,
      "num_attention_heads": 32,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 32000,
      "max_position_embeddings": 32768,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 28.0,
        "fp16_ctx8k": 95.5,
        "ref_source": "TheBloke/Mixtral-8x7B-Instruct-v0.1-GGUF (24.63 GiB) & vLLM MoE docs"
      },
      "recommended_template_id": "vllm-openai",
      "notes_zh": "46.7B 总参数 / 12.9B 激活，Q4 约 28GB 恰好适配 32GB RTX 5090 或 48GB 卡",
      "notes_en": "46.7B total / 12.9B active MoE; ~28 GB Q4 fits 32 GB RTX 5090 or 48 GB GPUs"
    },
    {
      "id": "phi-4-14b",
      "name": "Phi-4 (14B)",
      "family": "Microsoft",
      "category": "llm",
      "hf_repo": "microsoft/phi-4",
      "params_total_b": 14.66,
      "params_active_b": 14.66,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 40,
      "hidden_size": 5120,
      "intermediate_size": 17920,
      "num_attention_heads": 40,
      "num_key_value_heads": 10,
      "head_dim": 128,
      "vocab_size": 100352,
      "max_position_embeddings": 16384,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 10.6,
        "fp16_ctx8k": 31.8,
        "ref_source": "unsloth/phi-4-GGUF (8.28 GiB) & Intecca 12GB-16GB tier"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "微软 14.66B 高密度数学与逻辑推理模型，16GB T4 即可运行 Q4",
      "notes_en": "Compact 14.66B reasoning powerhouse; runs cleanly on 16 GB T4 at Q4_K_M"
    },
    {
      "id": "glm-4-32b",
      "name": "GLM-4-32B-0414",
      "family": "GLM",
      "category": "llm",
      "hf_repo": "zai-org/GLM-4-32B-0414",
      "params_total_b": 32.57,
      "params_active_b": 32.57,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 61,
      "hidden_size": 6144,
      "intermediate_size": 23040,
      "num_attention_heads": 48,
      "num_key_value_heads": 2,
      "head_dim": 128,
      "vocab_size": 151552,
      "max_position_embeddings": 32768,
      "default_ctx": 8192,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx8k": 19.8,
        "fp16_ctx8k": 66.5,
        "ref_source": "unsloth/GLM-4-32B-0414-GGUF (18.33 GiB) & config.json num_key_value_heads=2"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "仅 2 个 KV 头（极致 GQA），8K 上下文 KV 仅占 0.48GB，24GB 卡轻松开 32K 上下文",
      "notes_en": "Ultra-lean 2 KV heads (0.48 GB KV at 8K); 24 GB GPU fits full 32K ctx at Q4_K_M"
    },
    {
      "id": "yi-1.5-34b",
      "name": "Yi-1.5-34B-Chat",
      "family": "Yi",
      "category": "llm",
      "hf_repo": "01-ai/Yi-1.5-34B-Chat",
      "params_total_b": 34.39,
      "params_active_b": 34.39,
      "is_moe": false,
      "arch_type": "gqa",
      "num_hidden_layers": 60,
      "hidden_size": 7168,
      "intermediate_size": 20480,
      "num_attention_heads": 56,
      "num_key_value_heads": 8,
      "head_dim": 128,
      "vocab_size": 64000,
      "max_position_embeddings": 4096,
      "default_ctx": 4096,
      "default_quant": "q4_k_m",
      "community_ref_vram_gb": {
        "q4_ctx4k": 21.2,
        "fp16_ctx4k": 70.6,
        "ref_source": "lmstudio-community/Yi-1.5-34B-Chat-GGUF (19.24 GiB Q4_K_M)"
      },
      "recommended_template_id": "ollama-webui",
      "notes_zh": "零一万物 34.4B 经典双语模型，Q4 在 24GB 显卡上可跑 4K–8K 上下文",
      "notes_en": "Bilingual 34.4B dense model; runs at Q4_K_M on 24 GB GPUs"
    },
    {
      "id": "flux-1-dev",
      "name": "FLUX.1-dev (12B DiT + T5-XXL)",
      "family": "Black Forest Labs",
      "category": "diffusion",
      "hf_repo": "black-forest-labs/FLUX.1-dev",
      "params_total_b": 16.87,
      "params_dit_b": 11.9,
      "params_text_encoder_b": 4.88,
      "params_vae_b": 0.084,
      "params_active_b": 11.9,
      "is_moe": false,
      "arch_type": "flux_mmdit",
      "num_hidden_layers": 57,
      "hidden_size": 3072,
      "num_attention_heads": 24,
      "num_key_value_heads": 24,
      "head_dim": 128,
      "default_resolution": "1024x1024",
      "default_frames": 1,
      "max_position_embeddings": 512,
      "default_ctx": 512,
      "default_quant": "fp8",
      "community_ref_vram_gb": {
        "q4_default": 11.4,
        "fp8_default": 18.7,
        "fp16_default": 30.8,
        "ref_source": "black-forest-labs/FLUX.1-dev (11.9B DiT), wangkanai/flux-dev-fp8 & ComfyUI 1024x1024 peak VRAM"
      },
      "recommended_template_id": "comfyui-flux",
      "notes_zh": "11.9B MMDiT + 4.76B T5-XXL + CLIP/VAE，FP8 模式约 18.5GB 完美适配 24GB RTX 4090",
      "notes_en": "11.9B MMDiT + T5-XXL + CLIP/VAE; FP8 mode uses ~18.5 GB, ideal for 24 GB RTX 4090"
    },
    {
      "id": "wan2.1-t2v-14b",
      "name": "Wan2.1-T2V-14B (Video)",
      "family": "Wan-AI",
      "category": "video",
      "hf_repo": "Wan-AI/Wan2.1-T2V-14B",
      "params_total_b": 14.29,
      "params_dit_b": 14.29,
      "params_text_encoder_b": 5.68,
      "params_vae_b": 0.51,
      "params_active_b": 14.29,
      "is_moe": false,
      "arch_type": "wan_dit",
      "num_hidden_layers": 40,
      "hidden_size": 5120,
      "intermediate_size": 13824,
      "num_attention_heads": 40,
      "num_key_value_heads": 40,
      "head_dim": 128,
      "default_resolution": "832x480",
      "default_frames": 81,
      "max_position_embeddings": 32760,
      "default_ctx": 32760,
      "default_quant": "fp16",
      "community_ref_vram_gb": {
        "q4_480p": 16.0,
        "fp16_480p": 43.3,
        "fp16_720p": 66.0,
        "ref_source": "Wan-AI/Wan2.1-T2V-14B config (dim=5120, L=40) & Spheron Wan2.1 480p/720p benchmarks"
      },
      "recommended_template_id": "wan-video",
      "notes_zh": "14.3B 视频 DiT（umT5 按需卸载）；480p 5秒 BF16 需 ~43GB（L40S/A6000），720p 需 80GB H100",
      "notes_en": "14.3B Video DiT (umT5 offloaded); 480p 5s BF16 needs ~43 GB (L40S), 720p needs 80 GB H100"
    },
    {
      "id": "wan2.1-t2v-1.3b",
      "name": "Wan2.1-T2V-1.3B (Video)",
      "family": "Wan-AI",
      "category": "video",
      "hf_repo": "Wan-AI/Wan2.1-T2V-1.3B",
      "params_total_b": 1.42,
      "params_dit_b": 1.42,
      "params_text_encoder_b": 5.68,
      "params_vae_b": 0.51,
      "params_active_b": 1.42,
      "is_moe": false,
      "arch_type": "wan_dit",
      "num_hidden_layers": 30,
      "hidden_size": 1536,
      "intermediate_size": 8960,
      "num_attention_heads": 12,
      "num_key_value_heads": 12,
      "head_dim": 128,
      "default_resolution": "832x480",
      "default_frames": 81,
      "max_position_embeddings": 32760,
      "default_ctx": 32760,
      "default_quant": "fp16",
      "community_ref_vram_gb": {
        "fp16_480p": 8.19,
        "ref_source": "Wan-AI/Wan2.1-T2V-1.3B official README ('requires only 8.19 GB VRAM')"
      },
      "recommended_template_id": "wan-video",
      "notes_zh": "官方实测 480p 5秒仅需 8.19 GB 显存（RTX 3090/4090/T4 均可流畅出视频）",
      "notes_en": "Official spec: 8.19 GB VRAM for 480p 5s video generation on consumer GPUs"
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
    q6: 0.82,
    q4_k_m: 0.56,
    q4: 0.56,
    awq: 0.56,
    gptq: 0.56,
    int4: 0.56,
    nf4: 0.56,
    iq3_xs: 0.43,
    q3_k_m: 0.46,
    qlora: 0.56
  };

  const RECOMMENDED_VRAM_TIERS = [16, 24, 32, 48, 80, 96, 140, 160, 192, 256, 320, 384, 512, 640, 1120, 1400];

  function normalizeQuantKey(raw) {
    const k = String(raw || "q4_k_m").toLowerCase().trim();
    if (k === "bf16" || k === "fp16") return "fp16";
    if (k === "fp8" || k === "q8_0" || k === "q8" || k === "int8") return "fp8";
    if (k === "q6_k" || k === "q6") return "q6_k";
    if (k === "iq3_xs" || k === "iq3" || k === "q3") return "iq3_xs";
    if (k === "qlora") return "qlora";
    if (k === "awq" || k === "gptq" || k === "int4" || k === "nf4" || k === "q4" || k === "q4_k_m") return "q4_k_m";
    return QUANT_BPP_MAP[k] ? k : "q4_k_m";
  }

  function resolveModel(modelOrId) {
    if (!modelOrId) return null;
    if (typeof modelOrId === "object") return modelOrId;
    const idStr = String(modelOrId).toLowerCase().trim();
    const list = GPU_RADAR_MODELS.models || [];
    return (
      list.find((m) => m.id.toLowerCase() === idStr) ||
      list.find((m) => m.name.toLowerCase() === idStr) ||
      null
    );
  }

  function parseResolution(resStr) {
    const s = String(resStr || "").toLowerCase().trim();
    if (s === "720p") return { width: 1280, height: 720 };
    if (s === "480p") return { width: 832, height: 480 };
    if (s === "1080p") return { width: 1920, height: 1080 };
    const m = s.match(/(\d+)\s*[x*]\s*(\d+)/);
    if (m) return { width: Number(m[1]), height: Number(m[2]) };
    return null;
  }

  function round2(v) {
    return Math.round((Number(v) || 0) * 100) / 100;
  }

  function recommendVramTier(totalGb) {
    for (let i = 0; i < RECOMMENDED_VRAM_TIERS.length; i++) {
      if (totalGb <= RECOMMENDED_VRAM_TIERS[i] * 0.96) {
        return RECOMMENDED_VRAM_TIERS[i];
      }
    }
    return Math.ceil(totalGb / 80) * 80;
  }

  /**
   * Exact VRAM calculation from HuggingFace config.json architectural parameters.
   * Supports both:
   *   calcExactVRAM(modelOrId, { quant, context, batchSize, kvQuantBits, gpuCount, resolution, frames })
   *   calcExactVRAM(modelOrId, quantKey, contextTokens, batchSize, kvQuantBits, gpuCount)
   */
  function calcExactVRAM(modelOrId, optsOrQuant, ctxArg, batchArg, kvBitsArg, gpuCountArg) {
    const model = resolveModel(modelOrId);
    if (!model) {
      throw new Error("Unknown model: " + String(modelOrId));
    }

    let opts = {};
    if (typeof optsOrQuant === "string") {
      opts = {
        quant: optsOrQuant,
        context: ctxArg,
        batchSize: batchArg,
        kvQuantBits: kvBitsArg,
        gpuCount: gpuCountArg
      };
    } else if (optsOrQuant && typeof optsOrQuant === "object") {
      opts = optsOrQuant;
    }

    for (const key of ["batchSize", "batch", "gpuCount", "context", "contextTokens", "kvQuantBits", "frames"]) {
      if (opts[key] != null && (!Number.isFinite(Number(opts[key])) || Number(opts[key]) <= 0 || !Number.isInteger(Number(opts[key])))) throw new Error("Invalid " + key);
    }
    const quantRaw = opts.quant || opts.quantKey || opts.precision || model.default_quant || "q4_k_m";
    const quantKey = normalizeQuantKey(quantRaw);
    const isQlora = quantKey === "qlora";
    const bpp = QUANT_BPP_MAP[quantKey] || 0.56;

    const batchSize = Math.max(1, Number(opts.batchSize || opts.batch || 1));
    const kvQuantBits = Number(opts.kvQuantBits || opts.kvBits || 16);
    const bytesPerKv = kvQuantBits / 8;
    const gpuCount = Math.max(1, Number(opts.gpuCount || 1));

    const GIB = 1024 * 1024 * 1024;
    let weightsGb = 0;
    let kvCacheGb = 0;
    let activationGb = 0;
    let cudaContextGb = 0.8;
    let multiGpuOverheadGb = 0;
    let formulaUsed = "";

    if (model.arch_type === "flux_mmdit") {
      // FLUX.1-dev: 11.9B DiT + T5-XXL + CLIP-L + VAE
      const ditB = model.params_dit_b || 11.9;
      const encB = model.params_text_encoder_b || 4.88;
      const vaeGb = 0.42; // CLIP-L + AutoencoderKL BF16
      const ditBpp = quantKey === "fp16" ? 2.0 : quantKey === "fp8" ? 1.0 : quantKey === "q6_k" ? 0.82 : bpp;
      const encBpp = quantKey === "fp16" ? 1.0 : quantKey === "fp8" ? 0.97 : bpp; // T5-XXL FP8 in standard ComfyUI/Diffusers FP16/FP8 pipelines
      weightsGb = ditB * ditBpp + encB * encBpp + vaeGb;
      if (isQlora) {
        weightsGb += 3.2; // LoRA adapter + AdamW 8-bit optimizer state for DiT training
      }

      const res = parseResolution(opts.resolution || model.default_resolution) || { width: 1024, height: 1024 };
      const latentTokens = Math.max(1024, (res.width / 16) * (res.height / 16));
      const dim = model.hidden_size || 3072;
      const actScale = quantKey === "fp16" ? 1.0 : quantKey === "fp8" ? 0.78 : 0.55;
      kvCacheGb = ((latentTokens * dim * 2) / GIB) * 43 * actScale * batchSize * (isQlora ? 2.6 : 1.0);
      activationGb = 0;
      formulaUsed = "diffusion_mmdit_components";
    } else if (model.arch_type === "wan_dit") {
      // Wan 2.1 Video DiT: DiT weights + VAE + spatiotemporal 3D attention activation footprint
      const ditB = model.params_dit_b || model.params_total_b || 14.29;
      const vaeGb = model.params_vae_b || 0.51;
      const offloadT5 = opts.offloadTextEncoder !== false; // Official Wan2.1 offloads umT5-XXL after prompt encoding by default
      const t5Gb = offloadT5 ? 0 : (model.params_text_encoder_b || 5.68) * (quantKey === "fp16" ? 2.0 : 1.0);
      weightsGb = ditB * bpp + vaeGb + t5Gb;
      if (isQlora) {
        weightsGb += Math.max(1.5, ditB * 0.25);
      }

      const res = parseResolution(opts.resolution || model.default_resolution) || { width: 832, height: 480 };
      const frames = Math.max(1, Number(opts.frames || model.default_frames || 81));
      const latentT = Math.ceil(frames / 4);
      const latentH = Math.ceil(res.height / 16);
      const latentW = Math.ceil(res.width / 16);
      const spTokens = latentT * latentH * latentW;
      const dim = model.hidden_size || 5120;
      const actScale = quantKey === "fp16" ? 1.0 : quantKey === "fp8" ? 0.78 : 0.55;
      kvCacheGb = ((spTokens * dim * 2) / GIB) * 43 * actScale * batchSize * (isQlora ? 2.2 : 1.0);
      activationGb = 0;
      formulaUsed = "video_spatiotemporal_dit";
    } else {
      // LLM / VLM exact config.json KV + weights engine
      const paramsB = Number(model.params_total_b) || 7.0;
      weightsGb = paramsB * bpp;

      const ctx = Math.max(128, Number(opts.context || opts.contextTokens || opts.ctx || model.default_ctx || 8192));
      const layers = Number(model.num_hidden_layers) || 32;
      const hiddenSize = Number(model.hidden_size) || 4096;

      if (model.arch_type === "mla") {
        // DeepSeek MLA latent cache: layers * (kv_lora_rank + qk_rope_head_dim) * bytes_per_kv * ctx * batch / 1024^3
        const kvLoraRank = Number(model.kv_lora_rank) || 512;
        const qkRopeHeadDim = Number(model.qk_rope_head_dim) || 64;
        kvCacheGb = (layers * (kvLoraRank + qkRopeHeadDim) * bytesPerKv * ctx * batchSize) / GIB;
        formulaUsed = "deepseek_mla";
      } else {
        // Standard MHA / GQA: 2 * layers * kv_heads * head_dim * bytes_per_kv * ctx * batch / 1024^3
        const kvHeads = Number(model.num_key_value_heads) || Number(model.num_attention_heads) || 8;
        const headDim = Number(model.head_dim) || Math.floor(hiddenSize / (Number(model.num_attention_heads) || 32)) || 128;
        kvCacheGb = (2 * layers * kvHeads * headDim * bytesPerKv * ctx * batchSize) / GIB;
        formulaUsed = "gqa";
      }

      // Runtime activation buffer capped by vLLM PagedAttention chunked prefill schedule
      const rawActGb = ((hiddenSize * ctx * batchSize * 2) / GIB) * 1.5;
      activationGb = Math.min(2.4, rawActGb);

      if (model.category === "vlm") {
        activationGb += Number(model.vision_overhead_gb || 0.6);
      }

      if (isQlora) {
        // QLoRA: trainable LoRA adapters (~2% params FP16) + AdamW optimizer states + gradient activation memory
        const qloraExtra = Math.max(2.2, paramsB * 0.14 + Math.min(8.0, (hiddenSize * Math.min(ctx, 16384) * batchSize * 4) / GIB * 6));
        activationGb += qloraExtra;
        formulaUsed += "+qlora";
      }
    }

    const baseSubtotal = weightsGb + kvCacheGb + cudaContextGb + activationGb;
    if (gpuCount > 1) {
      // Multi-GPU NCCL tensor-parallel ring buffers & per-rank CUDA context overhead (~6% TP overhead + 0.4GB per extra rank)
      multiGpuOverheadGb = baseSubtotal * 0.06 + (gpuCount - 1) * 0.4;
    }

    const overheadGb = cudaContextGb + activationGb + multiGpuOverheadGb;
    const totalGb = weightsGb + kvCacheGb + overheadGb;
    const perGpuGb = totalGb / gpuCount;
    const recommendedVramGb = recommendVramTier(totalGb);

    return {
      model_id: model.id,
      model_name: model.name,
      arch_type: model.arch_type,
      formula: formulaUsed,
      quant_key: quantKey,
      gpu_count: gpuCount,
      weights_gb: round2(weightsGb),
      kv_cache_gb: round2(kvCacheGb),
      overhead_gb: round2(overheadGb),
      total_gb: round2(totalGb),
      per_gpu_gb: round2(perGpuGb),
      recommended_vram_gb: recommendedVramGb
    };
  }

  root.GPU_RADAR_MODELS = GPU_RADAR_MODELS;
  root.calcExactVRAM = calcExactVRAM;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { GPU_RADAR_MODELS, calcExactVRAM };
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this);
