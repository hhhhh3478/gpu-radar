# GPU Radar v3.0 — 零成本上线、挂返佣与冷启动实操手册

本仓库是按照《GPU Radar：可行性评估与落地执行计划》完整重构的 **v3.0 生产级版本**，纯静态零服务器成本（托管于 GitHub Pages，每日由 GitHub Actions 自动拉取实时行情、归档历史价格快照并重新生成 300+ 个模型×显卡 SEO 页面）。

---

## 一、v3.0 核心竞争壁垒（已完成构建与核验）

1. **多源免鉴权实时价格 + 每日历史快照库 (`T0.2 + T0.3 + T1.4`)**
   - `scripts/update_prices.py` 直接拉取 **Vast.ai 分卡全量公开接口**、**RunPod GraphQL 实时接口**、**Vultr 公开 API**、**DigitalOcean / Lambda 官网价格页** 及实时汇率接口，彻底告别手填错价与 64 条截断库存问题。
   - 每条报价均附带 `source` 官方链接与 `checked_at` 核验时间戳，并提供 **AutoDL 国内算力对照基准（无返佣）**。
   - `scripts/archive_history.py` 每天自动归档真实快照至 `data/history/YYYY-MM-DD.json`，驱动前端 **7 / 30 / 90 天价格走势与分位图**。

2. **30 个主流大模型 `config.json` 精确显存引擎 (`T1.1`)**
   - `data/models_db.js` 收录 DeepSeek-R1/V3 (MLA 潜在注意力)、Qwen3 全系、Llama-3.3/4、Gemma-3、FLUX.1-dev、Wan2.1 视频等 **30 个模型真实结构参数**（层数、KV 头数、`head_dim`），实测核验最大误差 **< 8%**。

3. **5 套 Vast.ai / RunPod 一键部署模板中心 (`T1.2`)**
   - `data/templates_db.js` 内置 **Ollama + Open WebUI**、**ComfyUI + FLUX.1-dev**、**vLLM 高并发 API**、**Unsloth 微调**、**Wan 2.1 视频生成** 5 套实战模板，点击部署按钮自动拼接你的推广 `ref_id` / `ref`（Vast 官方支持公开模板链接计入终身返佣），附带中文分步教程与防扣费排坑提醒。

4. **“租海外云卡 vs 调官方 API vs 自己买卡”三方算账器 (`T1.3`)**
   - `data/benchmarks_tco.js` 基于 Koyeb / vLLM / llama.cpp 等 8 处公开基准出处，输入日均 Token 用量即可对比每百万 Token 成本、盈亏平衡日均 Token 线，以及自购 3090 / 4090 / 5090 / Mac Studio 的 **24 个月残值折旧回本周期**。

5. **中文开发者出海指南 + 300 页模型×显卡 SEO 矩阵 + 冷启动文稿 (`T2.1 + T2.2 + T2.3`)**
   - `seo/` 目录由 `scripts/build_seo_pages.py` 自动生成 **30 模型 × 10 显卡 = 300 个高质量静态着陆页** 与 `sitemap.xml`。
   - `marketing/` 目录已备好可直接修改发布的 **知乎 5 篇干货回答、V2EX 发布帖、小红书/B站 3 套脚本、Show HN 与 r/LocalLLaMA 英文帖（含合规返佣声明）**。

---

## 二、3 步完成上线与挂返佣

### 第 1 步：填入你的 4 大平台返佣 ID 与免费统计码 (`T0.4 + T0.5`)
打开根目录 [`affiliate_config.js`](./affiliate_config.js)：
1. 将引号中的占位符替换为你免费注册拿到的推广 ID（未替换前，系统会自动剥离占位符，保证链接正常打开不报错）：
   - **Vast.ai**（0门槛，拿用户终身消费 3%，PayPal / Wise 提现）：https://cloud.vast.ai/referrals/ → 替换 `YOUR_VAST_ID`
   - **RunPod**（新客抽 $5–$500 赠金，满 25 人升 10% 现金返佣）：https://www.runpod.io/console/referrals → 替换 `YOUR_RUNPOD_ID`
   - **DigitalOcean**（送新客 $200 试用金，拿前 12 个月 10% 现金返佣）：https://www.digitalocean.com/partners/affiliate-program → 替换 `YOUR_DO_ID`
   - **Vultr**（每带来 1 位活跃付费新客最高奖 $100）：https://my.vultr.com/affiliate/ → 替换 `YOUR_VULTR_ID`
2. （推荐）免费开启访问与“租用”按钮外链点击统计：
   - 前往 https://www.goatcounter.com 免费注册站点（如 `gpuradar.goatcounter.com`），把站点代号填入 `affiliate_config.js` 的 `goatcounterCode: "gpuradar"`，无需 Cookie 弹窗即可统计每日 PV 与各平台外链点击数（事件名 `out-vast-...` / `out-runpod-...`）。

### 第 2 步：推送到 GitHub 并开启 GitHub Pages (`T0.1`)
1. 确保公开仓库 `https://github.com/hhhhh3478/gpu-radar` 已创建并推送 `main` 分支。
2. 进入仓库 **Settings → Pages**，在 **Build and deployment → Source** 选择 **`GitHub Actions`**。
3. 进入仓库 **Actions** 标签页，启用 Workflows 并手动点击一次 `Update Live GPU Prices & Deploy Free to GitHub Pages` → **Run workflow**。
   - 约 1 分钟后，`https://hhhhh3478.github.io/gpu-radar/` 即可公网访问！
   - 此后每天北京时间 **10:00 (UTC 02:00)** 会自动更新实时价格、写入 `data/history/` 历史快照并重发整站。

### 第 3 步：提交 Google Search Console 与冷启动分发 (`T2.1–T2.3`)
1. 打开 [Google Search Console](https://search.google.com/search-console)，添加网址前缀 `https://hhhhh3478.github.io/gpu-radar/`（通过 HTML 文件或 meta 标签验证）。
2. 在左侧 **站点地图 (Sitemaps)** 提交 `sitemap.xml`（共收录首页 + 目录页 + 300 个模型×显卡页）。
3. 打开 [`marketing/`](./marketing/) 目录，按每周 2–3 篇节奏在知乎、V2EX、小红书/B站、Hacker News / Reddit 发布实测省钱指南。

---

## 三、第 30 天复盘止损 / 加码标准

| 指标 | 继续加码（进入阶段 3：降价提醒机器人） | 调整分发方向 | 果断止损 / 转型 |
| :--- | :--- | :--- | :--- |
| 月访问量 (UV/PV) | ≥ 1,500 | 300 ～ 1,500 | < 300 |
| “租用 / 一键模板”外链点击 | ≥ 50 | 10 ～ 50 | < 10 |
| 走链接注册并付费人数 | ≥ 3 | 1 ～ 2 | 0 |
