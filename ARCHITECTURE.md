# GPU Radar v3.0 — 项目架构与数据契约规范 (Project Design Spec)

本设计严格依据《GPU Radar：可行性评估与落地执行计划》制定，彻底重构早期粗糙的“静态比价表 + 系数显存估算器”，围绕**四大不可轻易复刻的竞争壁垒**构建零后端成本、全自动更新的中文首选 AI 算力决策与一键部署平台：

1. **真实可核验的价格与每日历史价格数据库**（时间积累壁垒）
2. **开箱即用的 Vast.ai / RunPod 一键部署模板中心**（省下 1–3 小时配环境，最高返佣转化抓手）
3. **基于真实 `config.json` 的精确显存引擎 + “租卡 vs 官方 API vs 买卡”三方每百万 Token 算账器**（深度决策工具壁垒）
4. **中文开发者跨境算力指南 + 30 模型 × 10 显卡 = 300 页程序化数据 SEO 矩阵**（细分市场与搜索长尾壁垒）

---

## 一、目录与模块划分

```text
gpu_price_radar/
├── ARCHITECTURE.md                  # 本架构与数据契约规范
├── affiliate_config.js              # 返佣 ID、统计配置 (GoatCounter/CF Analytics) 与外链埋点工具
├── index.html                       # 中文优先（支持 EN / USD·CNY 切换）多工作台旗舰单页应用
├── styles.css                       # 精密工程工具风格 Vanilla CSS 设计系统（响应式、高信息密度）
├── app.js                           # 前端状态机与五大核心模块交互逻辑
├── prices.json                      # 最新实时与核验价格 JSON（向后兼容根路径）
├── prices_data.js                   # window.GPU_RADAR_DATA（供纯静态前端同步加载）
├── data/
│   ├── prices.json                  # 同根路径 prices.json 副本，供脚本统一读取
│   ├── history/
│   │   ├── YYYY-MM-DD.json          # T0.3: 每日自动归档价格快照
│   │   └── index.json               # 历史归档日期索引与各 GPU 每日最低价/中位价时间序列
│   ├── history_data.js              # T1.4: window.GPU_RADAR_HISTORY（供前端绘制 7/30/90 天走势图）
│   ├── models_db.json               # T1.1: 30 个主流开源模型真实 config.json 参数库
│   ├── models_db.js                 # window.GPU_RADAR_MODELS + 精确显存计算函数 calcExactVRAM()
│   ├── benchmarks_tco.json          # T1.3: 10 款主力显卡 × 模型 tokens/s 基准 + API 价格 + 买卡折旧参数
│   ├── benchmarks_tco.js            # window.GPU_RADAR_TCO + 三方算账函数 calcThreeWayTCO()
│   ├── templates_db.json            # T1.2: 5 大一键部署模板 + 中文跨境算力指南（支付/延迟/AutoDL对比）
│   └── templates_db.js              # window.GPU_RADAR_TEMPLATES + window.GPU_RADAR_CN_GUIDE
├── scripts/
│   ├── update_prices.py             # T0.2: Vast 按卡全量抓取 + RunPod GraphQL 实时接口 + 官网核验目录价
│   ├── archive_history.py           # T0.3: 生成每日快照 data/history/YYYY-MM-DD.json 并聚合 history_data.js
│   ├── verify_accuracy.py           # 自动化验收脚本（核验价格字段完整性、30 模型显存误差 ≤10%、SEO 页数 ≥300）
│   └── build_seo_pages.py           # T2.1: 生成 30 模型 × 10 显卡 = 300 个高质量 SEO 着陆页 + sitemap.xml
├── seo/                             # 300 个程序化 SEO 静态页面 + seo/index.html 索引目录页
├── marketing/                       # T2.2 & T2.3: 知乎/V2EX/小红书B站/Show HN/r/LocalLLaMA 干货分发初稿
└── .github/workflows/deploy_site.yml # 每日定时抓取 -> 归档历史 -> 生成 SEO 页 -> 提交历史快照 -> 部署 Pages
```

---

## 二、统一全局数据契约 (Data Contracts)

### 1. 价格数据库 (`prices.json` & `window.GPU_RADAR_DATA`) — T0.2
```json
{
  "updated_at": "2026-11-29T16:00:00Z",
  "usd_to_cny": 7.24,
  "gpus_canonical": [
    { "id": "rtx-4090", "name": "NVIDIA RTX 4090", "vram": 24, "bandwidth_gbps": 1008, "arch": "Ada Lovelace", "fp16_tflops": 82.6 }
  ],
  "offers": [
    {
      "id": "vast-rtx-4090-spot",
      "gpu_id": "rtx-4090",
      "gpu": "NVIDIA RTX 4090",
      "vram": 24,
      "provider_key": "vast",
      "provider_zh": "Vast.ai 实时市场",
      "provider_en": "Vast.ai Marketplace",
      "region_type": "global",
      "tier": "spot",
      "usd_per_hr": 0.38,
      "price_median_usd": 0.49,
      "price_p25_usd": 0.42,
      "price_p75_usd": 0.58,
      "reliability_min": 0.98,
      "source_type": "live_api",
      "source": "https://console.vast.ai/api/v0/bundles/",
      "pricing_page_url": "https://vast.ai/pricing",
      "checked_at": "2026-11-29T16:00:00Z",
      "verified_note_zh": "实时 API 全量拉取（已过滤可信度 ≥98% 机器）",
      "verified_note_en": "Live API verified machines (reliability ≥98%)",
      "payment_cn": ["Visa/Mastercard", "Crypto (USDT/USDC)", "Coinbase"]
    }
  ]
}
```
- **核心收口 10 款标准显卡 ID (`gpu_id`)**（同时用于 SEO 矩阵 30×10）：
  1. `t4-16g` (NVIDIA T4 16GB)
  2. `l4-24g` (NVIDIA L4 24GB)
  3. `rtx-3090` (NVIDIA RTX 3090 24GB)
  4. `rtx-4090` (NVIDIA RTX 4090 24GB)
  5. `rtx-5090` (NVIDIA RTX 5090 32GB)
  6. `a6000-48g` (NVIDIA RTX A6000 / A40 48GB)
  7. `l40s-48g` (NVIDIA L40S 48GB)
  8. `a100-80g` (NVIDIA A100 80GB)
  9. `h100-80g` (NVIDIA H100 80GB)
  10. `h200-140g` (NVIDIA H200 140GB)
- 同时在 `offers` 中保留国内开发者常用参照基准 `autodl`（如 AutoDL RTX 4090 约 ¥2.2–¥2.8/h 折算 USD，标明 `region_type: "cn_ref"` 与官网核对时间，无返佣，仅做诚实对比标尺，极大提升中文用户信任度！）。

### 2. 历史快照与趋势 (`data/history/YYYY-MM-DD.json` & `window.GPU_RADAR_HISTORY`) — T0.3, T1.4
```json
{
  "generated_at": "2026-11-29T16:00:00Z",
  "total_days": 1,
  "dates": ["2026-11-29"],
  "series": {
    "rtx-4090": {
      "gpu": "NVIDIA RTX 4090",
      "all_time_low_usd": 0.38,
      "all_time_low_date": "2026-11-29",
      "all_time_low_provider": "vast",
      "current_min_usd": 0.38,
      "current_median_usd": 0.59,
      "buy_signal": "good",
      "daily": [
        { "date": "2026-11-29", "min_usd": 0.38, "median_usd": 0.59, "ondemand_min_usd": 0.69 }
      ]
    }
  }
}
```
- **严禁伪造过去 90 天假数据**。第 1 天如实记录首日快照，并在前端趋势面板提供「今日市场价格分位带（最低 / P25 / 中位数 / 按需最低）」与「7 / 30 / 90 天历史折线图（随 GitHub Actions 每日自动累积，并明确显示 `已累积 X 天真实快照`）」。

### 3. 30 模型真实结构显存库 (`data/models_db.json` & `window.GPU_RADAR_MODELS`) — T1.1
每个模型必须包含来自 HuggingFace 官方仓库 `config.json` 的真实结构字段：
```json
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
  "num_attention_heads": 64,
  "num_key_value_heads": 8,
  "head_dim": 128,
  "max_position_embeddings": 32768,
  "default_ctx": 8192,
  "community_ref_vram_gb": { "q4_ctx8k": 21.8, "fp16_ctx8k": 68.5, "ref_source": "Qwen official & vLLM docs" },
  "recommended_template_id": "ollama-webui"
}
```
- **精确显存公式 (`window.calcExactVRAM(model, quantKey, contextTokens, batchSize, kvQuantBits)`)**：
  - **权重显存 (`weights_gb`)**：`params_total_b * bytes_per_param(quantKey)`（含量化分组 metadata 开销：FP16/BF16=2.0B, FP8/Q8=1.05B, Q6_K=0.82B, AWQ/GPTQ/Q4_K_M=0.56B, IQ3_XS=0.43B；视觉/视频扩散模型按组件实测权重计算）。
  - **KV Cache 显存 (`kv_cache_gb`)**：
    - 标准 MHA / GQA 模型：`2 * num_hidden_layers * num_key_value_heads * head_dim * (kvQuantBits / 8) * contextTokens * batchSize / (1024^3)`
    - DeepSeek MLA (Multi-head Latent Attention) 模型（如 DeepSeek-V3 / R1）：`num_hidden_layers * (kv_lora_rank + qk_rope_head_dim) * (kvQuantBits / 8) * contextTokens * batchSize / (1024^3)`（其中 `kv_lora_rank=512, qk_rope_head_dim=64`）。
  - **运行时激活与 CUDA Context 开销 (`overhead_gb`)**：基础 CUDA context `0.8 GB` + 激活缓冲 `(hidden_size * contextTokens * batchSize * 2) / (1024^3) * 1.5`（上限按推理引擎 vLLM PagedAttention 约束校正）+ 多卡张量并行通信缓冲（多卡时每卡额外 `+6%` NCCL 开销）。

### 4. 一键部署模板与中文跨境指南 (`data/templates_db.json` & `window.GPU_RADAR_TEMPLATES` / `window.GPU_RADAR_CN_GUIDE`) — T1.2
收录 5 个高转化实战模板：
1. `ollama-webui`: **Ollama + Open WebUI（一键私有部署 DeepSeek / Qwen3 对话端）**
2. `comfyui-flux`: **ComfyUI + FLUX.1-dev（商业级 AI 绘图工作流）**
3. `vllm-openai`: **vLLM 高并发 OpenAI 兼容 API 服务端**
4. `unsloth-finetune`: **Unsloth + JupyterLab（2倍速省70%显存 LoRA 微调）**
5. `wan-video`: **Wan 2.1 视频生成工作台（文生视频 / 图生视频）**

每个模板包含：`id`, `title_zh`, `title_en`, `Docker 镜像`, `开放端口`, `推荐磁盘 GB`, `min_vram_gb`, `recommended_gpu_ids`, `vast_template_hash_or_params`, `runpod_template_id_or_url`, `env_vars`, `steps_zh`（中文图文级分步指南与国内 `HF_ENDPOINT=https://hf-mirror.com` 加速命令）, `pitfalls_zh`（常见踩坑提醒）。

### 5. 吞吐量基准与三方算账器 (`data/benchmarks_tco.json` & `window.GPU_RADAR_TCO`) — T1.3
- `throughput_tps`: 模型 × 显卡 × 量化精度的单并发/批处理输出速度 `tokens/s`（附 `benchmark_source`，如 vLLM 0.7/0.8 benchmark、llama.cpp discussion #4225/#8910、 ArtificialAnalysis / 显存带宽 Roofline 校验）。
- `api_providers`: 官方与主流云 API 每百万输入/输出 Token 价格（DeepSeek 官方 API、阿里云百炼 Qwen、SiliconFlow、OpenRouter、OpenAI GPT-4o / Claude 参照）。
- `hardware_buy_options`: 自购硬件方案（二手双卡 RTX 3090 工作站、全新单/双卡 RTX 4090 主机、RTX 5090 主机、Mac Studio M3 Ultra 96G/192G），含购机成本 USD/CNY、满载功耗 W、电费默认 `¥0.65/度 ($0.09/kWh)`、24个月残值折旧率，精确计算：
  - **租海外 GPU 每百万 Token 成本** vs **调官方 API 每百万 Token 成本** vs **自己买卡月均折旧+电费及回本天数**
  - **临界点提示**：“当日均处理量超过 X 万 Token 且每日活跃超过 Y 小时时，租卡自建比调 API 省 Z%；当日均长期稳定超过 M 万 Token 时，买卡在 N 个月回本。”

---

## 三、UI 与工程美学规范（遵循 `web-app-development` 标准）

1. **功能驱动，高信任度工程仪表盘**：采用干净克制的浅灰纸感底色 + 深石板墨色排版（`Inter` + `JetBrains Mono` 等宽数字对齐 + `Noto Sans SC`），搭配信号绿（底价/可运行）、琥珀橙（显存紧绷/目录估算）、石墨蓝主行动色。
2. **严禁廉价 AI 模板套路**：禁止暗黑紫光、禁止霓虹描边、禁止网格粒子背景、禁止标题渐变字、禁止无意义多层套娃卡片。
3. **首屏即决策**：顶部清晰分设五大功能标签页（支持锚点直达与状态联动）：
   - **① 实时比价与历史走势**（核验来源标签、7/30/90天走势、国内支付方式筛选）
   - **② 精确显存选卡引擎**（30 模型 `config.json` 权重 + KV Cache + 激活可视化分段条，一键筛出最便宜可用卡）
   - **③ 一键部署模板（省2小时配环境）**（5 大场景模板 + 一键带返佣启动 + 中文排坑指南）
   - **④ 租卡 vs API vs 买卡算账器**（输入日均 Token 量，实时算出每百万 Token 成本与盈亏平衡线）
   - **⑤ 中文出海算力避坑指南**（付款方式、AutoDL vs Vast/RunPod 横评、HF 国内加速）
