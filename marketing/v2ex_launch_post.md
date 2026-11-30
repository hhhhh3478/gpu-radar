# V2EX `/go/create`（分享创造）发布初稿

> **节点建议**：`/go/create`（分享创造）或 `/go/ai`
> **发帖守则提醒**：V2EX 极度反感营销号话术与隐瞒返佣的广告帖。保持工程师开源分享口吻，主动把“纯静态零后端 + 每日 GitHub Actions 自动归档价格 + 透明返佣声明 + AutoDL 诚实对照”写清楚，反而最容易获得点赞和收藏。

---

## 标题（三选一）

- **方案 A（推荐）**：`[开源分享] 做了一个纯静态零后端的云 GPU 实时比价与精确显存计算器：支持 config.json KV Cache 算账、每日价格历史归档与三方 TCO 对比`
- **方案 B**：`不想再被“参数量 × 1.2”算错显存 OOM 了，我搓了个开源的云显卡比价 + 精确显存与 Token 算账器`
- **方案 C**：`开源一个小工具 GPU Radar：每日自动抓 Vast/RunPod 真实价格、算准 30 个大模型显存、以及“租卡 vs API vs 买卡”临界点`

---

## 正文

V 友们好，平时经常要在云上租卡跑 Qwen3、DeepSeek-R1、vLLM 或者 ComfyUI + Wan 2.1，但一直被三个痛点恶心到：

1. **绝大多数显存计算器太水**：几乎都在用 `参数量 × 0.5 × 1.2` 这种粗糙系数。实际上 32K 上下文下 GQA 和 DeepSeek MLA 的 KV Cache 差出好几倍，按旧计算器选 24G 卡，vLLM 一拉起来直接 CUDA OOM。
2. **比价站价格不真实且没有历史参照**：很多比价页面写着静态假价格，或者只给你推荐海外平台，不告诉你国内 AutoDL 卖多少钱、哪些海外平台支持支付宝/银联、哪些必须外币卡。
3. **不知道什么时候该租卡、什么时候该直接调 API**：天天挂着一张 4090 跑几万 Token 其实比调 DeepSeek/Qwen 官方 API 贵几十倍，到底日均多少 Token 才是盈亏临界点？

于是利用周末搓了一个**完全纯静态、零后端服务器、数据每日通过 GitHub Actions 自动抓档归档**的小工具：**GPU Radar v3.0**。

- 在线地址：`https://<your-domain-or-pages-url>/`
- 开源仓库：`https://github.com/<your-username>/gpu-price-radar`

---

### 里面做了 5 个比较实用的工程模块

1. **真实价格追踪 + 每日历史快照（不造假历史数据）**
   - 脚本每天自动拉取 Vast.ai 实时 API（过滤 `reliability ≥ 98%` 机器）和 RunPod 实时接口，算出每款卡的最低价、P25、中位数和按需底价，并归档到 `data/history/YYYY-MM-DD.json`。
   - **特意把国内 AutoDL 作为 `is_reference_only` 对照标尺**放进表格里（无合作无返佣），方便大家一眼看清：普通 4090 跑常规实验可能还是 AutoDL 便宜，但需要 A100/H100/H200/5090 或免实名拉取海外 HF/GitHub 资源时，Vast.ai（A100 80G ~$0.87/h）/ RunPod 的价格和网络优势有多大。

2. **基于真实 `config.json` 的三段式精确显存引擎**
   - 内置 30 个主流开源模型（Qwen3、DeepSeek-R1/V3、Llama-3.3、FLUX.1、Wan 2.1 等）从 HuggingFace `config.json` 扒出来的真实 `num_hidden_layers`、`num_key_value_heads`、`head_dim`。
   - 对 **DeepSeek MLA 架构**单独按 `L × (kv_lora_rank + qk_rope_head_dim)` 算 KV Cache，权重按量化分组 metadata 开销计算，并拆出分段进度条联动筛选下方最便宜的可运行显卡。

3. **5 个开箱即用的 Docker 一键部署模板 + 排坑清单**
   - 收录了 `Ollama + Open WebUI`、`ComfyUI + FLUX.1-dev`、`vLLM OpenAI API`、`Unsloth + JupyterLab`、`Wan 2.1 视频生成` 5 套实战模板，直接给出精确端口、最低磁盘防爆提醒、`HF_HUB_ENABLE_HF_TRANSFER=1` 满速拉模型命令，以及多卡 4090 的 `NCCL_P2P_DISABLE=1` 坑位。

4. **「租卡 vs 调官方 API vs 自己买卡」三方算账器**
   - 输入你的日均百万 Token 量、输入输出比例和每天活跃时长，直接算出：
     - 租卡每百万 Token 成本（基于各卡真实 tokens/s 吞吐基准）
     - DeepSeek / 百炼 Qwen / OpenRouter API 成本
     - 自购双卡 3090 / 4090 / 5090 / Mac Studio 按 24 个月折旧 + 电费算下来的回本周期与盈亏平衡线。

5. **中文出海算力避坑指南**
   - 汇总 Vast / RunPod / DigitalOcean / Vultr / Lambda / AutoDL 的支付方式矩阵（支付宝/银联/双币卡/USDT）、KYC 要求、以及“Stop 关机不等于 Destroy 销毁，照样扣硬盘钱”的常见扣费陷阱。

---

### 透明说明

- 网站全站静态 HTML + Vanilla JS，无任何追踪 Cookie（最多用一个极简无 Cookie 计数器统计点击）。
- 部分海外平台（Vast.ai、RunPod、DigitalOcean、Vultr）的直达按钮带有我的个人邀请参数，点击不会让你多花一分钱（RunPod 和 DO 会额外送新用户 $5–$200 试用金），用来覆盖我买域名和折腾的时间成本；AutoDL 与 Lambda 等无合作平台保持纯净链接。

欢迎各位 V 友试算一下自己的常用模型，如果发现哪款卡的实测 `tokens/s` 或某个模型 `config.json` 显存算得有偏差，欢迎在评论区或 GitHub 提 Issue 拍砖，我会持续校对基准数据！
