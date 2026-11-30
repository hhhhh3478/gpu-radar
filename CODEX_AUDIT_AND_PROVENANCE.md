# GPU Radar v3.0 — 项目来源说明与 Codex 独立复核指南 (Provenance & Audit Dossier)

本文档专为第三方代码与数据审计（OpenAI Codex / 人工复核）编写，完整披露本项目的**演进背景、代码作者与多模型生成来源、外部数据采集链路、数学估算假设边界**以及**上线前重点复核清单**。

---

## 一、项目背景与商业模式来源

1. **项目定位**：面向中文 AI 开发者（兼顾英文双语切换）的**零后端成本云显卡实时比价、大模型精确显存选卡、一键部署模板与百万 Token 三方成本算账静态站**（计划部署于 GitHub Pages：`https://hhhhh3478.github.io/gpu-radar/`）。
2. **合法变现路径**：通过海外主流 GPU 云厂商官方公开推广计划获取合规返佣（用户端零溢价，部分平台附赠新客体验金）：
   - **Vast.ai**：被推荐用户终身消费额的 3%（75% 可通过 PayPal / Wise 提现），官方明确支持**公开部署模板链接 (`template_id` + `ref_id`)** 追踪返佣。
   - **RunPod**：初始 3%–5% 算力返赠，累计满 25 名付费新客升级 PartnerStack 10% 现金分成（6 个月）。
   - **DigitalOcean**：新客享 \$200 试用额度，推广者获前 12 个月消费 10% 现金返佣。
   - **Vultr**：CPA 模式，每位活跃付费新客最高奖励 \$100。
   - **诚实对照基准（无返佣）**：Google Colab 免费 T4 与国内 **AutoDL** 在数据与界面中均显式标记 `is_reference_only: true` / `region_type: "cn_ref"`，不挂载任何推广参数，仅作公允横向对比标尺。
3. **版本演进历史**：
   - `v1.0 / v2.0`（已废弃）：早期快速原型，仅含单张比价表 + 粗略参数系数显存估算，存在部分手填目录价偏差（如旧版 RunPod 4090 Secure 手填为 \$0.69，实测为 \$0.89）、Vast.ai 接口单次 64 条截断库存误导、缺乏竞争壁垒等问题。
   - `v3.0`（当前待复核版本）：严格依照审定通过的《GPU Radar：可行性评估与落地执行计划》（Claude / Cloud 5.5 规划方案），推倒重做为五大核心模块。

---

## 二、代码生成来源与开源合规性（Code Provenance & License Cleanliness）

- **100% 原创生成，无闭源/GPL 污染**：仓库内全部代码、样式、计算公式与营销文案均在本工作空间内全新编写，**未复制任何竞品站点（如 `getdeploying.com`、`llmconfigurator.com`、`gpufinder.dev`）的前后端源码或私有抓取数据库**。
- **零第三方运行时与供应链依赖**：
  - **前端**：纯原生 HTML5 + Vanilla CSS (`styles.css`) + 原生 JavaScript (`affiliate_config.js`, `app.js`, `data/*.js`)，无 `node_modules`、无第三方打包器。默认仅加载 Google Fonts 样式；统计脚本（GoatCounter / Cloudflare Web Analytics）默认留空不加载，仅当站长手动填入站点 ID 后按需注入。
  - **构建与采集脚本**：仅依赖 **Python 3.12 标准库**（`urllib.request`, `json`, `re`, `datetime`, `pathlib`, `xml.etree.ElementTree`），无任何第三方 `pip` 依赖包，杜绝供应链投毒风险。
- **多代理模块分工明细**：
  1. **主控架构与验收 (`Antigravity Orchestrator`)**：编写架构契约 [`ARCHITECTURE.md`](./ARCHITECTURE.md)、基础视觉令牌 [`styles.css`](./styles.css)、上线手册 [`README_零成本上线与挂返佣教程.md`](./README_零成本上线与挂返佣教程.md) 及自动化验收套件 [`scripts/verify_accuracy.py`](./scripts/verify_accuracy.py)。
  2. **实时价格与历史归档 (`Gemini Pro Subagent #1`)**：编写 [`scripts/update_prices.py`](./scripts/update_prices.py)、[`scripts/archive_history.py`](./scripts/archive_history.py) 与 [`.github/workflows/deploy_site.yml`](./.github/workflows/deploy_site.yml)，产出 [`prices.json`](./prices.json)、[`prices_data.js`](./prices_data.js) 及 [`data/history/`](./data/history/)。
  3. **显存架构公式、TCO 算账与交互前端 (`Gemini Pro Subagent #2`)**：编写 [`data/models_db.json`](./data/models_db.json) / [`models_db.js`](./data/models_db.js)、[`data/benchmarks_tco.json`](./data/benchmarks_tco.json) / [`benchmarks_tco.js`](./data/benchmarks_tco.js)，以及前端主程序 [`index.html`](./index.html) 与 [`app.js`](./app.js)。
  4. **返佣统计、部署模板、300 页 SEO 与推广文稿 (`Gemini Flash Subagent #3`)**：编写 [`affiliate_config.js`](./affiliate_config.js)、[`data/templates_db.json`](./data/templates_db.json) / [`templates_db.js`](./data/templates_db.js)、[`scripts/build_seo_pages.py`](./scripts/build_seo_pages.py)（生成 `seo/` 下 301 个页面与 `sitemap.xml`）及 [`marketing/`](./marketing/) 文稿。

---

## 三、外部数据源血统与真实性边界（Data Provenance — 请 Codex 重点核查）

### 1. 云显卡价格库 (`scripts/update_prices.py` → `prices.json`)
共 49 条报价，覆盖 10 款标准显卡型号（`t4-16g`, `l4-24g`, `rtx-3090`, `rtx-4090`, `rtx-5090`, `a6000-48g`, `l40s-48g`, `a100-80g`, `h100-80g`, `h200-140g`）：
- **免鉴权实时 JSON/GraphQL 接口（主力，高稳定）**：
  - **Vast.ai**：`https://console.vast.ai/api/v0/bundles/`，按显卡型号分批请求（`verified=true`, `rentable=true`, `num_gpus=1`, `reliability2>=0.96`, `limit=200`），按显存上下限剔除 48GB 魔改 4090 和 40GB A100，并过滤 `<$0.03/h` 异常挂单，计算底价与 P25/中位数/P75。
  - **RunPod**：`https://api.runpod.io/graphql`（公开 `gpuTypes` 查询，无需 API Key），实时提取 Community (`spot`) 与 Secure (`ondemand`) 价格。
  - **Vultr**：`https://api.vultr.com/v2/plans?per_page=500`（公开 v2 接口），实时提取 `vcg-*` GPU 实例月费/时薪。
  - **实时汇率**：`https://open.er-api.com/v6/latest/USD`（备选 `api.frankfurter.app`）。
- **官网定价页 HTML 实时解析 + 核验目录兜底（中度脆弱，需关注）**：
  - **DigitalOcean** (`https://www.digitalocean.com/pricing/gpu-droplets`) 与 **Lambda** (`https://lambda.com/pricing`) 通过正则提取官网页面公开时薪；若未来官网改版导致提取失败，脚本会自动回退至内置核验目录值并把 `source_type` 降级标记为 `"verified_catalog"`。
- **静态核验目录值 (`verified_catalog` / `cn_ref`)**：
  - Google Cloud (T4/L4/A100/H100 Spot & On-Demand)、Google Colab 免费版，以及国内 AutoDL 基准价（按人民币区间均价除以实时汇率折算 USD）。

### 2. 每日历史价格归档 (`scripts/archive_history.py` → `data/history/`)
- 仓库内仅保存真实抓取生成的当日快照 [`data/history/2026-11-29.json`](./data/history/2026-11-29.json)（`total_days: 1`），**未伪造任何过去 7/30/90 天的历史假数据**。
- 上线后由 GitHub Actions 每天 `UTC 02:00` 自动运行并提交新快照；未满多天前，前端走势组件展示首日锚点与当日跨平台价格分位带（底价 / P25 / 中位数 / P75 / 按需最低价）。

### 3. 30 模型结构参数与精确显存公式 (`data/models_db.json` & `models_db.js`)
- 30 款模型的 `num_hidden_layers`、`hidden_size`、`num_attention_heads`、`num_key_value_heads`、`head_dim` 及 MoE / DeepSeek MLA (`kv_lora_rank=512`, `qk_rope_head_dim=64`) 参数均对照 HuggingFace 官方模型仓库 `config.json` 录入。
- **已知物理近似与边界（供 Codex 审计）**：
  1. 权重量化字节系数（如 `Q4_K_M = 0.56 B/param`, `FP8 = 1.05 B/param`）包含了 GGUF/AWQ scale group 元数据平均开销，个别小词表或超大词表模型可能存在 2%–6% 偏差。
  2. 图像/视频扩散模型（`FLUX.1-dev`、`Wan2.1-T2V-14B/1.3B`）无自回归 KV Cache，代码中采用“DiT 权重 + 文本编码器（Wan2.1 默认 offload umT5）+ VAE + 时空潜变量激活峰值”分段公式，对 63 个社区实测基准点的最大相对误差为 **7.74%**。

### 4. 吞吐量与三方算账 (`data/benchmarks_tco.json` & `benchmarks_tco.js`)
- 包含 28 组带明确公开出处的实测 `tokens/s` 数据（`method: "measured_benchmark"`）；其余未直接命中的“模型×显卡×量化”组合通过显存带宽与算力上限物理模型 `estimateThroughput()` 推算（显式返回 `method: "bandwidth_compute_roofline"`，不冒充实测值）。

### 5. 一键部署模板 (`data/templates_db.json` & `templates_db.js`)
- 5 套模板使用的 Docker 镜像均为公开官方/主流社区镜像。
- **上线前必检项**：`vast_template_hash`（如 `5d2c8df8e0d0ab7d1a7a3ed0f9105637` 等）与 `runpod_template_id` 指向平台公开模板库；正式发布前建议站长登录 Vast.ai 与 RunPod 实机点击验证一次模板落地页是否处于最新可用状态。

---

## 四、建议 Codex 执行的复核清单与一键验证命令

请 Codex 从以下 5 个维度进行独立严格审查：

1. **安全与隐私审计**：
   - 检查是否存在任何硬编码凭证、API Key 或私有路径残留。
   - 检查 `app.js`（`innerHTML` 渲染处是否全部经过 `escHtml()` 转义）、`scripts/build_seo_pages.py`（是否全部经过 `html.escape`）是否存在 DOM XSS 或属性注入漏洞。
   - 检查 `affiliate_config.js` 的 URL 解析与参数拼接在未填 ID（`YOUR_..._ID`）与填入真实 ID 两种状态下是否正确且安全（外链是否具备 `rel="noopener"`）。
   - 检查 `.github/workflows/deploy_site.yml` 是否存在 GitHub Actions 权限过大或命令注入风险。
2. **双端公式一致性审计**：
   - 核对 `data/models_db.js` / `data/benchmarks_tco.js`（前端 JS）与 `scripts/build_seo_pages.py`（后端静态页生成 Python）中的显存、吞吐量与每百万 Token 成本计算结果是否严格一致。
3. **数据抓取稳健性审计**：
   - 检查 `scripts/update_prices.py` 在外部单个 API 超时、限流或返回空列表时，是否能安全降级而不破坏现有 `prices.json` 或导致 GitHub Actions 构建崩溃。
4. **SEO 与结构化数据质量审计**：
   - 抽检 `seo/` 下生成的 HTML 页面标题、Canonical URL、JSON-LD (`TechArticle` + `FAQPage`) 合法性以及 `sitemap.xml` 路径是否与目标 GitHub Pages 子路径 `/gpu-radar/` 完全匹配。
5. **一键运行自动化核验命令**：
   ```bash
   # 1. 校验全部 JS 语法
   node --check affiliate_config.js && node --check app.js && node --check data/models_db.js && node --check data/benchmarks_tco.js && node --check data/templates_db.js

   # 2. 重新生成 300 个 SEO 页面并测试耗时与幂等性
   python3 scripts/build_seo_pages.py

   # 3. 运行全量验收标准断言脚本（核验 49 条报价元数据、30 模型 63 组显存误差 <=10%、300 页 SEO 与 Sitemap）
   python3 scripts/verify_accuracy.py
   ```


## 2026-11-30 独立审计修订状态

已加入：JSON-LD 脚本闭合防护、外链协议/部分平台域名校验、关键 DOM 字段转义、返佣占位符判断修复、DigitalOcean 配置链接统一、非有限/负价格拒绝、抓取失败保留旧报价及 checked_at、空历史拒绝、文件级原子替换、不可行方案排序过滤及超产能 Token 分母修正。Vast 可靠性阈值改为 98%；查询上限 200 条是采样，不是全市场统计。

部署命令不再提供公开固定密码，必须预设随机 VLLM_API_KEY。模板与返佣账户仍未实机验证，不保证一键启动或佣金入账。统计关闭时仍可能请求 Google Fonts；本地记录事件/目标/时间，配置第三方统计后产生第三方请求，不能称为零数据外传。

验证：原 verify_accuracy.py 通过；scripts/test_audit_regressions.py 离线回归测试覆盖价格非法数值、空归档保护、全部网络失败保留旧报价、JSON-LD、链接、返佣配置及方案可行性。63 个参考点是仓库内对照，不代表本次独立实机测量。

剩余限制：价格副本目前是逐文件原子替换，不是多文件事务；历史结构损坏的隔离未覆盖所有字段；买卡容量采用保守单并发估计，电耗/回本仍为近似；Python 静态页经济摘要不是全参数三方引擎（完整 Python 入口 calc_three_way_tco 直接调用 JS）。Actions 已隔离部署权限、限制发布目录并加入回归门禁，但 action 引用仍为版本标签。尚未执行真实云部署、模板有效性、返佣归因或 GitHub Actions 线上运行。

## 五、交给 Gemini 的独立复核材料：原始发现、修复与争议点

本节记录 2026-11-30 本聊天内的审计与修改，不是已经获得另一位审计员认可的结论。请 Gemini 直接检查当前代码，逐条评估发现是否成立、严重程度是否合理、修复是否完整以及是否引入回归。不得仅凭原验收脚本通过就认定上线就绪。本目录当时不是 Git 仓库，没有可用于还原修复前代码的提交记录；以下“原始行为”依据本次修改前读取的代码及隔离测试输出。`audit_results.txt` 为修复前记录；当前代码已变化，不能要求旧探针仍复现旧漏洞。

### 1. 安全与隐私原始发现

| 编号 / 原建议级别 | 原始问题、位置与证据 | 当前处理及 Gemini 应判断的边界 |
| --- | --- | --- |
| S01 / P1 | `data/templates_db.json`、JS 副本的 vLLM 复制命令监听 `0.0.0.0`，使用公开固定 `sk-gpuradar-replace-me`。这是不安全默认值，不是泄露了真实账户密钥。 | 改为要求预先设置 `VLLM_API_KEY`，未设置时报错。检查环境变量示例中的 `GENERATE_RANDOM_KEY_AT_STARTUP` 是否仍会被用户误当作有效密钥；应补可执行的随机密钥生成和保存指引。不要把当前修改描述为已经自动生成密钥。 |
| S02 / P2 | `scripts/build_seo_pages.py` 将 `json.dumps` 结果直接嵌入 JSON-LD script。模型名 `</script><script>alert(1)</script>` 可突破 script 边界；在内存中渲染复现，未污染真实模型库。 | 增加 `<` 的 JSON Unicode 转义，回归测试通过。触发依赖构建数据被污染，没有发现匿名访客写入入口；请评估威胁模型和严重程度。 |
| S03 / P2 | `app.js` 对模型参数量、层数、头数等字段直接插入 `innerHTML`，仅假设字段为数值，未统一验证。 | 转义了部分关键字段，尚不能保证所有 HTML 插值均已覆盖。需审查完整 DOM sink 与数据类型边界，特别是 SVG、数值样式及其他数据库字段。 |
| S04 / P2 | `buildAffiliateUrl` 接受危险协议；HTML 转义不会过滤 `javascript:`。原测试返回 `javascript:alert(1)?ref_id=...`。 | 加入 HTTPS 和部分平台域名校验，前端部分来源链接也校验协议。此证据证明未拒绝危险协议，不等同于已证明所有浏览器、所有拼接结果均可执行。检查全部 href、未知 provider、重定向及平台域名兼容性。 |
| S05 / 加固项 | 工作流一个任务同时持有 contents/pages/id-token 写权限，上传 `.`；缺少验证门禁、并发控制，Actions 未固定 SHA。未发现把外部事件文本直接插入 shell 的命令注入。 | 拆分 build/deploy 权限、关闭 checkout 凭据持久化、增加验证与并发控制、白名单打包 `_site`。仍未固定 SHA，也未在线运行 Actions。检查提交步骤的凭据处理与分支保护兼容性；不要称原工作流已发生凭据泄露。 |
| S06 / 披露项 | 未发现真实硬编码访问令牌或私钥。默认统计关闭，但 Google Fonts 产生外部请求；本地计数记录平台、目标、事件与时间。 | 文档补充隐私边界。Google Fonts 未移除，第三方统计未做网络抓包；“无 Cookie”不是“无外传”。 |

### 2. 数值、双端一致性及决策原始发现

| 编号 / 原建议级别 | 原始问题与可复核证据 | 当前处理及剩余问题 |
| --- | --- | --- |
| N01 / P2 | 30 模型 × 10 显卡 × 6 量化 × 4 卡数，共 7,200 组；480 个 KV 字段、20 个总显存字段不同，最大 0.01 GB。例：Qwen3-8B KV 1.12（Python）/1.13（JS）。测试范围内吞吐量与 fit 布尔值一致。 | Python 改为模拟 JS 正数半入舍入，复测同矩阵零差异。不是所有参数域证明；浮点极值、不同 context/batch、非默认图像设置和容量阈值附近应增加测试。 |
| N02 / P2 | JS 支持 resolution、frames、offloadTextEncoder 等，Python 显存入口未完整支持；零/负/非有限值及小数卡数处理不一致。 | JS 与 Python 增加部分正整数检查，尚未完成全参数统一。请逐个比对入口与默认值语义，尤其 JS `||` 对零值的处理。 |
| N03 / P1 | `calcThreeWayTCO({modelId:'deepseek-r1-671b',dailyTokens:1e9})` 原返回云显存不足、云产能不足、本地显存不足，仍选 buy_hardware 为最省钱。 | 排名先过滤云显存/产能，本地用单并发吞吐量作保守容量门槛。需要检查本地输入/输出混合负载、运行时长、不可行方案的回本数字是否仍被展示，以及 API 是否确实提供等价模型。 |
| N04 / P1 | Qwen3-32B、单 4090、$0.34/h、日均 1e8 Token：满载底价 $0.317/百万，实际价却 $0.082/百万，同时 capacity_sufficient=false。原因是最多计费 24h，却除以全部需求。 | 改用需求与可交付容量较小者作分母，并从推荐中排除产能不足方案。需评估 UI 是否明确区分“已交付单位成本”和“满足全部需求成本”；未实现自动扩容模型。 |
| N05 / P2 | Python 静态页只有固定 8h 的租卡/API 摘要，没有买卡、电费、缓存与动态时长。上述示例旧临界量分别约 954 万/天（Python）和 2,863 万/天（JS）；租卡底价高于 API $0.285/百万，仍断言超过阈值租卡省钱。 | 加入“API 价格必须高于租卡底价”的条件，静态页无交点显示不适用；新增 Python `calc_three_way_tco` 调用 JS 的入口。但 SEO 摘要仍走独立简化公式，该入口未使整个静态页自动统一。剩余工作包括零 API 价格、缓存、全天开机、容量及回本条件。 |
| N06 / P2 | FLUX/Wan 的采样/帧吞吐代理值被当成文本 Token，和文本 API 每百万价格比较，单位不成立。 | JS 三方入口拒绝该类模型，生成的 SEO 删除 Token 经济章节。仍应检查标题、FAQ、JSON-LD、显存结论和其他页面位置是否继续把代理值标成 tok/s；不能将章节删除理解为所有文案已纠正。 |

### 3. 抓取与历史原始发现

| 编号 / 原建议级别 | 原始证据 | 当前处理及待审查点 |
| --- | --- | --- |
| D01 / P1 | 在临时目录模拟全部 JSON 接口超时、HTML 不可解析，以及全部 JSON 返回空对象，两种情况均成功覆盖输出为 22 条目录报价，丢失旧 Vast/RunPod 报价，时间改为本次运行。 | 以 ID 合并旧报价，失败/目录回退时保留旧值与 checked_at，标记 stale/fetch_attempted_at。新增超时回归验证保留原 49 条。需检查空响应、部分 SKU 缺失、接口恢复后 stale 清除、FX 失败以及目录价永远不更新等边界。 |
| D02 / P2 | 原 validate_offers 接受 NaN、Infinity、负价格。默认 json.dumps 允许输出非标准 JSON 数字。 | 价格和中位数检查有限非负，序列化 allow_nan=False。仍需补分位数、有序关系、付费零价、上界、汇率及全 schema 校验。 |
| D03 / P2 | 三份价格依次直接覆盖；归档也直接覆盖。实测空 offers 可覆盖同日有效快照；历史 JSON 损坏会中断聚合。 | 改为逐文件原子替换、拒绝空快照/非法价格、跳过不可解析历史。未实现多个文件共同提交；结构合法但字段损坏的历史仍可能失败。 |
| D04 / P2 | 工作流额外调用 archive_history，而 update_prices 内部已经调用，重复归档。 | 删除工作流额外归档步骤；仍需核对失败重试与同日多次执行的保留策略。 |
| D05 / 契约偏差 | Vast 查询可靠性下限原为 96%，架构示例为 98%；limit=200 无分页，所谓全量统计不成立。一个子查询异常还可能丢弃整次 Vast 结果。 | 阈值改为 98%，部分表述改采样。未实现分页/每子查询独立容错，其他文档与注释可能残留“全量”。请判断 98% 是强制要求还是文档示例；不应假设阈值提高没有覆盖率代价。 |

### 4. 返佣、模板与统计原始发现

| 编号 | 原始证据 | 当前处理及不确定性 |
| --- | --- | --- |
| A01 | 原首页平台链接、5 套模板共 10 个平台链接，以及 300 页的 2,070 个返佣锚点，在占位符与模拟真实格式 ID 两种状态下通过基本协议/占位符/noopener 检查；特殊字符正确编码。 | 这是本地构造检查，不是实际账户注册、模板启动、跳转最终内容或佣金入账验证。修改后应重新做全量组合检查。AutoDL/Colab 默认无返佣。 |
| A02 | 全局替换 YOUR_VAST_ID 会同时修改 placeholder，使 isAffiliateConfigured 返回 false。原测试首页 URL 可能仍带 ID，但模板 customUrl 可能不再注入。 | 移除动态 placeholder 相等判断，保留 YOUR_*_ID 模式判断，回归通过。检查只改 URL、只改 ref_id、两者冲突及未知平台等情况。 |
| A03 | DigitalOcean 首页使用 m.do.co/c/ID，SEO 给定价页加 refcode；没有证据证明任意定价页的 refcode 能归因。 | 统一使用配置 ID 的短链。这是保守路由调整，不是已经证明旧路径无效或新账户必能返佣。应优先直接使用后台实际提供的完整推荐链接。 |
| A04 | 三套用途不同的 RunPod 模板共用 runpod-torch-v240；Vast hashes 未实机核验，不能从 URL 语法推断镜像/端口/启动命令正确。 | 部分 CTA/标题标记待核验，模板 ID 本身未替换为已证明有效的 ID。应核实全部宣传语，保留人工部署指引，不保证一键可用。 |
| A05 | 支付指南推荐链接没有对应事件绑定；代码调用 Zaraz，但仅加载 Cloudflare Beacon 不会自动创建 Zaraz 自定义事件接口。 | 增加指南链接事件委托；Cloudflare 自定义事件链路仍未实现和实测。检查是否漏记、重复记录及 DigitalOcean 改短链后的平台识别。 |

参考平台一手说明（本次审计曾查询，不代表账户级验证）：

- DigitalOcean 要求使用团队后台的专属链接：https://docs.digitalocean.com/platform/teams/how-to/refer-others/
- Vast 建议从实际公开模板复制 referral link：https://github.com/vast-ai/docs/blob/main/guides/reference/referral-program.mdx

### 5. 验证范围、复跑命令和交付判断

已执行的本地结果：Python 3.11.3 / Node 24.18.0；原 build/verify 均通过，生成 300 专题页 + 目录、302 Sitemap URL；修复前重复生成哈希一致、300 页 JSON-LD 可解析、canonical 子路径匹配、两份 prices.json 相同。修复后新增 5 个回归方法通过，7,200 组公式矩阵零差异。JSON-LD 可解析并不能证明 HTML script 边界安全；63 个参考点误差 7.74% 仅是仓库内对照，不是本次独立实机测量或来源认证。

建议 Gemini 在项目根目录复跑（本节写入时未为纯文档改动重跑代码测试）：

```powershell
$env:PYTHONUTF8=1
python scripts/build_seo_pages.py
python scripts/verify_accuracy.py
python scripts/test_audit_regressions.py
python scripts/check_formula_parity.py
node --check affiliate_config.js
node --check app.js
node --check data/models_db.js
node --check data/benchmarks_tco.js
node --check data/templates_db.js
python scripts/package_site.py
```

不要把 `audit_probe.py` 当作修复后的验收套件：其中保留了预期漏洞仍存在时的探针，空归档现在会主动抛错。网络异常测试应继续隔离，不为验证而覆盖生产 prices.json。当前测试不包含浏览器端端到端交互、真实云部署、真实返佣、Actions 在线执行或完整恶意输入 fuzzing。

请 Gemini 输出逐项评议：**成立 / 部分成立 / 不成立 / 证据不足**，引用当前代码具体位置；对修改标注 **完整 / 部分 / 无效 / 引入新问题**，给出最小复现、严重性理由与修改建议。重点挑战本节中的假设，不要默认接受 Codex 的 P1/P2 分类或“公式物理准确”措辞。用户要求修复全部问题，但当前实际状态是部分修复且存在以上明确未收口事项，不能宣称已全部完成或可直接上线。
