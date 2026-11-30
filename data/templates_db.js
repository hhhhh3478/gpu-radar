/**
 * ============================================================================
 * 🚀 GPU Radar v3.0 — 部署指引（模板待核验）模板库与中文出海算力指南
 * (data/templates_db.js — 从 data/templates_db.json 同步生成)
 * ============================================================================
 * 暴露全局对象：
 * - window.GPU_RADAR_TEMPLATES : 5 大部署指引（模板待核验）实战模板数组
 * - window.GPU_RADAR_CN_GUIDE  : 中文开发者跨境算力指南（支付矩阵/AutoDL对照/网络排坑）
 */
(function (root) {
  "use strict";

  var TEMPLATES = [
    {
      id: "ollama-webui",
      title_zh: "Ollama + Open WebUI（5分钟私有部署 DeepSeek-R1 / Qwen3 对话工作台）",
      title_en: "Ollama + Open WebUI (5-Min Private DeepSeek-R1 / Qwen3 Chat Workspace)",
      subtitle_zh: "自带类似 ChatGPT 的网页对话界面、对话历史持久化与本地知识库 RAG，开箱即用无需写一行推理代码。",
      subtitle_en: "Turnkey ChatGPT-style web workspace with conversation history, RAG document upload, and zero inference boilerplate.",
      category: "llm_chat",
      docker_image: "ghcr.io/open-webui/open-webui:ollama",
      ports: [
        { port: 8080, protocol: "http", service: "Open WebUI" },
        { port: 11434, protocol: "http", service: "Ollama API" }
      ],
      disk_gb: 60,
      min_vram_gb: 16,
      recommended_gpu_ids: ["rtx-4090", "rtx-3090", "l4-24g", "a6000-48g"],
      est_setup_saved_hours: 1.5,
      vast_template_hash: "5d2c8df8e0d0ab7d1a7a3ed0f9105637",
      vast_launch_url: "https://cloud.vast.ai/?template_id=5d2c8df8e0d0ab7d1a7a3ed0f9105637&ref_id=YOUR_VAST_ID",
      runpod_template_id: "runpod-torch-v240",
      runpod_launch_url: "https://runpod.io/console/deploy?template=runpod-torch-v240&ref=YOUR_RUNPOD_ID",
      env_vars: {
        OLLAMA_HOST: "0.0.0.0:11434",
        OLLAMA_MODELS: "/workspace/ollama/models",
        OLLAMA_KEEP_ALIVE: "24h",
        WEBUI_AUTH: "True",
        HF_ENDPOINT: "https://hf-mirror.com"
      },
      quick_cmd:
        "export OLLAMA_MODELS=/workspace/ollama/models OLLAMA_HOST=0.0.0.0:11434\n# 拉取并运行 Qwen3-32B (Q4_K_M 约占 20GB 显存) 或 DeepSeek-R1-Distill-Qwen-32B\nollama run qwen3:32b\n# 若单独使用官方聚合镜像启动 Open WebUI + Ollama：\ndocker run -d --gpus all -p 8080:8080 -p 11434:11434 -v /workspace/ollama:/root/.ollama -v /workspace/open-webui:/app/backend/data --name open-webui ghcr.io/open-webui/open-webui:ollama",
      steps_zh: [
        "1. 在 GPU Radar 计算器确认目标模型显存（例如 Qwen3-32B Q4_K_M 需约 21.8GB 显存），推荐选择 24GB RTX 4090 / 3090。",
        "2. 点击下方「在 Vast.ai 部署指引（模板待核验）」或「在 RunPod 部署」，将容器磁盘（Container/Volume Disk）调至至少 60 GB（32B 模型权重约 20GB）。",
        "3. 实例状态变为 Running 后，点击控制台的 Open / Connect HTTP 按钮，在开放端口列表选择 8080（或 Vast 官方模板自带的 7500/Instance Portal）。",
        "4. 首次打开 Open WebUI 页面注册本地管理员账号（数据全在你的容器内，不会上传第三方）。",
        "5. 点击左上角模型选择框输入 `qwen3:32b` 或 `deepseek-r1:32b` 直接点击 Pull 下载，或先在终端执行 `ollama pull qwen3:32b` 观察高速下载进度。",
        "6. 使用结束后，若近期不再复用模型权重，务必点击 Destroy/Terminate 彻底销毁实例，避免仅 Stop 产生持续磁盘存储费用。"
      ],
      steps_en: [
        "1. Verify model VRAM in the calculator (e.g. Qwen3-32B Q4_K_M needs ~21.8 GB, fitting 1× 24GB RTX 4090 or 3090).",
        "2. Click the Vast.ai or RunPod launch button and allocate at least 60 GB of disk space for model weights.",
        "3. Wait for the instance to enter Running state, then open the HTTP service on port 8080 (or Vast Instance Portal).",
        "4. Create your local admin account on first visit to Open WebUI (all chat history stays private on your pod).",
        "5. Pull `qwen3:32b` or `deepseek-r1:32b` directly from the model dropdown or via `ollama run qwen3:32b` in terminal.",
        "6. Terminate/Destroy the pod when finished instead of just stopping it, unless you intentionally want to pay ongoing storage fees."
      ],
      pitfalls_zh: [
        "磁盘爆满坑：Vast.ai 默认磁盘常为 16–20GB，拉取 32B 模型会直接报 `no space left on device`，开卡前务必把 Disk 拉到 ≥60GB。",
        "计费陷阱（Stop vs Destroy）：仅点击 Stop 暂停实例时，显卡停止计费但硬盘仍按每 GB/月扣费；确认不需要保留数据时必须点 Destroy 销毁。",
        "公网安全坑：Vast.ai 若直接暴露 11434/8080 公网端口且未开启 `WEBUI_AUTH=True`，可能被扫描器白嫖算力，优先用平台 HTTPS Portal 或 SSH 隧道 `ssh -L 8080:localhost:8080`。"
      ],
      pitfalls_en: [
        "Default disk (16–20 GB) is too small for 32B models; always allocate ≥60 GB at creation time.",
        "Stopping an instance pauses GPU billing but still charges disk storage; Destroy/Terminate when done.",
        "Always keep `WEBUI_AUTH=True` or connect via SSH port forwarding (`ssh -L 8080:localhost:8080`) instead of exposing unauthenticated ports."
      ]
    },
    {
      id: "comfyui-flux",
      title_zh: "ComfyUI + FLUX.1-dev（商业级 AI 绘画与 LoRA 工作流）",
      title_en: "ComfyUI + FLUX.1-dev (Production AI Image & LoRA Workflows)",
      subtitle_zh: "预装 PyTorch CUDA 12.4、ComfyUI Manager 与 FLUX.1 fp8 节点生态，适合电商出图、一致性角色与 LoRA 测试。",
      subtitle_en: "Pre-built CUDA 12.4 ComfyUI stack with ComfyUI-Manager and FLUX.1-dev/fp8 workflows for commercial image generation.",
      category: "image_gen",
      docker_image: "yanwk/comfyui-boot:cu124-megapak",
      ports: [
        { port: 8188, protocol: "http", service: "ComfyUI Web" },
        { port: 8888, protocol: "http", service: "JupyterLab" }
      ],
      disk_gb: 100,
      min_vram_gb: 24,
      recommended_gpu_ids: ["rtx-4090", "rtx-5090", "l40s-48g", "a6000-48g"],
      est_setup_saved_hours: 2.5,
      vast_template_hash: "ce96d8165963641add9be1a6c0a54e01",
      vast_launch_url: "https://cloud.vast.ai/?template_id=ce96d8165963641add9be1a6c0a54e01&ref_id=YOUR_VAST_ID",
      runpod_template_id: "rzg5z3pls5",
      runpod_launch_url: "https://runpod.io/console/deploy?template=rzg5z3pls5&ref=YOUR_RUNPOD_ID",
      env_vars: {
        CLI_ARGS: "--listen 0.0.0.0 --port 8188 --preview-method auto",
        HF_ENDPOINT: "https://hf-mirror.com",
        HF_HUB_ENABLE_HF_TRANSFER: "1"
      },
      quick_cmd:
        "export HF_ENDPOINT=https://hf-mirror.com HF_HUB_ENABLE_HF_TRANSFER=1\npip install -q hf_transfer huggingface_hub\n# 下载 FLUX.1-dev FP8 权重与 T5-XXL / CLIP-L / AE 到 ComfyUI 模型目录：\nhuggingface-cli download Kijai/flux-fp8 flux1-dev-fp8.safetensors --local-dir /workspace/ComfyUI/models/unet\nhuggingface-cli download comfyanonymous/flux_text_encoders t5xxl_fp8_e4m3fn.safetensors clip_l.safetensors --local-dir /workspace/ComfyUI/models/clip",
      steps_zh: [
        "1. 推荐使用 RTX 4090 (24GB) 跑 FLUX.1-dev fp8，或直接选 RTX 5090 / L40S 跑满血 bf16（出图单张约 6–12 秒）。",
        "2. 点击部署指引（模板待核验）后，务必将磁盘设为 ≥100 GB（FLUX 底模 + T5 文本编码器 + ControlNet + LoRA 极易突破 50GB）。",
        "3. 若使用 `FLUX.1-dev` 官方原版受限仓库，先在 HuggingFace 同意协议并生成 Read Token，在终端执行 `huggingface-cli login`（海外机器直连 HF 速度可达 500MB/s+）。",
        "4. 实例启动后等待 1–3 分钟让依赖初始化完成，通过平台 Proxy 打开 8188 端口进入 ComfyUI 画布。",
        "5. 批量生成完成后，利用 JupyterLab (8888 端口) 或 `zip -r outputs.zip /workspace/ComfyUI/output` 打包下载成图，随后销毁实例。"
      ],
      steps_en: [
        "1. Pick an RTX 4090 (24 GB) for FLUX.1-dev fp8 or RTX 5090 / L40S for full bf16 speed.",
        "2. Allocate at least 100 GB container disk to hold FLUX checkpoints, T5-XXL encoder, VAE, and LoRAs.",
        "3. If pulling gated `black-forest-labs/FLUX.1-dev`, accept the license on HuggingFace and log in via `huggingface-cli login`.",
        "4. Wait 1–3 minutes for container provisioning, then open HTTP port 8188 for the ComfyUI canvas.",
        "5. Archive `/workspace/ComfyUI/output` via JupyterLab or `runpodctl` before destroying the pod."
      ],
      pitfalls_zh: [
        "502 Bad Gateway 误判：镜像首次启动需要拉取或解压节点依赖，前 2–3 分钟打开 8188 端口会提示 502，属正常初始化，查看 Pod Logs 出现 `To see the GUI go to: http://0.0.0.0:8188` 即就绪。",
        "HuggingFace 权限 401 报错：官方 `black-forest-labs/FLUX.1-dev` 属于 Gated Repo，未在网页端点击 Agree 并配置 `HF_TOKEN` 会下载失败，或改用社区免 Token 的 `Kijai/flux-fp8`。",
        "国内回传卡顿：单张 PNG 动辄 3–5MB，大量出图建议在容器内先转 WebP 或 `tar/zip` 打包后多线程下载，不要直接在浏览器逐张右键保存。"
      ],
      pitfalls_en: [
        "502 Bad Gateway during the first 2–3 minutes means ComfyUI is still booting; monitor logs until port 8188 listens.",
        "`black-forest-labs/FLUX.1-dev` requires accepting the HF gate and passing `HF_TOKEN`, otherwise use `Kijai/flux-fp8`.",
        "Always archive generated images before downloading in bulk to avoid browser timeouts."
      ]
    },
    {
      id: "vllm-openai",
      title_zh: "vLLM 高并发推理引擎（一键发布 OpenAI 兼容 API 接口）",
      title_en: "vLLM High-Throughput Serving (OpenAI-Compatible API Endpoint)",
      subtitle_zh: "基于 PagedAttention 与 Continuous Batching，吞吐量比 Ollama 高 3–5 倍，无缝对接 Cursor / Dify / LangChain。",
      subtitle_en: "Production OpenAI-compatible API server powered by PagedAttention & Continuous Batching, ready for Cursor, Dify, and agents.",
      category: "llm_api",
      docker_image: "vllm/vllm-openai:latest",
      ports: [
        { port: 8000, protocol: "http", service: "vLLM OpenAI API" },
        { port: 22, protocol: "tcp", service: "SSH" }
      ],
      disk_gb: 80,
      min_vram_gb: 24,
      recommended_gpu_ids: ["rtx-4090", "l40s-48g", "a100-80g", "h100-80g"],
      est_setup_saved_hours: 2.0,
      vast_template_hash: "1315f9caddba0e98e1c6bd9405f34577",
      vast_launch_url: "https://cloud.vast.ai/?template_id=1315f9caddba0e98e1c6bd9405f34577&ref_id=YOUR_VAST_ID",
      runpod_template_id: "runpod-torch-v240",
      runpod_launch_url: "https://runpod.io/console/deploy?template=runpod-torch-v240&ref=YOUR_RUNPOD_ID",
      env_vars: {
        HF_ENDPOINT: "https://hf-mirror.com",
        HF_HUB_ENABLE_HF_TRANSFER: "1",
        VLLM_API_KEY: "GENERATE_RANDOM_KEY_AT_STARTUP",
        NCCL_P2P_DISABLE: "0"
      },
      quick_cmd:
        "export HF_HUB_ENABLE_HF_TRANSFER=1\n# 单卡 4090 部署 Qwen3-32B-AWQ (32K 上下文 + 自动工具调用)：\nvllm serve Qwen/Qwen3-32B-AWQ \\\n  --host 0.0.0.0 --port 8000 \\\n  --quantization awq_marlin \\\n  --max-model-len 32768 \\\n  --gpu-memory-utilization 0.92 \\\n  --enable-auto-tool-choice --tool-call-parser hermes \\\n  --api-key ${VLLM_API_KEY:?Set a securely generated VLLM_API_KEY first}",
      steps_zh: [
        "1. 选卡建议：32B AWQ/GPTQ 选单卡 24GB (RTX 4090)；70B/72B AWQ 选单卡 48GB (L40S/A6000) 或双卡 4090；满血 FP8/BF16 选 A100/H100 80GB。",
        "2. 部署时在 Exposed Ports 添加 `8000/http`，磁盘分配 ≥80 GB（若需部署 70B 建议 ≥150 GB）。",
        "3. 通过 SSH 登录容器，或在 Docker Start Command 直接填入 `vllm serve ...` 命令，务必加上 `--api-key` 防止接口裸奔。",
        "4. 若多卡 RTX 4090 跑 `--tensor-parallel-size 2` 出现卡死，添加环境变量 `NCCL_P2P_DISABLE=1` 即可解决消费级卡 P2P 驱动限制。",
        "5. 服务启动后，将客户端（Cursor / Dify / OpenAI SDK）的 `base_url` 设为 `https://<pod-id>-8000.proxy.runpod.net/v1`（或 Vast 映射端口地址），Model 名填与 `--model` 完全一致的 HF ID。"
      ],
      steps_en: [
        "1. Select RTX 4090 (24 GB) for 32B-AWQ, L40S (48 GB) for 70B-AWQ, or A100/H100 (80 GB) for full FP8/BF16 throughput.",
        "2. Expose port `8000/http` and allocate at least 80 GB disk (150 GB+ for 70B weights).",
        "3. Start `vllm serve` with `--api-key` enabled so your endpoint is never publicly open.",
        "4. On multi-GPU RTX 4090 setups, set `NCCL_P2P_DISABLE=1` if tensor-parallel initialization hangs.",
        "5. Point Dify, Cursor, or OpenAI SDK `base_url` to `https://<pod-id>-8000.proxy.runpod.net/v1` (or your Vast mapped port)."
      ],
      pitfalls_zh: [
        "OOM 显存溢出：vLLM 默认 `--gpu-memory-utilization 0.90` 会预占显存作 KV Cache，若同机还跑了其他进程或上下文设为 128K，需适当下调 `--max-model-len` 或调高 `--gpu-memory-utilization 0.93`。",
        "消费级多卡 NCCL 卡死：两张以上 RTX 3090/4090 组建 Tensor Parallel (`-tp 2`) 时常见内核挂起，加上 `NCCL_P2P_DISABLE=1` 或 `NCCL_IB_DISABLE=1` 立即可解。",
        "国内直连超慢/断流：若需要在国内服务器拉模型可设 `HF_ENDPOINT=https://hf-mirror.com`；海外 Vast/RunPod 节点请取消该镜像变量以直连 HuggingFace CDN + `hf_transfer` 跑满 1GB/s。"
      ],
      pitfalls_en: [
        "If vLLM fails KV cache allocation at startup, lower `--max-model-len` or raise `--gpu-memory-utilization` carefully.",
        "Multi-GPU consumer rigs (2× RTX 4090/3090) often need `NCCL_P2P_DISABLE=1` during `--tensor-parallel-size 2`.",
        "Keep default HuggingFace CDN + `HF_HUB_ENABLE_HF_TRANSFER=1` on overseas pods; only use `hf-mirror.com` inside Mainland China."
      ]
    },
    {
      id: "unsloth-finetune",
      title_zh: "Unsloth + JupyterLab（2倍速、省 70% 显存微调 Qwen/Llama）",
      title_en: "Unsloth + JupyterLab (2x Faster, 70% Less VRAM LLM Fine-Tuning)",
      subtitle_zh: "官方全集成 Docker 镜像（含 Unsloth Studio、Triton/xFormers 与全套 Notebook），24GB 单卡即可 QLoRA 微调 14B/32B。",
      subtitle_en: "Official Unsloth Docker stack with pre-tuned CUDA kernels, Unsloth Studio, and ready-to-run QLoRA/GRPO notebooks.",
      category: "fine_tuning",
      docker_image: "unsloth/unsloth:latest",
      ports: [
        { port: 8888, protocol: "http", service: "JupyterLab / Unsloth Studio" },
        { port: 8000, protocol: "http", service: "Unsloth Studio API" },
        { port: 22, protocol: "tcp", service: "SSH" }
      ],
      disk_gb: 100,
      min_vram_gb: 24,
      recommended_gpu_ids: ["rtx-4090", "rtx-5090", "a6000-48g", "a100-80g"],
      est_setup_saved_hours: 3.0,
      vast_template_hash: "1d77da4218e4f86b1d2d0fe755d9b953",
      vast_launch_url: "https://cloud.vast.ai/?template_id=1d77da4218e4f86b1d2d0fe755d9b953&ref_id=YOUR_VAST_ID",
      runpod_template_id: "runpod-torch-v240",
      runpod_launch_url: "https://runpod.io/console/deploy?template=runpod-torch-v240&ref=YOUR_RUNPOD_ID",
      env_vars: {
        JUPYTER_PASSWORD: "unsloth-change-me",
        HF_HUB_ENABLE_HF_TRANSFER: "1",
        WANDB_MODE: "offline"
      },
      quick_cmd:
        "# 若底座是通用 PyTorch 镜像，一行补装 Unsloth 最新版：\npip install --no-deps bitsandbytes accelerate xformers==0.0.29.post3 peft trl triton cut_cross_entropy unsloth_zoo\npip install sentencepiece protobuf datasets huggingface_hub hf_transfer unsloth\n# 校验 CUDA 与 Unsloth 环境：\npython -c \"import torch, unsloth; print(torch.cuda.get_device_name(0), unsloth.__version__)\"",
      steps_zh: [
        "1. 选卡参考：微调 7B–14B 模型用 RTX 4090 (24GB) 绰绰有余；微调 32B QLoRA 推荐 L40S/A6000 (48GB) 或 RTX 5090 (32GB)；GRPO 强化学习或全参微调选 A100/H100 (80GB)。",
        "2. 部署时优先选择支持 PyTorch 2.4+ / CUDA 12.4+ 的主机，磁盘务必设为 ≥100 GB（预留基础模型 + LoRA Checkpoint + GGUF 导出空间）。",
        "3. 打开 8888 端口进入 JupyterLab 或 Unsloth Studio，在自带 `unsloth-notebooks` 目录选择对应 Qwen3 / Llama-3.3 / DeepSeek-R1 微调脚本。",
        "4. 上传你的 JSONL / ShareGPT 格式数据集，按需求修改 `max_seq_length`（建议 2048–4096）与 `lora_rank`（常用 16 或 32）。",
        "5. 训练时强烈建议在 `tmux` 会话中运行，避免网页断开导致进程中断；训练完直接导出 GGUF 或合并权重推送到 HuggingFace 私有仓库，随后立即销毁实例。"
      ],
      steps_en: [
        "1. Pick RTX 4090 (24 GB) for 7B–14B QLoRA, RTX 5090 / L40S (32–48 GB) for 32B QLoRA, or A100/H100 (80 GB) for GRPO/full fine-tuning.",
        "2. Allocate ≥100 GB disk for base weights, intermediate checkpoints, and merged/GGUF exports.",
        "3. Open port 8888 for JupyterLab / Unsloth Studio and pick a prebuilt notebook under `unsloth-notebooks`.",
        "4. Run long training jobs inside `tmux` so browser disconnects never kill your training loop.",
        "5. Push finished LoRA adapters or merged GGUF weights to a private HuggingFace repo before destroying the pod."
      ],
      pitfalls_zh: [
        "抢占式 Spot 卡断电血亏：微调超过 1 小时千万别用低价可抢占（Interruptible/Spot）实例！一旦被出价更高者挤掉，未保存的 Checkpoint 全丢，训练请选 On-Demand/Secure Cloud 并开启 `save_steps=100`。",
        "CUDA/xFormers 版本冲突：自己 `pip install unsloth` 时经常因镜像自带旧版 PyTorch 报错，直接拉官方 `unsloth/unsloth:latest` 镜像可省下 2–3 小时排错。",
        "导出 GGUF 内存不足（RAM OOM）：微调只看显存，但合并并量化导出 32B GGUF 需要 ≥64GB 系统内存（CPU RAM），租卡时顺眼看一眼机器的 System RAM 规格！"
      ],
      pitfalls_en: [
        "Never run multi-hour fine-tuning on interruptible Spot machines without frequent `save_steps` checkpoints; prefer On-Demand.",
        "Using `unsloth/unsloth:latest` avoids PyTorch/Triton/xFormers wheel mismatches.",
        "Exporting merged 32B GGUF models needs ≥64 GB system RAM in addition to GPU VRAM—check host RAM before renting."
      ]
    },
    {
      id: "wan-video",
      title_zh: "Wan 2.1 视频生成工作站（开源最强文生视频 / 图生视频）",
      title_en: "Wan 2.1 Video Generation Studio (T2V / I2V / VACE in ComfyUI)",
      subtitle_zh: "内置 ComfyUI 原生 Wan2.1 14B/1.3B 工作流、SageAttention 加速与帧插值放大节点，极速出片 480p/720p 视频。",
      subtitle_en: "Ready-to-run ComfyUI workspace for Alibaba Wan 2.1 (14B & 1.3B) T2V/I2V with SageAttention & frame interpolation.",
      category: "video_gen",
      docker_image: "yanwk/comfyui-boot:cu124-megapak",
      ports: [
        { port: 8188, protocol: "http", service: "ComfyUI Video UI" },
        { port: 8888, protocol: "http", service: "JupyterLab" }
      ],
      disk_gb: 160,
      min_vram_gb: 24,
      recommended_gpu_ids: ["rtx-4090", "rtx-5090", "l40s-48g", "a100-80g", "h100-80g"],
      est_setup_saved_hours: 3.0,
      vast_template_hash: "8aef8f4bf23717087e3f744f7de30643",
      vast_launch_url: "https://cloud.vast.ai/?template_id=8aef8f4bf23717087e3f744f7de30643&ref_id=YOUR_VAST_ID",
      runpod_template_id: "758dsjwiqz",
      runpod_launch_url: "https://runpod.io/console/deploy?template=758dsjwiqz&ref=YOUR_RUNPOD_ID",
      env_vars: {
        CLI_ARGS: "--listen 0.0.0.0 --port 8188 --use-sage-attention",
        HF_HUB_ENABLE_HF_TRANSFER: "1",
        HF_ENDPOINT: "https://hf-mirror.com"
      },
      quick_cmd:
        "export HF_HUB_ENABLE_HF_TRANSFER=1\n# 拉取 ComfyUI 原生打包版 Wan 2.1 权重 (FP8 版约 14GB，24GB 显存 4090 可跑 480p)：\nhuggingface-cli download Comfy-Org/Wan_2.1_ComfyUI_repackaged split_files/diffusion_models/wan2.1_i2v_480p_14B_fp8_e4m3fn.safetensors --local-dir /workspace/ComfyUI/models/diffusion_models\nhuggingface-cli download Comfy-Org/Wan_2.1_ComfyUI_repackaged split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors --local-dir /workspace/ComfyUI/models/text_encoders\nhuggingface-cli download Comfy-Org/Wan_2.1_ComfyUI_repackaged split_files/vae/wan_2.1_vae.safetensors --local-dir /workspace/ComfyUI/models/vae",
      steps_zh: [
        "1. 选卡攻略：跑 Wan 2.1 14B FP8 480p 最低选 RTX 4090 (24GB)；要稳定跑 720p 满血 BF16 + 长视频强烈推荐 L40S (48GB) 或 RTX 5090 (32GB)。",
        "2. 创建实例时，Container Disk 务必给足 ≥160 GB（14B 扩散权重 + UMT5 编码器 + CLIP Vision + 插帧超分模型总计约 60–90GB）。",
        "3. RunPod 模板若使用 `template=758dsjwiqz`，记得在启动前把需要下载的模型环境变量开关设为 `true`，否则进入后模型列表为空。",
        "4. 启动后等待模型自动拉取完毕（可在 Logs 查看进度），打开 8188 端口，从左侧 Workflow 菜单加载 `wan2.1_i2v` 或 `t2v` 预设图。",
        "5. 建议开启 TeaCache（阈值 0.15–0.25）与 SageAttention，可将 5 秒 480p 视频生成时间从 ~6 分钟压到 ~2 分钟，单条视频算力成本低至 ¥0.1–¥0.3。"
      ],
      steps_en: [
        "1. Choose RTX 4090 (24 GB) for Wan 2.1 14B FP8 480p, or L40S (48 GB) / RTX 5090 (32 GB) for 720p BF16.",
        "2. Allocate ≥160 GB container disk for diffusion weights, UMT5-XXL encoder, CLIP Vision, and upscalers.",
        "3. If deploying the RunPod Wan template (`758dsjwiqz`), toggle the desired model download env flags to `true` before launch.",
        "4. Open port 8188 once logs confirm model downloads finished, then load the built-in T2V or I2V workflow.",
        "5. Enable SageAttention + TeaCache (~0.15–0.25) to cut per-clip generation time by 2–3x."
      ],
      pitfalls_zh: [
        "模型目录放错报错：Wan 2.1 的 `umt5_xxl` 必须放在 `models/text_encoders/`、`wan_2.1_vae` 放 `models/vae/`、`14B` 主权重放 `models/diffusion_models/`，放进 `checkpoints/` 会找不到文件。",
        "720p 24GB 必爆显存：RTX 4090/3090 (24GB) 在生成 720p 81帧视频时极易在 VAE Decode 阶段 OOM，务必勾选 Tiled VAE Decode 或直接换 48GB L40S。",
        "Volume Disk 贵且慢：RunPod 上临时跑视频直接调大 Container Disk（本地 NVMe，更便宜且更快），不要盲目挂载高价 Network Volume。"
      ],
      pitfalls_en: [
        "Place `umt5_xxl` in `models/text_encoders/`, `wan_2.1_vae` in `models/vae/`, and the 14B model in `models/diffusion_models/`.",
        "24 GB cards will OOM on 720p 81-frame VAE decode unless Tiled VAE Decode is enabled or you step up to a 48 GB L40S.",
        "Prefer RunPod Container Disk (cheaper local NVMe) over Network Volume for short video generation sessions."
      ]
    }
  ];

  var CN_GUIDE = {
    updated_at: "2026-11-29",
    payment_matrix: [
      {
        provider_key: "vast",
        name_zh: "Vast.ai（全球算力市场）",
        name_en: "Vast.ai Marketplace",
        is_reference_only: false,
        supported_payments_zh: ["国内双币 Visa / Mastercard", "Crypto 加密货币 (BTC/USDC/ETH via BitPay & Crypto.com)"],
        supported_payments_en: ["Visa / Mastercard (via Stripe)", "Crypto (BitPay / Crypto.com)"],
        alipay_wechat: false,
        dual_currency_card: true,
        paypal: false,
        crypto: true,
        kyc_zh: "免实名 KYC（仅邮箱注册；仅在申请成为出租方收款或大额风控时需验证）",
        kyc_en: "No KYC for renters (email sign-up; verification only for hosts/payouts)",
        min_deposit_usd: 5,
        min_deposit_note_zh: "$5 起充（按秒扣费，余额清零自动暂停）",
        refund_policy_zh: "预充值余额通常不可原路退回，建议初次先充 $5–$10 测试。",
        affiliate_bonus_zh: "全网最低算力底价，无溢价"
      },
      {
        provider_key: "runpod",
        name_zh: "RunPod（开箱即用首选）",
        name_en: "RunPod",
        is_reference_only: false,
        supported_payments_zh: ["国内双币 Visa / Mastercard（Stripe）", "加密货币（首次充值需完成轻量 KYC）"],
        supported_payments_en: ["Credit/Debit Cards (Stripe)", "Cryptocurrency (KYC required before first crypto deposit)"],
        alipay_wechat: false,
        dual_currency_card: true,
        paypal: false,
        crypto: true,
        kyc_zh: "绑卡免身份证；使用加密货币充值前需过 KYC；预付虚拟卡单笔建议 ≥$100",
        kyc_en: "Card sign-up needs no ID; crypto payments require KYC; prepaid cards min $100",
        min_deposit_usd: 10,
        min_deposit_note_zh: "$10 起充（走邀约链接首次充 $10 抽 $5–$500 赠金）",
        refund_policy_zh: "误扣款或故障停机可工单申请退回账户 Credits；未用完余额不支持无条件原路提现。",
        affiliate_bonus_zh: "🎁 走链接首次充值抽 $5–$500 随机算力赠金"
      },
      {
        provider_key: "digitalocean",
        name_zh: "DigitalOcean GPU Droplets",
        name_en: "DigitalOcean",
        is_reference_only: false,
        supported_payments_zh: ["支付宝 (Alipay)", "PayPal", "国内双币 Visa / Mastercard / 银联", "Google/Apple Pay"],
        supported_payments_en: ["Alipay", "PayPal", "Visa/Mastercard/UnionPay", "Google/Apple Pay"],
        alipay_wechat: true,
        dual_currency_card: true,
        paypal: true,
        crypto: false,
        kyc_zh: "需绑定有效支付方式作身份核验；官方明确拒收虚拟卡/预付卡",
        kyc_en: "Valid payment method required for verification; virtual/prepaid cards refused",
        min_deposit_usd: 5,
        min_deposit_note_zh: "支付宝/PayPal 通常先预充 $5 激活，信用卡按月后付费",
        refund_policy_zh: "支持工单申诉异常账单退费；未使用余额按政策可协商处理。",
        affiliate_bonus_zh: "🔥 新客送 $200 免费额度（60 天有效）"
      },
      {
        provider_key: "vultr",
        name_zh: "Vultr Cloud GPU",
        name_en: "Vultr",
        is_reference_only: false,
        supported_payments_zh: ["支付宝 (Alipay)", "银联 (UnionPay)", "PayPal", "双币信用卡", "BitPay 加密货币"],
        supported_payments_en: ["Alipay", "UnionPay", "PayPal", "Visa/Mastercard", "Crypto (BitPay)"],
        alipay_wechat: true,
        dual_currency_card: true,
        paypal: true,
        crypto: true,
        kyc_zh: "支付宝/银联验证极简（无需身份证），GPU 实例需账户达到一定信用额度或先充值",
        kyc_en: "Simple billing verification via Alipay/UnionPay/Card",
        min_deposit_usd: 10,
        min_deposit_note_zh: "支付宝最低充值 $10；信用卡可直接绑卡按量计费",
        refund_policy_zh: "预充余额一般不可提现，未用完可用于旗下其他云主机。",
        affiliate_bonus_zh: "🎁 新客享免费算力体验金"
      },
      {
        provider_key: "lambda",
        name_zh: "Lambda Cloud（企业训练集群）",
        name_en: "Lambda Cloud",
        is_reference_only: false,
        supported_payments_zh: ["国际 Visa / Mastercard / Amex 信用卡（Stripe）", "大额对公电汇"],
        supported_payments_en: ["Credit Card (Stripe)", "Wire Transfer (Enterprise)"],
        alipay_wechat: false,
        dual_currency_card: true,
        paypal: false,
        crypto: false,
        kyc_zh: "需外币信用卡；高配 H100/B200 节点常需排队或企业审核",
        kyc_en: "Card verification required; enterprise clusters may require approval",
        min_deposit_usd: 0,
        min_deposit_note_zh: "纯后付费按小时结算（无强制预充，绑卡直开）",
        refund_policy_zh: "仅按实际开机分钟计费，不占不扣。",
        affiliate_bonus_zh: "无返佣 · A100/H100 官方直营无中间商溢价"
      },
      {
        provider_key: "autodl",
        name_zh: "AutoDL 算力云（国内对照基准）",
        name_en: "AutoDL (Mainland China Benchmark)",
        is_reference_only: true,
        supported_payments_zh: ["支付宝", "微信支付"],
        supported_payments_en: ["Alipay", "WeChat Pay"],
        alipay_wechat: true,
        dual_currency_card: false,
        paypal: false,
        crypto: false,
        kyc_zh: "需中国大陆实名认证（支付宝/身份证），仅限合规科研与商用",
        kyc_en: "Mainland China real-name KYC required",
        min_deposit_usd: 1.4,
        min_deposit_note_zh: "¥10 起充（支持按量秒级计费，学生认证另有折扣）",
        refund_policy_zh: "支持按平台规则申请余额原路退回。",
        affiliate_bonus_zh: "⚠️ 无返佣合作，仅作诚实价格参照标尺"
      }
    ],
    cn_vs_global_comparison: [
      {
        dimension_zh: "RTX 4090 (24GB) 实时价格",
        dimension_en: "RTX 4090 (24GB) Hourly Price",
        autodl_zh: "约 ¥1.8–¥2.8 / 小时（折合 $0.25–$0.39/h），高峰期热门区偶发无卡",
        global_zh: "Vast.ai Spot $0.34–$0.46/h（约 ¥2.4–¥3.3）；RunPod Secure $0.69/h；5090 供给更充足",
        winner: "autodl"
      },
      {
        dimension_zh: "A100 / H100 / H200 满血版供给",
        dimension_en: "A100 / H100 / H200 Availability & Price",
        autodl_zh: "受出口管制影响，国内多为 A800/H800 或少量高价算力，H100 80GB 稀缺且常 ≥¥18–¥25/h",
        global_zh: "Vast.ai A100 80GB 低至 $0.87/h（¥6.3），H100 80GB 约 $2.4–$2.9/h（¥17–¥21），随时秒开 8 卡集群",
        winner: "global"
      },
      {
        dimension_zh: "拉取 HuggingFace / GitHub / Docker 速度",
        dimension_en: "HF / GitHub / Docker Pull Speed",
        autodl_zh: "需挂学术加速或手动替换 hf-mirror/ModelScope，冷门镜像与 pip GitHub 依赖常超时",
        global_zh: "海外原生千兆/万兆直连，HuggingFace + Docker Hub 实测 500MB/s–1.5GB/s，70B 模型 2 分钟拉完",
        winner: "global"
      },
      {
        dimension_zh: "支付门槛与实名合规",
        dimension_en: "Payment & Real-Name KYC",
        autodl_zh: "微信/支付宝无脑充值，但必须实名认证，且对外开放公网 Web 服务需严格合规限制",
        global_zh: "Vast/RunPod 仅邮箱注册免实名，支持带域名 Proxy 直接暴露 API，需双币卡或 USDT（DO/Vultr 支持支付宝）",
        winner: "tie"
      },
      {
        dimension_zh: "按秒计费与关机留盘存储费",
        dimension_en: "Per-Second Billing & Stopped Storage Fee",
        autodl_zh: "按秒计费；无卡开机（只留磁盘不占卡）费用极低（约 ¥0.006/GB/天），数据迁移方便",
        global_zh: "按秒计费；Vast/RunPod 关机留盘费约 $0.10–$0.20/GB/月，长期闲置不删机容易悄无声息扣光余额",
        winner: "autodl"
      },
      {
        dimension_zh: "一句话选平台结论",
        dimension_en: "Bottom-Line Verdict",
        autodl_zh: "适合：只需 1–2 张 4090、国内数据回传极频繁、不想折腾外币卡的纯国内科研/练手党",
        global_zh: "适合：需要 A100/H100/H200/5090、频繁跑海外开源生态（ComfyUI/vLLM/Unsloth）不想被网络卡脖子的开发者",
        winner: "tie"
      }
    ],
    network_tips: [
      {
        id: "ssh-keepalive",
        title_zh: "SSH 断连保活 + tmux 防止训练白跑",
        title_en: "SSH Keepalive & tmux Session Protection",
        summary_zh:
          "跨境直连海外 GPU 节点偶有丢包断流。务必在本地 `~/.ssh/config` 加入心跳保活，并在容器内用 `tmux new -s train` 运行长任务，断网也能无缝重连。",
        cmd: "# 本地 ~/.ssh/config 追加：\nHost *\n  ServerAliveInterval 30\n  ServerAliveCountMax 6\n\n# 远程容器内启动长任务：\ntmux new -s work"
      },
      {
        id: "hf-turbo",
        title_zh: "国内调试用 hf-mirror，海外节点开 hf_transfer 跑满 1GB/s",
        title_en: "Use hf_transfer Abroad & hf-mirror in China",
        summary_zh:
          "在 Vast.ai / RunPod 等海外节点千万别挂 `hf-mirror.com`（反而绕远路减速），只需开启 Rust 编写的 `hf_transfer` 多线程引擎，实测拉取速度可达 800MB/s–1.5GB/s。",
        cmd: "# 海外 GPU 节点满速下载：\npip install -U huggingface_hub hf_transfer\nHF_HUB_ENABLE_HF_TRANSFER=1 huggingface-cli download Qwen/Qwen3-32B-AWQ\n\n# 国内本地/AutoDL 节点加速：\nHF_ENDPOINT=https://hf-mirror.com huggingface-cli download Qwen/Qwen3-32B-AWQ"
      },
      {
        id: "cf-tunnel",
        title_zh: "免配 Nginx/SSL：用 Cloudflare Tunnel 一行暴露私有 API",
        title_en: "Expose Private vLLM/ComfyUI via Cloudflare Tunnel",
        summary_zh:
          "部分 Vast.ai 机器的随机映射端口没有 HTTPS，Cursor / Dify 无法直接调用。在容器内运行一行临时隧道命令，3 秒生成带官方 HTTPS 的公网域名，且免改防火墙。",
        cmd: "curl -fsSL https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /usr/local/bin/cloudflared && chmod +x /usr/local/bin/cloudflared\ncloudflared tunnel --url http://localhost:8000"
      },
      {
        id: "billing-trap",
        title_zh: "防扣费铁律：用完点击 Destroy/Terminate，别只点 Stop",
        title_en: "Billing Trap: Terminate vs Stop",
        summary_zh:
          "无论 Vast.ai 还是 RunPod，点击 Stop（关机）只是释放 GPU，但你分配的 100GB 容器磁盘和 Network Volume 仍按小时 7×24 扣费！重要模型推回 HF/网盘后，务必 Destroy 销毁实例。",
        cmd: "# 在 Vast.ai 容器内跑完自动自毁（省钱神器）：\npython train.py && vastai destroy instance $VAST_CONTAINERLABEL"
      }
    ]
  };

  root.GPU_RADAR_TEMPLATES = TEMPLATES;
  root.GPU_RADAR_CN_GUIDE = CN_GUIDE;
})(typeof globalThis !== "undefined" ? globalThis : window);
