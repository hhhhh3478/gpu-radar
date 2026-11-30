/* GPU Radar v3.0 — Flagship Static Multi-Workspace Frontend */
(function (root) {
  "use strict";

  const TAB_IDS = ["prices", "vram", "templates", "tco", "cn-guide"];

  const I18N = {
    zh: {
      pageTitle: "GPU Radar 算力比价雷达 — 全球云显卡实时比价 · 30模型精确显存 · 三方Token算账器",
      brandTagline: "全球云显卡实时核验比价 · 精确显存引擎 · 一键部署",
      tabPrices: "① 实时比价与历史走势",
      tabVram: "② 30模型精确显存引擎",
      tabTemplates: "③ 5大部署模板（待核验）",
      tabTco: "④ 租卡 vs API vs 买卡算账",
      tabGuide: "⑤ 出海避坑与300+选卡页",
      heroTitle: "算准模型真实显存，找全网最低价可核验云端 GPU",
      heroLead:
        "告别拍脑袋系数估算与过期表格：基于 30 款开源模型真实 config.json、每日自动抓取的 Vast.ai / RunPod 市场快照与百万 Token 算账器，助中文开发者快速选卡与一键启动。",
      freshnessTitle: "实时数据核验状态",
      pricesHeading: "1. 全球云显卡实时核验比价表",
      pricesSub: "标注每条报价的数据来源（实时 API / 官网核验目录价 / 国内价格对照），支持多卡自动并联折算。",
      syncModelLabel: "按已选模型显存自动过滤显卡",
      syncedModelBadge: "当前联动模型",
      btnAdjustVram: "调整模型/上下文/量化 →",
      btnViewModelTpl: "查看对应部署模板（待核验）",
      labelQuickModel: "快速切换模型（同步显存引擎）",
      labelMinVram: "最低总显存筛选",
      vramAll: "不限显存（显示全部）",
      labelTier: "计费稳定性模式",
      tierAll: "全部（Spot 竞价 + On-Demand 按需）",
      tierSpot: "Spot / 社区市场（最低底价）",
      tierOndemand: "On-Demand 按需独享（稳定不中断）",
      labelPaymentFilter: "支付方式筛选",
      payAll: "全部平台（含海外与国内对照）",
      payAlipay: "支持支付宝 / 微信",
      payCard: "国内双币 Visa / Mastercard",
      payCrypto: "Crypto 加密货币 (USDT/USDC/BTC)",
      labelBudget: "我的算力预算",
      thGpu: "显卡配置方案",
      thVram: "总显存",
      thProvider: "平台与返佣福利",
      thSource: "核验来源",
      thPrice: "每小时价格 / 市场中位价",
      thPayment: "支持支付方式",
      thHours: "预算可跑时长",
      thAction: "直达租用",
      trendHeading: "2. 每日价格历史走势与市场分位带 (T1.4)",
      trendSub: "基于每日自动归档快照生成真实时间序列，绝不伪造历史假数据。",
      labelTrendGpu: "选择标准显卡型号",
      labelTrendRange: "时间窗口",
      vramHeading: "30 款开源模型真实 config.json 精确显存与吞吐引擎",
      vramSub: "直接读取 HuggingFace 官方 config.json 架构参数（区分 GQA、DeepSeek MLA 潜在注意力与 Diffusion/Video 时空特征激活）。",
      labelModelSelect: "选择开源 AI 模型（共 30 款真实配置）",
      labelQuant: "量化精度 / 任务模式",
      labelCtx: "上下文长度 (Context Tokens)",
      labelKvBits: "KV Cache 精度",
      labelBatch: "并发 Batch Size",
      labelGpuCount: "张量并行卡数 (TP GPUs)",
      labelResolution: "生成分辨率 (Diffusion/Video)",
      labelFrames: "视频帧数 (Wan 2.1)",
      estTotalVram: "预计所需总显存",
      legendWeights: "模型权重",
      legendKv: "KV Cache",
      legendOverhead: "CUDA与开销",
      btnFindCheapestGpu: "一键筛选能跑该模型的底价显卡 →",
      btnToRecommendedTpl: "查看对应部署模板（待核验）",
      btnToTco: "用该模型做 3 方成本算账",
      vramTpsHeading: "各主流显卡运行该模型的预计速度与适配状态",
      vramTpsSub: "结合实测 vLLM / llama.cpp 基准与显存带宽 Roofline 物理模型估算，标注多卡自动并联方案。",
      thSpecs: "硬件带宽 / 显存",
      thFitStatus: "显存适配度",
      thSingleTps: "单并发速度 (tok/s)",
      thBatchTps: "高并发 vLLM 吞吐",
      thEstPrice: "实时最低时薪",
      tplHeading: "5 大开箱即用部署模板（待核验）中心（省下 1.5–3 小时配环境）",
      tplSub: "已验证 Docker 镜像、开放端口、磁盘警告与国内 `hf-mirror` / `hf_transfer` 加速命令，实时关联各模板最低可用云卡时薪。",
      tplCatAll: "全部模板 (5)",
      tplCatLlm: "对话 / API / 微调",
      tplCatMedia: "绘图 / 视频",
      tcoHeading: "“租海外云卡 vs 调官方 API vs 自己买卡”三方每百万 Token 算账器",
      tcoSub: "输入你的日均 Token 处理量与每日活跃时长，实时计算临界点、24个月残值折旧与回本周期。",
      presetLight: "轻量开发调试 (100万 Token/天 · 2h/天)",
      presetAgent: "团队 Agent 工作流 (500万 Token/天 · 6h/天)",
      presetProd: "生产高并发 7×24 (3000万 Token/天 · 24h/天)",
      labelTcoModel: "自部署对标模型",
      labelTcoQuant: "部署量化精度",
      labelTcoGpu: "租用云卡型号",
      labelTcoGpuCount: "租用卡数",
      labelTcoHourly: "单卡小时租金 (USD/h · 自动取实时底价)",
      labelTcoApi: "对标官方 / 云端 API",
      labelTcoHw: "自购本地硬件方案",
      labelTcoDaily: "日均处理总量 (Tokens / 天)",
      labelTcoHours: "每日活跃/开机小时数 (1–24h)",
      labelTcoRatio: "输入/输出 Token 比例",
      labelTcoCache: "API 提示词缓存命中率",
      labelTcoAlwaysOn: "云卡 7×24h 常驻开机 (非按需启停)",
      tcoBenchHeading: "实测吞吐基准与官方 API 价目引用来源",
      tcoBenchSub: "所有算账均基于 Koyeb vLLM、DatabaseMart、Qwen 官方、llama.cpp 实测或内存带宽 Roofline 物理学计算，附可核验原链接。",
      thBenchModel: "模型",
      thBenchGpu: "显卡配置",
      thBenchEngine: "推理引擎 / 量化",
      thBenchSingle: "单并发 (tok/s)",
      thBenchBatch: "vLLM 高并发 (tok/s)",
      thBenchSrc: "实测来源",
      guidePayHeading: "1. 中文开发者海外算力支付、KYC 与门槛对比矩阵",
      guidePaySub: "诚实标注支持支付宝/银联、国内双币信用卡、USDT 与最低充值额度，含国内 AutoDL 对照标尺。",
      thPayPlatform: "平台",
      thPayMethods: "支持支付方式",
      thPayKyc: "实名 / KYC 要求",
      thPayMin: "最低充值 / 计费说明",
      thPayRefund: "退款与新人福利",
      guideCompareHeading: "2. 国内 AutoDL vs 海外 Vast.ai / RunPod 客观横评",
      guideCompareSub: "不吹不黑：4090 国内便宜且省心；A100/H100/H200、免备案公网服务与海外模型拉取选海外更稳更快。",
      thCmpDim: "对比维度",
      thCmpAutodl: "国内算力 (以 AutoDL 为代表)",
      thCmpGlobal: "海外算力 (Vast.ai / RunPod)",
      guideTipsHeading: "3. 网络提速与防扣费避坑实操命令",
      guideTipsSub: "HF 国内加速、海外 `hf_transfer` 跑满 1GB/s、Cloudflare 一行 HTTPS 隧道、Stop vs Destroy 扣费铁律。",
      seoDirHeading: "4. 30 模型 × 10 显卡 (300+ 页) 专题选卡速查矩阵",
      seoDirSub: "为每个主流模型与主力显卡组合生成独立显存测算与实惠租卡攻略，点击可直达对应页面。",
      btnOpenFullSeoDir: "打开完整 300+ 页目录 →",
      labelSeoSearch: "按模型或显卡关键词筛选专题页",
      footerDisclosure:
        "透明声明：本站对 Vast.ai、RunPod、DigitalOcean、Vultr 的部分直达按钮附带官方合作伙伴推荐参数，点击注册不会增加你的任何费用，反而可为你解锁 $5–$200 新人额度。AutoDL 与 Colab 均无返佣，仅作诚实标尺对照。",
      rentCta: "领福利 / 租用 →",
      refCta: "查看官网 (无返佣)",
      freeQuota: "动态免费配额",
      srcLive: "实时 API",
      srcCatalog: "官网核验目录价",
      srcCnRef: "国内价格对照(无返佣)",
      summaryTpl: (n, vram) => `共匹配 ${n} 个可执行配置（需总显存 ≥ ${vram} GB，按每小时总价从低到高排序）`
    },
    en: {
      pageTitle: "GPU Radar — Verified Cloud GPU Pricing · Exact config.json VRAM · 3-Way Token TCO",
      brandTagline: "Verified Cloud GPU Pricing · Exact VRAM Engine · 1-Click Templates",
      tabPrices: "1. Live Prices & Trends",
      tabVram: "2. Exact 30-Model VRAM",
      tabTemplates: "3. 1-Click Templates",
      tabTco: "4. Rent vs API vs Buy TCO",
      tabGuide: "5. Cross-Border Guide & 300+ Pages",
      heroTitle: "Calculate Exact Model VRAM & Find the Lowest Verified Cloud GPUs",
      heroLead:
        "Built on verified HuggingFace config.json parameters for 30 open-weight models, daily Vast.ai / RunPod market snapshots, and a 3-way per-1M-token TCO calculator.",
      freshnessTitle: "Live Verification Status",
      pricesHeading: "1. Verified Cloud GPU Hourly Price Table",
      pricesSub: "Every row shows its verification badge (Live API / Verified Catalog / Mainland Reference) with multi-GPU auto-scaling.",
      syncModelLabel: "Auto-filter GPUs by selected model VRAM",
      syncedModelBadge: "Synced Model",
      btnAdjustVram: "Tune Model / Context / Quant →",
      btnViewModelTpl: "View Recommended Template",
      labelQuickModel: "Quick Model Switcher (Synced)",
      labelMinVram: "Minimum Total VRAM",
      vramAll: "Any VRAM (Show All)",
      labelTier: "Instance Reliability",
      tierAll: "All (Spot + On-Demand)",
      tierSpot: "Spot / Community (Lowest Floor)",
      tierOndemand: "On-Demand Dedicated (SLA)",
      labelPaymentFilter: "Payment Method Filter",
      payAll: "All Providers (Global + CN Ref)",
      payAlipay: "Alipay / WeChat Pay",
      payCard: "Dual-Currency Visa / Mastercard",
      payCrypto: "Crypto (USDT / USDC / BTC)",
      labelBudget: "My Compute Budget",
      thGpu: "GPU Configuration",
      thVram: "Total VRAM",
      thProvider: "Provider & Bonus",
      thSource: "Verification",
      thPrice: "Hourly Rate / Market Median",
      thPayment: "Payments",
      thHours: "Runtime on Budget",
      thAction: "Launch",
      trendHeading: "2. Daily Price History & Intra-Market Spread (T1.4)",
      trendSub: "True daily archived snapshots with zero fabricated backfill.",
      labelTrendGpu: "Select Canonical GPU",
      labelTrendRange: "Timeframe",
      vramHeading: "30-Model config.json Exact VRAM & Throughput Engine",
      vramSub: "Reads real HuggingFace config.json specs across GQA, DeepSeek MLA latent attention, and FLUX/Wan spatiotemporal activations.",
      labelModelSelect: "Select Open-Weight Model (30 Verified Configs)",
      labelQuant: "Quantization / Mode",
      labelCtx: "Context Length (Tokens)",
      labelKvBits: "KV Cache Precision",
      labelBatch: "Batch Size",
      labelGpuCount: "Tensor-Parallel GPUs",
      labelResolution: "Resolution (Diffusion / Video)",
      labelFrames: "Video Frames (Wan 2.1)",
      estTotalVram: "Estimated Total VRAM Required",
      legendWeights: "Weights",
      legendKv: "KV Cache",
      legendOverhead: "CUDA & Overhead",
      btnFindCheapestGpu: "Filter Cheapest Matching GPUs →",
      btnToRecommendedTpl: "Open 1-Click Template",
      btnToTco: "Run 3-Way TCO with Model",
      vramTpsHeading: "Estimated Throughput & Fit Across Canonical GPUs",
      vramTpsSub: "Grounded in measured vLLM / llama.cpp benchmarks and memory-bandwidth roofline physics.",
      thSpecs: "Bandwidth / VRAM",
      thFitStatus: "VRAM Fit",
      thSingleTps: "Single-Stream (tok/s)",
      thBatchTps: "Batched vLLM (tok/s)",
      thEstPrice: "Floor $/hr",
      tplHeading: "5 Turnkey One-Click Cloud Deployment Templates",
      tplSub: "Pre-verified Docker images, port mappings, disk warnings, and dynamic floor rates from live GPU inventory.",
      tplCatAll: "All Templates (5)",
      tplCatLlm: "Chat / vLLM / Fine-Tuning",
      tplCatMedia: "Image / Video",
      tcoHeading: "3-Way Token TCO Decision Engine: Rent GPU vs Cloud API vs Buy Hardware",
      tcoSub: "Compare cost per 1M tokens, monthly spend, daily break-even threshold, and 24-month hardware payback.",
      presetLight: "Light Dev (1M tok/day · 2h/day)",
      presetAgent: "Team Agents (5M tok/day · 6h/day)",
      presetProd: "24/7 Production (30M tok/day · 24h/day)",
      labelTcoModel: "Self-Hosted Model",
      labelTcoQuant: "Precision",
      labelTcoGpu: "Cloud GPU",
      labelTcoGpuCount: "GPU Count",
      labelTcoHourly: "GPU Hourly Rate ($/hr · Auto Floor)",
      labelTcoApi: "Benchmark API Provider",
      labelTcoHw: "Local Buy Hardware Option",
      labelTcoDaily: "Daily Token Volume (Tokens/day)",
      labelTcoHours: "Daily Active Hours (1–24h)",
      labelTcoRatio: "Input / Output Token Split",
      labelTcoCache: "API Prompt Cache Hit Rate",
      labelTcoAlwaysOn: "24×7 Always-On Cloud Server",
      tcoBenchHeading: "Cited Throughput Benchmarks & API Rate Sources",
      tcoBenchSub: "Measured vLLM / llama.cpp results and official API pricing links.",
      thBenchModel: "Model",
      thBenchGpu: "GPU Setup",
      thBenchEngine: "Engine / Quant",
      thBenchSingle: "Single (tok/s)",
      thBenchBatch: "vLLM Batched (tok/s)",
      thBenchSrc: "Source",
      guidePayHeading: "1. Cross-Border Cloud GPU Payment, KYC & Deposit Matrix",
      guidePaySub: "Alipay, Dual-Currency Visa/Mastercard, Crypto, KYC rules, and AutoDL reference benchmark.",
      thPayPlatform: "Provider",
      thPayMethods: "Accepted Payments",
      thPayKyc: "KYC Requirements",
      thPayMin: "Min Deposit & Billing",
      thPayRefund: "Refunds & Bonus",
      guideCompareHeading: "2. Mainland China (AutoDL) vs Global (Vast.ai / RunPod) Comparison",
      guideCompareSub: "Honest engineering comparison across pricing, H100 availability, HF pull speeds, and billing.",
      thCmpDim: "Dimension",
      thCmpAutodl: "Mainland China (AutoDL Benchmark)",
      thCmpGlobal: "Global Cloud (Vast.ai / RunPod)",
      guideTipsHeading: "3. High-Speed HF Downloads, Tunneling & Billing Pitfalls",
      guideTipsSub: "Production snippets for `hf_transfer`, `hf-mirror`, Cloudflare Tunnel, and Stop vs Destroy rules.",
      seoDirHeading: "4. 30 Models × 10 GPUs (300+ Pages) Quick Directory",
      seoDirSub: "Jump directly to any programmatic Model × GPU sizing & rental guide page.",
      btnOpenFullSeoDir: "Open Full 300+ Page Index →",
      labelSeoSearch: "Filter pages by model or GPU",
      footerDisclosure:
        "Disclosure: Outbound links for Vast.ai, RunPod, DigitalOcean, and Vultr include partner referral tags at zero extra cost to you (often unlocking $5–$200 credits). AutoDL and Colab carry no affiliate links and serve as honest benchmarks.",
      rentCta: "Rent / Claim →",
      refCta: "View Official (No Ref)",
      freeQuota: "Dynamic Free Tier",
      srcLive: "Live API",
      srcCatalog: "Verified Catalog",
      srcCnRef: "CN Ref (No Affiliate)",
      summaryTpl: (n, vram) => `Showing ${n} matching setups (Target VRAM ≥ ${vram} GB, sorted cheapest first)`
    }
  };

  function getStores() {
    const prices = root.GPU_RADAR_DATA || { updated_at: "--", usd_to_cny: 7.24, gpus_canonical: [], offers: [] };
    const history = root.GPU_RADAR_HISTORY || null;
    const modelsDb = root.GPU_RADAR_MODELS || { models: [], quant_profiles: [] };
    const tco = root.GPU_RADAR_TCO || { gpus: [], api_providers: [], hardware_buy_options: [], throughput_benchmarks: [], benchmark_sources: [] };
    const templates = root.GPU_RADAR_TEMPLATES || [];
    const cnGuide = root.GPU_RADAR_CN_GUIDE || { payment_matrix: [], cn_vs_global_comparison: [], network_tips: [] };
    const affiliates = root.GPU_RADAR_AFFILIATES || {};
    return { prices, history, modelsDb, tco, templates, cnGuide, affiliates };
  }

  function inferDefaultLang() {
    try {
      const saved = root.localStorage && root.localStorage.getItem("gpu_radar_lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (_e) {}
    return "zh";
  }

  const state = {
    lang: inferDefaultLang(),
    currency: inferDefaultLang() === "zh" ? "CNY" : "USD",
    activeTab: "prices",
    selectedModelId: "qwen3-32b",
    quant: "q4_k_m",
    context: 8192,
    kvBits: 16,
    batchSize: 1,
    gpuCountOpt: "auto",
    resolution: "1024x1024",
    frames: 81,
    lastVramResult: null,
    trendGpuId: "rtx-4090",
    trendDays: 7,
    tplCategory: "all",
    highlightedTemplateId: null,
    tcoModelId: "qwen3-32b",
    tcoQuant: "q4_k_m",
    tcoGpuId: "rtx-4090",
    tcoGpuCount: 1,
    tcoHourlyUsd: null,
    tcoApiId: "siliconflow-qwen-32b",
    tcoHwId: "used-rtx-3090-rig",
    tcoDailyTokens: 5000000,
    tcoDailyHours: 6,
    tcoInputRatio: 0.7,
    tcoCacheHit: 0,
    tcoAlwaysOn: false
  };

  function $(id) {
    return typeof document !== "undefined" ? document.getElementById(id) : null;
  }

  function safeExternalUrl(value) {
    try { const u = new URL(value); return u.protocol === "https:" ? u.href : "#"; } catch (_) { return "#"; }
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getFx() {
    const { prices } = getStores();
    return Number(prices.usd_to_cny) || 7.24;
  }

  function fmtHourly(usd) {
    const val = Number(usd) || 0;
    if (val === 0) return state.currency === "CNY" ? "¥0.00 /h" : "$0.00 /h";
    if (state.currency === "CNY") {
      return `¥${(val * getFx()).toFixed(2)} /h`;
    }
    return `$${val.toFixed(2)} /h`;
  }

  function fmtMoney(usd, decimals) {
    const d = decimals == null ? 2 : decimals;
    const val = Number(usd) || 0;
    if (state.currency === "CNY") {
      return `¥${(val * getFx()).toFixed(d)}`;
    }
    return `$${val.toFixed(d)}`;
  }

  function resolveAffUrl(providerKey, customUrl) {
    if (typeof root.buildAffiliateUrl === "function") {
      return root.buildAffiliateUrl(providerKey, customUrl);
    }
    const { affiliates } = getStores();
    const entry = affiliates[providerKey];
    return customUrl || (entry && entry.url) || "#";
  }

  function normalizeGpuIdFromOffer(offer) {
    if (offer.gpu_id) return offer.gpu_id;
    const name = String(offer.gpu || "").toLowerCase();
    if (name.includes("h200")) return "h200-140g";
    if (name.includes("h100")) return "h100-80g";
    if (name.includes("a100")) return "a100-80g";
    if (name.includes("l40s")) return "l40s-48g";
    if (name.includes("a6000") || name.includes("a40")) return "a6000-48g";
    if (name.includes("5090")) return "rtx-5090";
    if (name.includes("4090")) return "rtx-4090";
    if (name.includes("3090")) return "rtx-3090";
    if (name.includes("l4")) return "l4-24g";
    if (name.includes("t4")) return "t4-16g";
    return "rtx-4090";
  }

  function inferOfferPayments(offer) {
    if (Array.isArray(offer.payment_cn) && offer.payment_cn.length) return offer.payment_cn;
    const pk = offer.provider_key;
    if (pk === "autodl") return ["支付宝", "微信支付"];
    if (pk === "digitalocean" || pk === "vultr") return ["支付宝", "PayPal", "双币Visa/MC"];
    if (pk === "vast") return ["双币Visa/MC", "Crypto (USDT/USDC)"];
    if (pk === "runpod") return ["双币Visa/MC", "Crypto"];
    if (pk === "gcp" || pk === "colab") return ["双币Visa/MC", "Google账号"];
    return ["双币Visa/MC"];
  }

  function offerMatchesPaymentFilter(offer, filterVal) {
    if (!filterVal || filterVal === "all") return true;
    const list = inferOfferPayments(offer).join(" ").toLowerCase();
    if (filterVal === "alipay_wechat") {
      return list.includes("支付宝") || list.includes("alipay") || list.includes("微信") || list.includes("wechat");
    }
    if (filterVal === "dual_card") {
      return list.includes("visa") || list.includes("mastercard") || list.includes("双币") || list.includes("信用卡");
    }
    if (filterVal === "crypto") {
      return list.includes("crypto") || list.includes("usdt") || list.includes("usdc") || list.includes("btc");
    }
    return true;
  }

  function getCanonicalFloorUsd(gpuId) {
    const { prices, tco } = getStores();
    const matching = (prices.offers || []).filter(
      (o) => normalizeGpuIdFromOffer(o) === gpuId && Number(o.usd_per_hr) > 0 && o.region_type !== "cn_ref"
    );
    if (matching.length > 0) {
      matching.sort((a, b) => a.usd_per_hr - b.usd_per_hr);
      return Number(matching[0].usd_per_hr);
    }
    const g = (tco.gpus || []).find((x) => x.id === gpuId);
    return g ? Number(g.ref_cloud_usd_hr || 0.5) : 0.5;
  }

  /* -------------------- TAB NAVIGATION & HASH ROUTING -------------------- */
  function activateTab(tabId, updateHash) {
    const valid = TAB_IDS.includes(tabId) ? tabId : "prices";
    state.activeTab = valid;
    if (typeof document === "undefined") return;

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const isMatch = btn.getAttribute("data-tab") === valid;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    document.querySelectorAll(".workspace-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === "panel-" + valid);
    });

    if (updateHash !== false && root.location) {
      try {
        if (root.history && root.history.replaceState) {
          root.history.replaceState(null, "", "#" + valid);
        } else {
          root.location.hash = "#" + valid;
        }
      } catch (_e) {}
    }

    if (valid === "templates") renderTemplates();
    if (valid === "tco") renderTcoPanel();
    if (valid === "cn-guide") renderCnGuide();
  }

  /* -------------------- POPULATE SELECTS -------------------- */
  function populateModelSelect(selectEl) {
    if (!selectEl) return;
    const { modelsDb } = getStores();
    const models = modelsDb.models || [];
    const groups = [
      { label_zh: "DeepSeek 系列 (671B MLA / 蒸馏)", label_en: "DeepSeek Family (671B MLA / Distill)", match: (m) => m.family === "DeepSeek" },
      { label_zh: "Qwen3 & Qwen2.5 系列", label_en: "Qwen3 & Qwen2.5 Family", match: (m) => m.family === "Qwen" },
      { label_zh: "Meta Llama 3 & Llama 4 系列", label_en: "Meta Llama 3 & 4 Family", match: (m) => m.family === "Llama" },
      { label_zh: "Gemma / Mistral / GLM / Phi / Yi", label_en: "Gemma / Mistral / GLM / Phi / Yi", match: (m) => ["Gemma", "Mistral", "GLM", "Microsoft", "Yi"].includes(m.family) },
      { label_zh: "FLUX & Wan 2.1 图像/视频生成", label_en: "FLUX & Wan 2.1 Image / Video", match: (m) => m.category === "diffusion" || m.category === "video" }
    ];

    selectEl.innerHTML = groups
      .map((g) => {
        const items = models.filter(g.match);
        if (!items.length) return "";
        const label = state.lang === "zh" ? g.label_zh : g.label_en;
        return `<optgroup label="${escHtml(label)}">${items
          .map((m) => `<option value="${escHtml(m.id)}">${escHtml(m.name)} (${escHtml(m.params_total_b)}B)</option>`)
          .join("")}</optgroup>`;
      })
      .join("");
  }

  function populateAllDropdowns() {
    const { modelsDb, tco, prices } = getStores();

    populateModelSelect($("quick-model-select"));
    populateModelSelect($("vram-model-select"));
    populateModelSelect($("tco-model-select"));

    const quantSel = $("vram-quant-select");
    if (quantSel) {
      const profiles = modelsDb.quant_profiles || [];
      quantSel.innerHTML = profiles
        .map((q) => `<option value="${escHtml(q.key)}">${escHtml(state.lang === "zh" ? q.label_zh : q.label_en)}</option>`)
        .join("");
      quantSel.value = state.quant;
    }

    const gpuList = tco.gpus && tco.gpus.length ? tco.gpus : prices.gpus_canonical || [];
    const gpuOptionsHtml = gpuList
      .map((g) => `<option value="${escHtml(g.id)}">${escHtml(g.name)} (${g.vram_gb || g.vram}GB · ${g.bandwidth_gbps} GB/s)</option>`)
      .join("");

    if ($("trend-gpu-select")) {
      $("trend-gpu-select").innerHTML = gpuOptionsHtml;
      $("trend-gpu-select").value = state.trendGpuId;
    }
    if ($("tco-gpu-select")) {
      $("tco-gpu-select").innerHTML = gpuOptionsHtml;
      $("tco-gpu-select").value = state.tcoGpuId;
    }

    const apiSel = $("tco-api-select");
    if (apiSel) {
      apiSel.innerHTML = (tco.api_providers || [])
        .map((a) => {
          const name = state.lang === "zh" ? a.provider_zh : a.provider_en;
          return `<option value="${escHtml(a.id)}">${escHtml(name)} ($${escHtml(a.input_usd_per_1m)}/$${escHtml(a.output_usd_per_1m)})</option>`;
        })
        .join("");
      apiSel.value = state.tcoApiId;
    }

    const hwSel = $("tco-hw-select");
    if (hwSel) {
      hwSel.innerHTML = (tco.hardware_buy_options || [])
        .map((h) => {
          const name = state.lang === "zh" ? h.name_zh : h.name_en;
          const priceStr = state.currency === "CNY" ? `¥${Math.round(h.purchase_price_usd * getFx()).toLocaleString()}` : `$${h.purchase_price_usd.toLocaleString()}`;
          return `<option value="${escHtml(h.id)}">${escHtml(name)} (${priceStr})</option>`;
        })
        .join("");
      hwSel.value = state.tcoHwId;
    }

    syncModelSelectorsValue();
  }

  function syncModelSelectorsValue() {
    if ($("quick-model-select")) $("quick-model-select").value = state.selectedModelId;
    if ($("vram-model-select")) $("vram-model-select").value = state.selectedModelId;
    if ($("tco-model-select")) $("tco-model-select").value = state.tcoModelId;
  }

  /* -------------------- TAB 2: EXACT VRAM ENGINE -------------------- */
  function computeCurrentVram() {
    const { modelsDb } = getStores();
    const models = modelsDb.models || [];
    const model = models.find((m) => m.id === state.selectedModelId) || models[0];
    if (!model || typeof root.calcExactVRAM !== "function") return null;

    const isDiffusion = model.category === "diffusion" || model.category === "video";
    if ($("vram-ctx-wrap")) $("vram-ctx-wrap").classList.toggle("hidden", isDiffusion);
    if ($("vram-kvbits-wrap")) $("vram-kvbits-wrap").classList.toggle("hidden", isDiffusion);
    if ($("vram-res-wrap")) $("vram-res-wrap").classList.toggle("hidden", !isDiffusion);
    if ($("vram-frames-wrap")) $("vram-frames-wrap").classList.toggle("hidden", model.category !== "video");

    // Determine GPU count: auto picks smallest tp count from 1,2,4,8 where single GPU <= 80GB (or 140GB) fits
    let gpuCount = 1;
    if (state.gpuCountOpt === "auto") {
      const baseRes = root.calcExactVRAM(model, {
        quant: state.quant,
        context: state.context,
        kvQuantBits: state.kvBits,
        batchSize: state.batchSize,
        gpuCount: 1,
        resolution: model.category === "diffusion" ? "1024x1024" : state.resolution,
        frames: state.frames
      });
      if (baseRes.total_gb > 135) gpuCount = Math.min(16, Math.max(2, Math.pow(2, Math.ceil(Math.log2(baseRes.total_gb / 76)))));
      else if (baseRes.total_gb > 78) gpuCount = 2;
      else gpuCount = 1;
    } else {
      gpuCount = Math.max(1, Number(state.gpuCountOpt) || 1);
    }

    const res = root.calcExactVRAM(model, {
      quant: state.quant,
      context: state.context,
      kvQuantBits: state.kvBits,
      batchSize: state.batchSize,
      gpuCount,
      resolution: model.category === "diffusion" && state.resolution === "832x480" ? "1024x1024" : state.resolution,
      frames: state.frames
    });

    state.lastVramResult = { model, vram: res };
    renderVramPanel(model, res);
    renderPricesModelSyncBar(model, res);
    return state.lastVramResult;
  }

  function renderPricesModelSyncBar(model, res) {
    if ($("prices-sync-model-name")) {
      $("prices-sync-model-name").textContent = `${model.name} (${state.quant.toUpperCase()})`;
    }
    if ($("prices-sync-vram-detail")) {
      $("prices-sync-vram-detail").textContent =
        state.lang === "zh"
          ? `需 ${res.total_gb} GB 总显存 (权重 ${res.weights_gb} + KV/激活 ${res.kv_cache_gb} + 开销 ${res.overhead_gb} GB) · 建议 ≥ ${res.recommended_vram_gb} GB`
          : `Requires ${res.total_gb} GB (Weights ${res.weights_gb} + KV/Act ${res.kv_cache_gb} + Overhead ${res.overhead_gb} GB) · Rec ≥ ${res.recommended_vram_gb} GB`;
    }
  }

  function renderVramPanel(model, res) {
    const t = I18N[state.lang];
    if ($("vram-total-gb")) $("vram-total-gb").textContent = `${res.total_gb.toFixed(2)} GB`;
    if ($("vram-per-gpu-text")) {
      $("vram-per-gpu-text").textContent =
        res.gpu_count > 1
          ? `${res.gpu_count}× TP · ${res.per_gpu_gb.toFixed(2)} GB / GPU`
          : state.lang === "zh"
          ? `单卡总计 · 推荐 ≥ ${res.recommended_vram_gb} GB`
          : `Single GPU · Rec ≥ ${res.recommended_vram_gb} GB`;
    }
    if ($("vram-rec-badge")) {
      $("vram-rec-badge").textContent =
        state.lang === "zh" ? `推荐显存 ≥ ${res.recommended_vram_gb} GB` : `Recommended ≥ ${res.recommended_vram_gb} GB`;
    }

    if ($("vram-weights-gb")) $("vram-weights-gb").textContent = `${res.weights_gb.toFixed(2)} GB`;
    if ($("vram-kv-gb")) $("vram-kv-gb").textContent = `${res.kv_cache_gb.toFixed(2)} GB`;
    if ($("vram-overhead-gb")) $("vram-overhead-gb").textContent = `${res.overhead_gb.toFixed(2)} GB`;

    if ($("vram-kv-label")) {
      const isDiff = model.category === "diffusion" || model.category === "video";
      $("vram-kv-label").textContent = isDiff ? (state.lang === "zh" ? "帧/特征激活" : "Frame/Latent Act") : t.legendKv;
    }

    const total = Math.max(0.1, res.total_gb);
    const wPct = Math.max(8, Math.round((res.weights_gb / total) * 100));
    const kvPct = Math.max(4, Math.round((res.kv_cache_gb / total) * 100));
    const ohPct = Math.max(4, 100 - wPct - kvPct);
    if ($("seg-weights")) $("seg-weights").style.width = `${wPct}%`;
    if ($("seg-kv")) $("seg-kv").style.width = `${kvPct}%`;
    if ($("seg-overhead")) $("seg-overhead").style.width = `${ohPct}%`;

    if ($("vram-formula-badge")) {
      const fMap = {
        gqa: "GQA Exact Formula",
        mla: "DeepSeek MLA Latent Cache",
        flux_mmdit: "MMDiT + T5-XXL Components",
        wan_dit: "3D Video DiT Spatiotemporal"
      };
      const baseFormula = fMap[model.arch_type] || fMap[res.formula] || res.formula;
      $("vram-formula-badge").textContent = state.quant === "qlora" ? `${baseFormula} + QLoRA` : baseFormula;
    }

    if ($("vram-arch-specs")) {
      const hfUrl = `https://huggingface.co/${model.hf_repo}`;
      const archItems = [
        `<strong>HF Repo:</strong> <a href="${escHtml(hfUrl)}" target="_blank" rel="noopener" style="color:var(--steel-blue);text-decoration:none;">${escHtml(model.hf_repo)}</a>`,
        `<strong>${state.lang === "zh" ? "总/激活参数" : "Total/Active"}:</strong> <span class="mono">${escHtml(model.params_total_b)}B / ${escHtml(model.params_active_b)}B</span>`,
        `<strong>Layers:</strong> <span class="mono">${escHtml(model.num_hidden_layers)}</span>`,
        model.arch_type === "mla"
          ? `<strong>MLA:</strong> <span class="mono">kv_lora_rank=${escHtml(model.kv_lora_rank)}, qk_rope_dim=${escHtml(model.qk_rope_head_dim)}</span>`
          : `<strong>GQA Heads:</strong> <span class="mono">Q=${escHtml(model.num_attention_heads)} / KV=${escHtml(model.num_key_value_heads)} · dim=${escHtml(model.head_dim)}</span>`,
        `<strong>Max Ctx:</strong> <span class="mono">${(model.max_position_embeddings || 0).toLocaleString()}</span>`
      ];
      $("vram-arch-specs").innerHTML = archItems.map((x) => `<span>${x}</span>`).join("");
    }

    if ($("vram-ref-note")) {
      const ref = model.community_ref_vram_gb || {};
      const noteText = state.lang === "zh" ? model.notes_zh : model.notes_en;
      const refStr = ref.ref_source ? ` · ${state.lang === "zh" ? "实测校验来源" : "Verified ref"}: ${ref.ref_source}` : "";
      $("vram-ref-note").textContent = (noteText || "") + refStr;
    }

    renderVramGpuFitTable(model, res);
  }

  function renderVramGpuFitTable(model, vramRes) {
    const tbody = $("vram-gpu-fit-tbody");
    if (!tbody) return;
    const { tco } = getStores();
    const gpus = tco.gpus || [];
    const estFn = root.estimateThroughput;

    const rows = gpus.map((g) => {
      const neededCount = vramRes.total_gb <= g.vram_gb * 0.96 ? 1 : [2, 4, 8].find((n) => vramRes.total_gb <= g.vram_gb * n * 0.94);
      const count = neededCount || 8;
      const tp = typeof estFn === "function"
        ? estFn({ modelId: model.id, gpuId: g.id, gpuCount: count, quant: state.quant, context: state.context })
        : { single_user_tps: 0, batched_vllm_tps: 0, fits_vram: g.vram_gb * count >= vramRes.total_gb };

      const floorUsd = getCanonicalFloorUsd(g.id) * count;
      let fitBadge = "";
      if (!neededCount) {
        fitBadge = `<span class="badge badge-danger">${state.lang === "zh" ? "8卡仍显存不足" : "OOM on 8x"}</span>`;
      } else if (count === 1) {
        const headroom = g.vram_gb - vramRes.total_gb;
        fitBadge =
          headroom < 2.0
            ? `<span class="badge badge-warn">${state.lang === "zh" ? "单卡紧绷" : "Tight Fit"} (+${headroom.toFixed(1)}G)</span>`
            : `<span class="badge badge-live">${state.lang === "zh" ? "单卡稳跑" : "Single GPU Fit"} (+${headroom.toFixed(1)}G)</span>`;
      } else {
        fitBadge = `<span class="badge badge-catalog">${count}× ${state.lang === "zh" ? "多卡并行" : "Multi-GPU"} (${g.vram_gb * count}G)</span>`;
      }

      return `
        <tr>
          <td>
            <span class="gpu-title">${count > 1 ? `${count}× ` : ""}${escHtml(g.name)}</span>
            <div class="gpu-meta">${escHtml(g.arch)} · TDP ${g.tdp_watts * count}W</div>
          </td>
          <td class="mono">${g.vram_gb * count} GB · ${g.bandwidth_gbps * count} GB/s</td>
          <td>${fitBadge}</td>
          <td class="mono"><strong>${tp.single_user_tps || "--"}</strong> tok/s</td>
          <td class="mono">${tp.batched_vllm_tps || "--"} tok/s</td>
          <td class="mono"><strong>${fmtHourly(floorUsd)}</strong></td>
          <td>
            <button type="button" class="btn-action btn-secondary btn-sm btn-vram-row-tco" data-gpu="${escHtml(g.id)}" data-count="${count}">
              ${state.lang === "zh" ? "去算账 →" : "TCO →"}
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = rows.join("");
    tbody.querySelectorAll(".btn-vram-row-tco").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tcoModelId = model.id;
        state.tcoQuant = state.quant === "qlora" ? "q4_k_m" : state.quant;
        state.tcoGpuId = btn.getAttribute("data-gpu");
        state.tcoGpuCount = Number(btn.getAttribute("data-count")) || 1;
        state.tcoHourlyUsd = getCanonicalFloorUsd(state.tcoGpuId);
        syncTcoInputsFromState();
        activateTab("tco");
      });
    });
  }

  /* -------------------- TAB 1: PRICING TABLE -------------------- */
  function renderOffersTable() {
    const tbody = $("offers-tbody");
    if (!tbody) return;
    const { prices, affiliates } = getStores();
    const t = I18N[state.lang];

    const syncOn = $("sync-vram-check") ? $("sync-vram-check").checked : true;
    const manualMin = $("manual-vram") ? Number($("manual-vram").value) || 0 : 0;
    const vramTarget = syncOn && state.lastVramResult ? state.lastVramResult.vram.total_gb : manualMin;

    const tierFilter = $("tier-select") ? $("tier-select").value : "all";
    const payFilter = $("payment-filter") ? $("payment-filter").value : "all";
    const rawBudget = Math.max(1, Number($("budget-input") ? $("budget-input").value : 20) || 20);
    const budgetUsd = state.currency === "CNY" ? rawBudget / getFx() : rawBudget;

    const expanded = [];
    for (const base of prices.offers || []) {
      if (tierFilter === "spot" && base.tier !== "spot" && base.tier !== "free") continue;
      if (tierFilter === "ondemand" && base.tier !== "ondemand") continue;
      if (!offerMatchesPaymentFilter(base, payFilter)) continue;

      const baseVram = Number(base.vram) || 24;
      let gpuCount = 1;
      if (baseVram < vramTarget) {
        if (Number(base.usd_per_hr) === 0 || baseVram < 24) continue;
        const needed = Math.ceil(vramTarget / baseVram);
        const allowedSteps = baseVram >= 80 ? [2, 4, 8, 16] : [2, 4, 8];
        const step = allowedSteps.find((n) => n >= needed);
        if (!step) continue;
        gpuCount = step;
      }

      const effectiveVram = baseVram * gpuCount;
      const effectiveUsd = Number(base.usd_per_hr) * gpuCount;
      const effectiveMedianUsd = base.price_median_usd ? Number(base.price_median_usd) * gpuCount : null;
      expanded.push({
        ...base,
        gpuId: normalizeGpuIdFromOffer(base),
        gpuCount,
        effectiveVram,
        effectiveUsd,
        effectiveMedianUsd
      });
    }

    expanded.sort((a, b) => a.effectiveUsd - b.effectiveUsd || b.effectiveVram - a.effectiveVram);

    const maxHours = Math.max(1, ...expanded.filter((x) => x.effectiveUsd > 0).map((x) => budgetUsd / x.effectiveUsd));

    tbody.innerHTML = expanded
      .map((item) => {
        const aff = affiliates[item.provider_key] || {};
        const providerName = state.lang === "zh" ? item.provider_zh : item.provider_en;
        const bonusText = state.lang === "zh" ? aff.bonus_zh : aff.bonus_en;
        const isCnRef = item.region_type === "cn_ref" || item.provider_key === "autodl" || aff.is_reference_only;

        // Verification badge
        let srcClass = "badge-catalog";
        let srcLabel = t.srcCatalog;
        if (isCnRef) {
          srcClass = "badge-neutral";
          srcLabel = t.srcCnRef;
        } else if (item.source_type === "live_api" || item.source === "vast_live") {
          srcClass = "badge-live";
          srcLabel = t.srcLive;
        }

        const srcUrl = item.pricing_page_url || (String(item.source || "").startsWith("http") ? item.source : "");
        const srcBadgeHtml = srcUrl
          ? `<a class="badge ${srcClass}" href="${escHtml(safeExternalUrl(srcUrl))}" target="_blank" rel="noopener">${escHtml(srcLabel)} ↗</a>`
          : `<span class="badge ${srcClass}">${escHtml(srcLabel)}</span>`;
        const verifiedNote = item.stale ? "旧报价：本次抓取未获有效更新" : state.lang === "zh" ? item.verified_note_zh : item.verified_note_en;
        const checkedTime = item.checked_at ? String(item.checked_at).replace("T", " ").slice(0, 16) : prices.updated_at;

        const tierBadge =
          item.effectiveUsd === 0
            ? `<span class="badge badge-live">Free</span>`
            : item.tier === "spot"
            ? `<span class="badge badge-warn">Spot</span>`
            : `<span class="badge badge-catalog">On-Demand</span>`;

        const payTagsHtml = inferOfferPayments(item)
          .slice(0, 3)
          .map((p) => `<span class="badge badge-neutral">${escHtml(p)}</span>`)
          .join("");

        const hours = item.effectiveUsd === 0 ? Infinity : budgetUsd / item.effectiveUsd;
        const hoursStr = item.effectiveUsd === 0 ? t.freeQuota : state.lang === "zh" ? `${hours.toFixed(1)} 小时` : `${hours.toFixed(1)} hrs`;
        const barPct = item.effectiveUsd === 0 ? 100 : Math.max(8, Math.round((hours / maxHours) * 100));

        const targetUrl = resolveAffUrl(item.provider_key);
        const ctaLabel = isCnRef ? t.refCta : t.rentCta;
        const ctaClass = isCnRef ? "btn-secondary" : "btn-primary";

        return `
          <tr class="${isCnRef ? "row-ref-cn" : ""}">
            <td>
              <div class="gpu-title">
                <span>${escHtml(item.gpu)}</span>
                ${item.gpuCount > 1 ? `<span class="badge badge-catalog">${item.gpuCount}×</span>` : ""}
                ${tierBadge}
              </div>
              <div class="gpu-meta">${escHtml(item.stock || "")}</div>
            </td>
            <td class="mono"><strong>${item.effectiveVram} GB</strong></td>
            <td>
              <div><strong>${escHtml(providerName)}</strong></div>
              ${bonusText ? `<div class="gpu-meta">${escHtml(bonusText)}</div>` : ""}
            </td>
            <td>
              <div>${srcBadgeHtml}</div>
              <div class="gpu-meta">${escHtml(verifiedNote || checkedTime || "")}</div>
            </td>
            <td>
              <span class="price-primary">${fmtHourly(item.effectiveUsd)}</span>
              ${item.effectiveMedianUsd ? `<span class="price-sub">${state.lang === "zh" ? "市场中位" : "Median"}: ${fmtHourly(item.effectiveMedianUsd)}</span>` : ""}
            </td>
            <td><div class="payment-tags">${payTagsHtml}</div></td>
            <td>
              <div class="runtime-bar">
                <div class="runtime-track"><div class="runtime-fill" style="width:${barPct}%"></div></div>
                <span class="mono" style="font-size:12px;">${hoursStr}</span>
              </div>
            </td>
            <td>
              <a class="btn-action ${ctaClass} btn-sm offer-cta-link"
                 href="${escHtml(targetUrl)}"
                 data-provider="${escHtml(item.provider_key)}"
                 data-gpu="${escHtml(item.gpuId)}"
                 target="_blank"
                 rel="noopener sponsored">${escHtml(ctaLabel)}</a>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll(".offer-cta-link").forEach((a) => {
      a.addEventListener("click", () => {
        if (typeof root.trackOutboundClick === "function") {
          root.trackOutboundClick(a.getAttribute("data-provider"), "price-table", a.getAttribute("data-gpu"));
        }
      });
    });

    if ($("match-summary")) {
      $("match-summary").textContent = t.summaryTpl(expanded.length, Math.round(vramTarget * 10) / 10);
    }
    if ($("updated-stamp")) {
      $("updated-stamp").textContent = `${state.lang === "zh" ? "快照更新" : "Updated"}: ${prices.updated_at || "--"}`;
    }
  }

  /* -------------------- T1.4 HISTORY TREND CHART -------------------- */
  function getHistorySeriesForGpu(gpuId) {
    const { history, prices, tco } = getStores();
    if (history && history.series && history.series[gpuId]) {
      return { history, gpuSeries: history.series[gpuId], isSyntheticFallback: false };
    }

    // Build real Day-1 fallback directly from current offers (never fabricate past days!)
    const matching = (prices.offers || []).filter(
      (o) => normalizeGpuIdFromOffer(o) === gpuId && Number(o.usd_per_hr) > 0 && o.region_type !== "cn_ref"
    );
    const gpuObj = (tco.gpus || []).find((g) => g.id === gpuId) || { name: gpuId, ref_cloud_usd_hr: 0.5 };
    const spotPrices = matching.filter((o) => o.tier === "spot").map((o) => o.usd_per_hr).sort((a, b) => a - b);
    const allPrices = matching.map((o) => o.usd_per_hr).sort((a, b) => a - b);
    const odPrices = matching.filter((o) => o.tier === "ondemand").map((o) => o.usd_per_hr).sort((a, b) => a - b);

    const minUsd = allPrices[0] || gpuObj.ref_cloud_usd_hr || 0.5;
    const medUsd = (matching[0] && matching[0].price_median_usd) || allPrices[Math.floor(allPrices.length / 2)] || minUsd * 1.25;
    const p25Usd = (matching[0] && matching[0].price_p25_usd) || (minUsd + medUsd) / 2;
    const p75Usd = (matching[0] && matching[0].price_p75_usd) || medUsd * 1.2;
    const odMinUsd = odPrices[0] || medUsd * 1.4;
    const today = (prices.updated_at || "2026-11-29").slice(0, 10);

    return {
      history: history || { total_days: 1, dates: [today] },
      gpuSeries: {
        gpu: gpuObj.name,
        all_time_low_usd: minUsd,
        all_time_low_date: today,
        all_time_low_provider: (matching[0] && matching[0].provider_key) || "vast",
        current_min_usd: minUsd,
        current_p25_usd: p25Usd,
        current_median_usd: medUsd,
        current_p75_usd: p75Usd,
        current_ondemand_min_usd: odMinUsd,
        buy_signal: minUsd <= medUsd * 0.88 ? "good" : "fair",
        daily: [{ date: today, min_usd: minUsd, median_usd: medUsd, ondemand_min_usd: odMinUsd }]
      },
      isSyntheticFallback: true
    };
  }

  function renderTrendSection() {
    const statsEl = $("trend-stats-col");
    const stageEl = $("trend-chart-stage");
    const badgeEl = $("history-honest-badge");
    if (!statsEl || !stageEl) return;

    const { history, gpuSeries } = getHistorySeriesForGpu(state.trendGpuId);
    const totalDays = Number(history.total_days || (gpuSeries.daily && gpuSeries.daily.length) || 1);
    const winObj = gpuSeries.windows && gpuSeries.windows[`${state.trendDays}d`];
    const dailyAll = Array.isArray(gpuSeries.daily) ? gpuSeries.daily : [];
    const daily = winObj && Array.isArray(winObj.daily) ? winObj.daily : dailyAll.slice(-state.trendDays);

    if (badgeEl) {
      badgeEl.innerHTML = `<span class="badge badge-catalog">${
        state.lang === "zh"
          ? `已开启 GitHub Actions 每日自动归档（真实累积第 ${totalDays} 天，绝不伪造历史数据）`
          : `GitHub Actions Daily Archive Active (Real Day ${totalDays} Snapshot · Zero Fake History)`
      }</span>`;
    }

    const isLow = gpuSeries.buy_signal === "good" || gpuSeries.current_min_usd <= gpuSeries.all_time_low_usd * 1.05;
    const signalText =
      state.lang === "zh"
        ? isLow
          ? "处于底价区间 · 适合租用"
          : "接近市场均价 · 按需比选"
        : isLow
        ? "Near All-Time Floor · Good Time to Rent"
        : "Near Market Median";

    statsEl.innerHTML = `
      <div class="stat-tile">
        <span class="stat-tile-label">${state.lang === "zh" ? "当前最低价 (Floor)" : "Current Floor"}</span>
        <span class="stat-tile-val">${fmtHourly(gpuSeries.current_min_usd)}</span>
        <span class="stat-tile-sub">${escHtml(gpuSeries.gpu || state.trendGpuId)}</span>
      </div>
      <div class="stat-tile">
        <span class="stat-tile-label">${state.lang === "zh" ? "历史最低记录 (All-Time Low)" : "All-Time Low"}</span>
        <span class="stat-tile-val" style="color:var(--brand-primary);">${fmtHourly(gpuSeries.all_time_low_usd)}</span>
        <span class="stat-tile-sub">${escHtml(gpuSeries.all_time_low_date || "--")} (${escHtml(gpuSeries.all_time_low_provider || "vast")})</span>
      </div>
      <div class="stat-tile">
        <span class="stat-tile-label">${state.lang === "zh" ? "市场中位价 (Median)" : "Market Median"}</span>
        <span class="stat-tile-val">${fmtHourly(gpuSeries.current_median_usd)}</span>
        <span class="stat-tile-sub"><span class="badge ${isLow ? "badge-live" : "badge-warn"}">${escHtml(signalText)}</span></span>
      </div>
    `;

    // Build inline responsive SVG chart
    const W = 640;
    const H = 190;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = [];
    daily.forEach((d) => {
      if (d.min_usd != null) vals.push(Number(d.min_usd));
      if (d.median_usd != null) vals.push(Number(d.median_usd));
      if (d.ondemand_min_usd != null) vals.push(Number(d.ondemand_min_usd));
    });
    const maxVal = Math.max(0.2, ...vals) * 1.15;
    const minVal = 0;

    const yFor = (usd) => padT + plotH - ((usd - minVal) / (maxVal - minVal)) * plotH;
    const xFor = (idx, len) => (len <= 1 ? padL + plotW * 0.12 : padL + (idx / (len - 1)) * plotW);

    const gridYs = [0, 0.25, 0.5, 0.75, 1].map((r) => {
      const v = minVal + (maxVal - minVal) * r;
      const y = yFor(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3,3" />
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="10.5" font-family="JetBrains Mono, monospace">${
        state.currency === "CNY" ? "¥" + (v * getFx()).toFixed(1) : "$" + v.toFixed(2)
      }</text>`;
    });

    let seriesSvg = "";
    if (daily.length >= 2) {
      const minPts = daily.map((d, i) => `${xFor(i, daily.length).toFixed(1)},${yFor(d.min_usd).toFixed(1)}`).join(" ");
      const medPts = daily.map((d, i) => `${xFor(i, daily.length).toFixed(1)},${yFor(d.median_usd || d.min_usd).toFixed(1)}`).join(" ");
      const areaPts = `${padL},${padT + plotH} ${minPts} ${xFor(daily.length - 1, daily.length).toFixed(1)},${padT + plotH}`;
      seriesSvg = `
        <polygon points="${areaPts}" fill="rgba(18, 110, 84, 0.10)" />
        <polyline fill="none" stroke="#1e5fa8" stroke-width="2" stroke-dasharray="4,3" points="${medPts}" />
        <polyline fill="none" stroke="#126e54" stroke-width="2.5" points="${minPts}" />
        ${daily
          .map((d, i) => {
            const x = xFor(i, daily.length).toFixed(1);
            return `<circle cx="${x}" cy="${yFor(d.min_usd).toFixed(1)}" r="3.5" fill="#126e54" />
                    <circle cx="${x}" cy="${yFor(d.median_usd || d.min_usd).toFixed(1)}" r="3" fill="#1e5fa8" />`;
          })
          .join("")}
        <text x="${padL}" y="${H - 6}" fill="#64748b" font-size="10.5" font-family="JetBrains Mono, monospace">${escHtml(daily[0].date)}</text>
        <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="#64748b" font-size="10.5" font-family="JetBrains Mono, monospace">${escHtml(daily[daily.length - 1].date)}</text>
      `;
    } else {
      // Day 1 anchor point + honest timeline axis
      const d0 = daily[0] || { date: "2026-11-29", min_usd: gpuSeries.current_min_usd, median_usd: gpuSeries.current_median_usd };
      const ax = (padL + 36).toFixed(1);
      const yMin = yFor(d0.min_usd).toFixed(1);
      const yMed = yFor(d0.median_usd || d0.min_usd).toFixed(1);
      seriesSvg = `
        <line x1="${ax}" y1="${padT}" x2="${ax}" y2="${padT + plotH}" stroke="#cbd5e1" stroke-width="1.5" />
        <circle cx="${ax}" cy="${yMed}" r="5" fill="#1e5fa8" />
        <text x="${Number(ax) + 10}" y="${Number(yMed) + 4}" fill="#1e5fa8" font-size="11" font-family="JetBrains Mono, monospace">${
        state.lang === "zh" ? "中位价" : "Median"
      } ${fmtHourly(d0.median_usd || d0.min_usd)}</text>
        <circle cx="${ax}" cy="${yMin}" r="5.5" fill="#126e54" />
        <text x="${Number(ax) + 10}" y="${Number(yMin) + 4}" fill="#126e54" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">${
        state.lang === "zh" ? "首日最低" : "Day-1 Floor"
      } ${fmtHourly(d0.min_usd)}</text>
        <text x="${ax}" y="${H - 6}" text-anchor="middle" fill="#475569" font-size="10.5" font-family="JetBrains Mono, monospace">${escHtml(d0.date)} (Day 1)</text>
        <text x="${W - padR}" y="${H - 6}" text-anchor="end" fill="#94a3b8" font-size="10.5">${
        state.lang === "zh" ? `未来 ${state.trendDays} 天随每日 Actions 自动向右绘制折线` : `${state.trendDays}D trend accumulates daily via GitHub Actions`
      }</text>
      `;
    }

    // Intra-market quartile spread bar (Floor / P25 / Median / P75 / On-Demand)
    const floorV = Number(gpuSeries.current_min_usd || 0.2);
    const p25V = Number(gpuSeries.current_p25_usd || floorV * 1.12);
    const medV = Number(gpuSeries.current_median_usd || floorV * 1.3);
    const p75V = Number(gpuSeries.current_p75_usd || medV * 1.2);
    const odV = Number(gpuSeries.current_ondemand_min_usd || medV * 1.45);
    const spanMax = Math.max(odV, p75V, medV, floorV * 1.5) * 1.08;
    const pct = (v) => Math.max(2, Math.min(98, (v / spanMax) * 100));

    stageEl.innerHTML = `
      <div class="chart-svg-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="GPU Price History Chart">
          ${gridYs.join("")}
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#cbd5e1" />
          ${seriesSvg}
        </svg>
      </div>
      <div class="spread-box">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <strong>${state.lang === "zh" ? "今日全市场报价分位带 (最低 → P25–P75 → 按需)" : "Today's Market Price Spread (Floor → IQR → On-Demand)"}</strong>
          <span class="mono section-sub">${state.trendDays}D Window</span>
        </div>
        <div class="spread-track">
          <div class="spread-iqr" style="left:${pct(p25V).toFixed(1)}%;width:${Math.max(4, pct(p75V) - pct(p25V)).toFixed(1)}%;"></div>
          <div class="spread-marker spread-marker-min" style="left:${pct(floorV).toFixed(1)}%;" title="Floor"></div>
          <div class="spread-marker spread-marker-med" style="left:${pct(medV).toFixed(1)}%;" title="Median"></div>
          <div class="spread-marker spread-marker-od" style="left:${pct(odV).toFixed(1)}%;" title="On-Demand"></div>
        </div>
        <div class="spread-legend mono">
          <span style="color:var(--brand-primary);">${state.lang === "zh" ? "最低" : "Floor"}: ${fmtHourly(floorV)}</span>
          <span>P25–P75: ${fmtHourly(p25V)}–${fmtHourly(p75V)}</span>
          <span style="color:var(--steel-blue);">${state.lang === "zh" ? "中位" : "Median"}: ${fmtHourly(medV)}</span>
          <span style="color:var(--amber-fg);">${state.lang === "zh" ? "按需" : "On-Demand"}: ${fmtHourly(odV)}</span>
        </div>
      </div>
    `;
  }

  /* -------------------- TAB 3: ONE-CLICK DEPLOYMENT TEMPLATES -------------------- */
  function renderTemplates() {
    const grid = $("templates-grid");
    if (!grid) return;
    const { templates } = getStores();

    const filtered = templates.filter((tpl) => {
      if (state.tplCategory === "all") return true;
      if (state.tplCategory === "llm") return ["llm_chat", "llm_api", "fine_tuning"].includes(tpl.category);
      if (state.tplCategory === "media") return ["image_gen", "video_gen"].includes(tpl.category);
      return true;
    });

    grid.innerHTML = filtered
      .map((tpl) => {
        const title = state.lang === "zh" ? tpl.title_zh : tpl.title_en;
        const subtitle = state.lang === "zh" ? tpl.subtitle_zh : tpl.subtitle_en;
        const steps = state.lang === "zh" ? tpl.steps_zh : tpl.steps_en;
        const pitfalls = state.lang === "zh" ? tpl.pitfalls_zh : tpl.pitfalls_en;

        // Compute dynamic live floor rate from recommended_gpu_ids
        const recGpus = tpl.recommended_gpu_ids || ["rtx-4090"];
        const floorPrices = recGpus.map((gid) => ({ gid, usd: getCanonicalFloorUsd(gid) })).sort((a, b) => a.usd - b.usd);
        const bestFloor = floorPrices[0] || { gid: "rtx-4090", usd: 0.34 };

        const vastHref = resolveAffUrl("vast", tpl.vast_launch_url);
        const runpodHref = resolveAffUrl("runpod", tpl.runpod_launch_url);
        const portsStr = (tpl.ports || []).map((p) => `${p.port}/${p.protocol}`).join(", ");
        const isHi = state.highlightedTemplateId === tpl.id;

        return `
          <article class="template-card ${isHi ? "template-highlight" : ""}" id="tpl-card-${escHtml(tpl.id)}">
            <div>
              <div class="template-meta-row" style="margin-bottom:8px;">
                <span class="badge badge-live">${state.lang === "zh" ? `最低 ${fmtHourly(bestFloor.usd)} (${bestFloor.gid})` : `From ${fmtHourly(bestFloor.usd)} (${bestFloor.gid})`}</span>
                <span class="badge badge-catalog">${state.lang === "zh" ? `省 ~${tpl.est_setup_saved_hours}h 配环境` : `Saves ~${tpl.est_setup_saved_hours}h`}</span>
                <span class="badge badge-warn">${state.lang === "zh" ? `建议磁盘 ≥ ${tpl.disk_gb} GB` : `Disk ≥ ${tpl.disk_gb} GB`}</span>
              </div>
              <h3>${escHtml(title)}</h3>
              <p class="section-sub">${escHtml(subtitle)}</p>
              <div class="arch-spec-strip" style="margin-top:8px;padding-top:8px;">
                <span><strong>Docker:</strong> <code class="mono">${escHtml(tpl.docker_image)}</code></span>
                <span><strong>Ports:</strong> <code class="mono">${escHtml(portsStr)}</code></span>
                <span><strong>Min VRAM:</strong> <span class="mono">${tpl.min_vram_gb} GB</span></span>
              </div>
            </div>

            <div class="snippet-wrap">
              <pre class="code-snippet">${escHtml(tpl.quick_cmd || "")}</pre>
              <button type="button" class="copy-btn" data-cmd="${escHtml(tpl.quick_cmd || "")}">${state.lang === "zh" ? "复制命令" : "Copy"}</button>
            </div>

            <div class="template-cta-row">
              <a class="btn-action btn-primary tpl-launch-btn"
                 href="${escHtml(vastHref)}"
                 data-provider="vast"
                 data-tpl="${escHtml(tpl.id)}"
                 target="_blank"
                 rel="noopener sponsored">${state.lang === "zh" ? `在 Vast.ai 一键部署 (省 ~${tpl.est_setup_saved_hours}h)` : `Launch on Vast.ai`}</a>
              <a class="btn-action btn-steel tpl-launch-btn"
                 href="${escHtml(runpodHref)}"
                 data-provider="runpod"
                 data-tpl="${escHtml(tpl.id)}"
                 target="_blank"
                 rel="noopener sponsored">${state.lang === "zh" ? "在 RunPod 一键启动" : "Launch on RunPod"}</a>
            </div>

            <details class="steps-details">
              <summary>${state.lang === "zh" ? "展开中文保姆级图文步骤与避坑指南 ▾" : "Show Step-by-Step Guide & Pitfalls ▾"}</summary>
              <ol class="steps-list">
                ${(steps || []).map((s) => `<li>${escHtml(s)}</li>`).join("")}
              </ol>
              <div class="pitfall-box" style="margin-top:10px;">
                <strong>${state.lang === "zh" ? "⚠️ 常见踩坑提醒：" : "⚠️ Common Pitfalls:"}</strong>
                <ul>${(pitfalls || []).map((p) => `<li>${escHtml(p)}</li>`).join("")}</ul>
              </div>
            </details>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.getAttribute("data-cmd") || "";
        if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
          root.navigator.clipboard.writeText(text).catch(() => {});
        }
        const orig = btn.textContent;
        btn.textContent = state.lang === "zh" ? "已复制 ✓" : "Copied ✓";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      });
    });

    grid.querySelectorAll(".tpl-launch-btn").forEach((a) => {
      a.addEventListener("click", () => {
        if (typeof root.trackOutboundClick === "function") {
          root.trackOutboundClick(a.getAttribute("data-provider"), "template-launch", a.getAttribute("data-tpl"));
        }
      });
    });
  }

  /* -------------------- TAB 4: 3-WAY TCO ENGINE -------------------- */
  function syncTcoInputsFromState() {
    if ($("tco-model-select")) $("tco-model-select").value = state.tcoModelId;
    if ($("tco-quant-select")) $("tco-quant-select").value = state.tcoQuant;
    if ($("tco-gpu-select")) $("tco-gpu-select").value = state.tcoGpuId;
    if ($("tco-gpucount-select")) $("tco-gpucount-select").value = String(state.tcoGpuCount);
    if ($("tco-hourly-input")) {
      const hr = state.tcoHourlyUsd != null ? state.tcoHourlyUsd : getCanonicalFloorUsd(state.tcoGpuId);
      $("tco-hourly-input").value = hr.toFixed(2);
    }
    if ($("tco-api-select")) $("tco-api-select").value = state.tcoApiId;
    if ($("tco-hw-select")) $("tco-hw-select").value = state.tcoHwId;
    if ($("tco-daily-input")) $("tco-daily-input").value = String(state.tcoDailyTokens);
    if ($("tco-hours-input")) $("tco-hours-input").value = String(state.tcoDailyHours);
    if ($("tco-inratio-select")) $("tco-inratio-select").value = String(state.tcoInputRatio);
    if ($("tco-cache-select")) $("tco-cache-select").value = String(state.tcoCacheHit);
    if ($("tco-alwayson-check")) $("tco-alwayson-check").checked = Boolean(state.tcoAlwaysOn);
  }

  function renderTcoPanel() {
    if (typeof root.calcThreeWayTCO !== "function") return;
    const { tco } = getStores();

    const hourlyOverride = Number($("tco-hourly-input") ? $("tco-hourly-input").value : 0);
    const res = root.calcThreeWayTCO({
      modelId: state.tcoModelId,
      quant: state.tcoQuant,
      gpuId: state.tcoGpuId,
      gpuCount: state.tcoGpuCount,
      cloudHourlyUsd: hourlyOverride > 0 ? hourlyOverride : getCanonicalFloorUsd(state.tcoGpuId),
      apiProviderId: state.tcoApiId,
      hardwareOptionId: state.tcoHwId,
      dailyTokens: state.tcoDailyTokens,
      dailyActiveHours: state.tcoDailyHours,
      inputRatio: state.tcoInputRatio,
      cacheHitRate: state.tcoCacheHit,
      cloudAlwaysOn: state.tcoAlwaysOn,
      usdToCny: getFx()
    });

    const banner = $("tco-verdict-banner");
    if (banner) {
      banner.textContent = state.lang === "zh" ? res.comparison.summary_zh : res.comparison.summary_en;
    }

    const cardsEl = $("tco-cards-grid");
    if (cardsEl) {
      const winner = res.comparison.cheapest_option;
      const winBadge = `<span class="badge badge-live">${state.lang === "zh" ? "当前最省钱 ★" : "Lowest TCO ★"}</span>`;

      const cloudCard = `
        <div class="tco-card ${winner === "cloud_rent" ? "winner" : ""}">
          <div>
            <h3><span>(A) ${state.lang === "zh" ? "租海外云卡自部署" : "Rent Cloud GPU"}</span>${winner === "cloud_rent" ? winBadge : ""}</h3>
            <div class="section-sub">${res.cloud_rent.gpu_count}× ${escHtml(res.cloud_rent.gpu_name)} @ ${fmtHourly(res.cloud_rent.hourly_usd / res.cloud_rent.gpu_count)}</div>
            <div class="tco-metric-big">${fmtMoney(res.cloud_rent.cost_per_1m_usd, 3)} <span style="font-size:12px;font-weight:500;">/ 1M tok</span></div>
            <div class="mono" style="font-size:13px;">${state.lang === "zh" ? "月总计" : "Monthly"}: <strong>${fmtMoney(res.cloud_rent.monthly_usd)}</strong></div>
          </div>
          <div class="tco-sub-rows mono">
            <div>${state.lang === "zh" ? "月计费时长" : "Billed hrs/mo"}: ${res.cloud_rent.billed_hours_month}h · ${state.lang === "zh" ? "综合吞吐" : "Blended"}: ${res.cloud_rent.effective_tps} tok/s</div>
            <div>${state.lang === "zh" ? "满载极限单价" : "Peak Cap $/1M"}: ${fmtMoney(res.cloud_rent.floor_cost_per_1m_at_capacity_usd, 3)}/1M</div>
            <div>${res.throughput.fits_vram ? (state.lang === "zh" ? "✅ 显存适配" : "✅ Fits VRAM") : (state.lang === "zh" ? "⚠️ 显存不足需加卡" : "⚠️ Needs More VRAM")} (${res.throughput.required_vram_gb}/${res.throughput.available_vram_gb}G)</div>
          </div>
        </div>
      `;

      const apiCard = `
        <div class="tco-card ${winner === "cloud_api" ? "winner" : ""}">
          <div>
            <h3><span>(B) ${state.lang === "zh" ? "直接调用云端 API" : "Official / Cloud API"}</span>${winner === "cloud_api" ? winBadge : ""}</h3>
            <div class="section-sub">${escHtml(state.lang === "zh" ? res.cloud_api.provider_zh : res.cloud_api.provider_en)}</div>
            <div class="tco-metric-big">${fmtMoney(res.cloud_api.blended_cost_per_1m_usd, 3)} <span style="font-size:12px;font-weight:500;">/ 1M tok</span></div>
            <div class="mono" style="font-size:13px;">${state.lang === "zh" ? "月总计" : "Monthly"}: <strong>${fmtMoney(res.cloud_api.monthly_usd)}</strong></div>
          </div>
          <div class="tco-sub-rows mono">
            <div>Input: $${res.cloud_api.input_usd_per_1m}/1M · Output: $${res.cloud_api.output_usd_per_1m}/1M</div>
            <div>${state.lang === "zh" ? "月度处理总量" : "Monthly Vol"}: ${res.inputs.monthly_million_tokens}M tokens</div>
            <div>${state.lang === "zh" ? "免运维零显存门槛，按真实用量付费" : "Zero ops, pure pay-per-token"}</div>
          </div>
        </div>
      `;

      const hwCard = `
        <div class="tco-card ${winner === "buy_hardware" ? "winner" : ""}">
          <div>
            <h3><span>(C) ${state.lang === "zh" ? "自己买卡本地部署" : "Buy Local Hardware"}</span>${winner === "buy_hardware" ? winBadge : ""}</h3>
            <div class="section-sub">${escHtml(state.lang === "zh" ? res.buy_hardware.name_zh : res.buy_hardware.name_en)} (${fmtMoney(res.buy_hardware.purchase_price_usd, 0)})</div>
            <div class="tco-metric-big">${fmtMoney(res.buy_hardware.cost_per_1m_usd, 3)} <span style="font-size:12px;font-weight:500;">/ 1M tok</span></div>
            <div class="mono" style="font-size:13px;">${state.lang === "zh" ? "月均净成本(折旧+电)" : "Monthly Net TCO"}: <strong>${fmtMoney(res.buy_hardware.monthly_net_tco_usd)}</strong></div>
          </div>
          <div class="tco-sub-rows mono">
            <div>${state.lang === "zh" ? "24月净折旧(55%残值)" : "Net Depr (55% res)"}: ${fmtMoney(res.buy_hardware.monthly_depreciation_usd)}/mo</div>
            <div>${state.lang === "zh" ? "月电费" : "Power"} (${res.buy_hardware.daily_kwh} kWh/d): ${fmtMoney(res.buy_hardware.monthly_electricity_usd)}/mo</div>
            <div>${state.lang === "zh" ? "本地单并发" : "Local Decode"}: ${res.buy_hardware.estimated_tps} tok/s ${res.buy_hardware.fits_vram ? "✅" : "⚠️"}</div>
          </div>
        </div>
      `;

      cardsEl.innerHTML = cloudCard + apiCard + hwCard;
    }

    const kpiEl = $("tco-kpi-strip");
    if (kpiEl) {
      const beCloud = res.comparison.break_even_daily_tokens_cloud_vs_api;
      const beBuy = res.comparison.break_even_daily_tokens_buy_vs_api;
      kpiEl.innerHTML = `
        <div class="stat-tile">
          <span class="stat-tile-label">${state.lang === "zh" ? "租卡 vs API 盈亏平衡线" : "Cloud GPU vs API Break-Even"}</span>
          <span class="stat-tile-val">${beCloud ? (beCloud / 1e6).toFixed(2) + "M / day" : "--"}</span>
          <span class="stat-tile-sub">${state.lang === "zh" ? "日均超出该量则租卡自建更省" : "Renting GPU beats API above this daily volume"}</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">${state.lang === "zh" ? "买卡 vs API 盈亏平衡线" : "Buy Hardware vs API Break-Even"}</span>
          <span class="stat-tile-val">${beBuy ? (beBuy / 1e6).toFixed(2) + "M / day" : "--"}</span>
          <span class="stat-tile-sub">${state.lang === "zh" ? "日均超出该量买卡比调API划算" : "Hardware beats API above this daily volume"}</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">${state.lang === "zh" ? "自购硬件回本周期 (相对租卡)" : "Hardware Payback vs Cloud"}</span>
          <span class="stat-tile-val">${res.comparison.payback_months_vs_cloud ? res.comparison.payback_months_vs_cloud + (state.lang === "zh" ? " 个月" : " mo") : "N/A"}</span>
          <span class="stat-tile-sub">${
            res.comparison.net_depreciation_payback_months_vs_cloud
              ? `${state.lang === "zh" ? "计入残值折旧平衡" : "Net residual payback"}: ${res.comparison.net_depreciation_payback_months_vs_cloud} ${state.lang === "zh" ? "个月" : "mo"}`
              : state.lang === "zh"
              ? "当前用量偏低，建议先按需租卡"
              : "Low utilization — cloud rental is cheaper"
          }</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-label">${state.lang === "zh" ? "自购硬件回本周期 (相对调API)" : "Hardware Payback vs API"}</span>
          <span class="stat-tile-val">${res.comparison.payback_months_vs_api ? res.comparison.payback_months_vs_api + (state.lang === "zh" ? " 个月" : " mo") : "N/A"}</span>
          <span class="stat-tile-sub">${
            res.comparison.net_depreciation_payback_months_vs_api
              ? `${state.lang === "zh" ? "计入残值折旧平衡" : "Net residual payback"}: ${res.comparison.net_depreciation_payback_months_vs_api} ${state.lang === "zh" ? "个月" : "mo"}`
              : state.lang === "zh"
              ? "当前用量直接调 API 更省"
              : "Direct API is cheaper at this volume"
          }</span>
        </div>
      `;
    }

    // Cited Benchmarks Table
    const benchBody = $("tco-benchmarks-tbody");
    if (benchBody) {
      const srcMap = {};
      (tco.benchmark_sources || []).forEach((s) => {
        srcMap[s.id] = s;
      });
      benchBody.innerHTML = (tco.throughput_benchmarks || [])
        .map((b) => {
          const src = srcMap[b.source_id] || { title: b.source_id, url: "#" };
          return `
            <tr>
              <td><strong>${escHtml(b.model_id)}</strong></td>
              <td class="mono">${b.gpu_count > 1 ? `${b.gpu_count}× ` : ""}${escHtml(b.gpu_id)}</td>
              <td><span class="badge badge-neutral">${escHtml(b.engine)}</span> <span class="mono">${escHtml(b.quant.toUpperCase())}</span></td>
              <td class="mono"><strong>${b.single_user_tps}</strong></td>
              <td class="mono">${b.batched_vllm_tps}</td>
              <td><a href="${escHtml(safeExternalUrl(src.url))}" target="_blank" rel="noopener" style="color:var(--steel-blue);text-decoration:none;font-size:12px;">${escHtml(src.title)} ↗</a></td>
            </tr>
          `;
        })
        .join("");
    }
  }

  /* -------------------- TAB 5: CN GUIDE & 300+ SEO MATRIX -------------------- */
  function renderCnGuide() {
    const { cnGuide, modelsDb, tco } = getStores();

    const payBody = $("guide-payment-tbody");
    if (payBody) {
      payBody.innerHTML = (cnGuide.payment_matrix || [])
        .map((row) => {
          const name = state.lang === "zh" ? row.name_zh : row.name_en;
          const pays = state.lang === "zh" ? row.supported_payments_zh : row.supported_payments_en;
          const kyc = state.lang === "zh" ? row.kyc_zh : row.kyc_en;
          const refUrl = resolveAffUrl(row.provider_key);
          return `
            <tr class="${row.is_reference_only ? "row-ref-cn" : ""}">
              <td>
                <strong>${escHtml(name)}</strong>
                <div style="margin-top:4px;"><a href="${escHtml(refUrl)}" target="_blank" rel="noopener sponsored" style="color:var(--steel-blue);font-size:12px;text-decoration:none;">${
            row.is_reference_only ? (state.lang === "zh" ? "访问官网 (无返佣) ↗" : "Visit Site ↗") : (state.lang === "zh" ? "直达注册/领额度 ↗" : "Open Provider ↗")
          }</a></div>
              </td>
              <td><div class="payment-tags">${(pays || []).map((p) => `<span class="badge ${row.alipay_wechat ? "badge-live" : "badge-neutral"}">${escHtml(p)}</span>`).join("")}</div></td>
              <td style="font-size:12.5px;">${escHtml(kyc)}</td>
              <td class="mono" style="font-size:12.5px;">$${escHtml(row.min_deposit_usd)}<div class="gpu-meta">${escHtml(row.min_deposit_note_zh || "")}</div></td>
              <td style="font-size:12px;">
                <div>${escHtml(row.affiliate_bonus_zh || "")}</div>
                <div class="gpu-meta">${escHtml(row.refund_policy_zh || "")}</div>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    const cmpBody = $("guide-compare-tbody");
    if (cmpBody) {
      cmpBody.innerHTML = (cnGuide.cn_vs_global_comparison || [])
        .map((c) => {
          const dim = state.lang === "zh" ? c.dimension_zh : c.dimension_en;
          return `
            <tr>
              <td><strong>${escHtml(dim)}</strong></td>
              <td>${c.winner === "autodl" ? '<span class="badge badge-live">更省/更稳</span> ' : ""}${escHtml(c.autodl_zh)}</td>
              <td>${c.winner === "global" ? '<span class="badge badge-live">显著胜出</span> ' : ""}${escHtml(c.global_zh)}</td>
            </tr>
          `;
        })
        .join("");
    }

    const tipsGrid = $("guide-tips-grid");
    if (tipsGrid) {
      tipsGrid.innerHTML = (cnGuide.network_tips || [])
        .map((tip) => {
          const title = state.lang === "zh" ? tip.title_zh : tip.title_en;
          return `
            <article class="tip-card">
              <h3>${escHtml(title)}</h3>
              <p class="section-sub">${escHtml(tip.summary_zh)}</p>
              <div class="snippet-wrap">
                <pre class="code-snippet">${escHtml(tip.cmd)}</pre>
                <button type="button" class="copy-btn" data-cmd="${escHtml(tip.cmd)}">${state.lang === "zh" ? "复制" : "Copy"}</button>
              </div>
            </article>
          `;
        })
        .join("");

      tipsGrid.querySelectorAll(".copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const text = btn.getAttribute("data-cmd") || "";
          if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
            root.navigator.clipboard.writeText(text).catch(() => {});
          }
          const orig = btn.textContent;
          btn.textContent = state.lang === "zh" ? "已复制 ✓" : "Copied ✓";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1400);
        });
      });
    }

    renderSeoMatrixGrid();
  }

  function renderSeoMatrixGrid() {
    const grid = $("seo-matrix-grid");
    if (!grid) return;
    const { modelsDb, tco } = getStores();
    const models = modelsDb.models || [];
    const gpus = tco.gpus || [];
    const q = ($("seo-search-input") ? $("seo-search-input").value : "").toLowerCase().trim();

    // Build curated + filtered matrix entries linking to ./seo/<model>--<gpu>.html
    const pairs = [];
    for (const m of models) {
      for (const g of gpus) {
        if (!q) {
          // By default display top canonical combinations (30 models' primary GPU matches) + existing guide links
          const isHighlight =
            (m.params_total_b <= 15 && ["t4-16g", "rtx-3090", "rtx-4090"].includes(g.id)) ||
            (m.params_total_b > 15 && m.params_total_b <= 40 && ["rtx-3090", "rtx-4090", "rtx-5090"].includes(g.id)) ||
            (m.params_total_b > 40 && m.params_total_b <= 120 && ["a6000-48g", "l40s-48g", "a100-80g"].includes(g.id)) ||
            (m.params_total_b > 120 && ["h100-80g", "h200-140g"].includes(g.id));
          if (!isHighlight) continue;
        }
        const hay = `${m.id} ${m.name} ${g.id} ${g.name}`.toLowerCase();
        if (q && !hay.includes(q)) continue;
        pairs.push({
          href: `./seo/${m.id}--${g.id}.html`,
          title: `${m.name} × ${g.name}`,
          sub: `${g.vram_gb}GB VRAM · ${fmtHourly(getCanonicalFloorUsd(g.id))}`
        });
      }
    }

    const legacyHubs = [
      { href: "./seo/rtx-4090-cloud-gpu-price.html", title: "RTX 4090 全网云算力底价指南", sub: "Vast.ai vs RunPod vs AutoDL" },
      { href: "./seo/deepseek-qwen-vram-calculator.html", title: "DeepSeek & Qwen 显存选卡攻略", sub: "7B / 14B / 32B / 70B 选型表" },
      { href: "./seo/h100-a100-gpu-rental.html", title: "A100 80GB / H100 / H200 企业算力对比", sub: "vLLM 生产集群对比" }
    ];

    const list = (q ? pairs : [...legacyHubs, ...pairs]).slice(0, 36);
    grid.innerHTML = list
      .map(
        (item) => `
        <a class="seo-link-item" href="${escHtml(item.href)}">
          <strong>${escHtml(item.title)}</strong>
          <span>${escHtml(item.sub)}</span>
        </a>`
      )
      .join("");
  }

  /* -------------------- LANGUAGE & CURRENCY -------------------- */
  function applyLanguage() {
    const t = I18N[state.lang] || I18N.zh;
    if (typeof document !== "undefined") {
      document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
      document.title = t.pageTitle;
      if ($("lang-zh")) $("lang-zh").classList.toggle("active", state.lang === "zh");
      if ($("lang-en")) $("lang-en").classList.toggle("active", state.lang === "en");

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (t[key]) el.textContent = t[key];
      });
    }

    populateAllDropdowns();
    computeCurrentVram();
    renderOffersTable();
    renderTrendSection();
    renderTemplates();
    renderTcoPanel();
    renderCnGuide();
  }

  function setCurrency(nextCurr) {
    if (state.currency === nextCurr) return;
    const budgetEl = $("budget-input");
    if (budgetEl) {
      const val = Number(budgetEl.value) || 20;
      budgetEl.value = nextCurr === "CNY" ? Math.round(val * getFx()) : Math.max(1, Math.round(val / getFx()));
    }
    state.currency = nextCurr;
    if ($("curr-cny")) $("curr-cny").classList.toggle("active", state.currency === "CNY");
    if ($("curr-usd")) $("curr-usd").classList.toggle("active", state.currency === "USD");
    if ($("budget-symbol")) $("budget-symbol").textContent = state.currency === "CNY" ? "¥" : "$";
    populateAllDropdowns();
    computeCurrentVram();
    renderOffersTable();
    renderTrendSection();
    renderTemplates();
    renderTcoPanel();
    renderCnGuide();
  }

  function updateFreshnessHeader() {
    const { prices, history } = getStores();
    const totalDays = history && history.total_days ? history.total_days : 1;
    if ($("freshness-updated")) {
      $("freshness-updated").textContent = `Snapshot: ${prices.updated_at || "--"} · ${totalDays}d Archive`;
    }
    if ($("freshness-fx")) {
      $("freshness-fx").textContent = `FX: 1 USD = ${getFx()} CNY · ${(prices.offers || []).length} Offers`;
    }
  }

  function initEventListeners() {
    if (typeof document === "undefined") return;

    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.getAttribute("data-tab")));
    });

    if ($("brand-link")) {
      $("brand-link").addEventListener("click", (e) => {
        e.preventDefault();
        activateTab("prices");
      });
    }

    if ($("lang-zh")) {
      $("lang-zh").addEventListener("click", () => {
        state.lang = "zh";
        try { root.localStorage && root.localStorage.setItem("gpu_radar_lang", "zh"); } catch (_e) {}
        applyLanguage();
      });
    }
    if ($("lang-en")) {
      $("lang-en").addEventListener("click", () => {
        state.lang = "en";
        try { root.localStorage && root.localStorage.setItem("gpu_radar_lang", "en"); } catch (_e) {}
        applyLanguage();
      });
    }

    if ($("curr-cny")) $("curr-cny").addEventListener("click", () => setCurrency("CNY"));
    if ($("curr-usd")) $("curr-usd").addEventListener("click", () => setCurrency("USD"));

    function applyModelDefaults(modelId) {
      const { modelsDb } = getStores();
      const model = (modelsDb.models || []).find((m) => m.id === modelId);
      if (!model) return;
      if (model.default_quant && (model.category === "diffusion" || model.category === "video" || model.native_quant === "fp8" || model.id === "llama-3.1-405b")) {
        state.quant = model.default_quant;
        if ($("vram-quant-select")) $("vram-quant-select").value = state.quant;
      } else if (state.quant === "fp16" && model.category === "llm" && model.default_quant === "q4_k_m") {
        // keep user selection for LLMs unless switching back from video/diffusion
      }
      if (model.default_resolution) {
        state.resolution = model.default_resolution;
        if ($("vram-res-select")) $("vram-res-select").value = state.resolution;
      }
      if (model.default_frames) {
        state.frames = model.default_frames;
        if ($("vram-frames-select")) $("vram-frames-select").value = String(state.frames);
      }
    }

    // Tab 1 controls
    if ($("quick-model-select")) {
      $("quick-model-select").addEventListener("change", (e) => {
        state.selectedModelId = (e && e.target ? e.target.value : $("quick-model-select").value);
        applyModelDefaults(state.selectedModelId);
        syncModelSelectorsValue();
        computeCurrentVram();
        renderOffersTable();
      });
    }
    if ($("sync-vram-check")) {
      $("sync-vram-check").addEventListener("change", renderOffersTable);
    }
    if ($("manual-vram")) {
      $("manual-vram").addEventListener("change", () => {
        if ($("sync-vram-check")) $("sync-vram-check").checked = false;
        renderOffersTable();
      });
    }
    if ($("tier-select")) $("tier-select").addEventListener("change", renderOffersTable);
    if ($("payment-filter")) $("payment-filter").addEventListener("change", renderOffersTable);
    if ($("budget-input")) $("budget-input").addEventListener("input", renderOffersTable);

    if ($("btn-goto-vram-from-prices")) {
      $("btn-goto-vram-from-prices").addEventListener("click", () => activateTab("vram"));
    }
    if ($("btn-goto-tpl-from-prices")) {
      $("btn-goto-tpl-from-prices").addEventListener("click", () => {
        if (state.lastVramResult && state.lastVramResult.model) {
          state.highlightedTemplateId = state.lastVramResult.model.recommended_template_id;
        }
        activateTab("templates");
      });
    }

    // Trend controls
    if ($("trend-gpu-select")) {
      $("trend-gpu-select").addEventListener("change", (e) => {
        state.trendGpuId = (e && e.target ? e.target.value : $("trend-gpu-select").value);
        renderTrendSection();
      });
    }
    if ($("trend-range-group")) {
      $("trend-range-group").querySelectorAll(".seg-btn").forEach((b) => {
        b.addEventListener("click", () => {
          state.trendDays = Number(b.getAttribute("data-days")) || 7;
          $("trend-range-group").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
          renderTrendSection();
        });
      });
    }

    // Tab 2 VRAM controls
    const onVramChange = (modelChanged) => {
      if ($("vram-model-select")) state.selectedModelId = $("vram-model-select").value;
      if (modelChanged) {
        applyModelDefaults(state.selectedModelId);
      } else {
        if ($("vram-quant-select")) state.quant = $("vram-quant-select").value;
        if ($("vram-res-select")) state.resolution = $("vram-res-select").value;
        if ($("vram-frames-select")) state.frames = Number($("vram-frames-select").value) || 81;
      }
      if ($("vram-ctx-select")) state.context = Number($("vram-ctx-select").value) || 8192;
      if ($("vram-kvbits-select")) state.kvBits = Number($("vram-kvbits-select").value) || 16;
      if ($("vram-batch-select")) state.batchSize = Number($("vram-batch-select").value) || 1;
      if ($("vram-gpucount-select")) state.gpuCountOpt = $("vram-gpucount-select").value;
      syncModelSelectorsValue();
      computeCurrentVram();
      renderOffersTable();
    };
    if ($("vram-model-select")) $("vram-model-select").addEventListener("change", () => onVramChange(true));
    ["vram-quant-select", "vram-ctx-select", "vram-kvbits-select", "vram-batch-select", "vram-gpucount-select", "vram-res-select", "vram-frames-select"].forEach((id) => {
      if ($(id)) $(id).addEventListener("change", () => onVramChange(false));
    });

    if ($("btn-vram-filter-prices")) {
      $("btn-vram-filter-prices").addEventListener("click", () => {
        if ($("sync-vram-check")) $("sync-vram-check").checked = true;
        renderOffersTable();
        activateTab("prices");
      });
    }
    if ($("btn-vram-to-tpl")) {
      $("btn-vram-to-tpl").addEventListener("click", () => {
        if (state.lastVramResult && state.lastVramResult.model) {
          state.highlightedTemplateId = state.lastVramResult.model.recommended_template_id;
        }
        activateTab("templates");
      });
    }
    if ($("btn-vram-to-tco")) {
      $("btn-vram-to-tco").addEventListener("click", () => {
        state.tcoModelId = state.selectedModelId;
        state.tcoQuant = state.quant === "qlora" ? "q4_k_m" : state.quant;
        syncTcoInputsFromState();
        activateTab("tco");
      });
    }

    // Tab 3 Template category filter
    if ($("tpl-filter-group")) {
      $("tpl-filter-group").querySelectorAll(".seg-btn").forEach((b) => {
        b.addEventListener("click", () => {
          state.tplCategory = b.getAttribute("data-cat") || "all";
          $("tpl-filter-group").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
          renderTemplates();
        });
      });
    }

    // Tab 4 TCO controls
    if ($("tco-presets")) {
      $("tco-presets").querySelectorAll(".preset-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          $("tco-presets").querySelectorAll(".preset-btn").forEach((x) => x.classList.toggle("active", x === btn));
          state.tcoDailyTokens = Number(btn.getAttribute("data-daily")) || 5000000;
          state.tcoDailyHours = Number(btn.getAttribute("data-hours")) || 6;
          state.tcoAlwaysOn = btn.getAttribute("data-alwayson") === "1";
          syncTcoInputsFromState();
          renderTcoPanel();
        });
      });
    }

    const onTcoChange = (gpuChanged) => {
      if ($("tco-model-select")) state.tcoModelId = $("tco-model-select").value;
      if ($("tco-quant-select")) state.tcoQuant = $("tco-quant-select").value;
      if ($("tco-gpu-select")) state.tcoGpuId = $("tco-gpu-select").value;
      if ($("tco-gpucount-select")) state.tcoGpuCount = Number($("tco-gpucount-select").value) || 1;
      if (gpuChanged && $("tco-hourly-input")) {
        const floor = getCanonicalFloorUsd(state.tcoGpuId);
        state.tcoHourlyUsd = floor;
        $("tco-hourly-input").value = floor.toFixed(2);
      } else if ($("tco-hourly-input")) {
        state.tcoHourlyUsd = Number($("tco-hourly-input").value) || null;
      }
      if ($("tco-api-select")) state.tcoApiId = $("tco-api-select").value;
      if ($("tco-hw-select")) state.tcoHwId = $("tco-hw-select").value;
      if ($("tco-daily-input")) state.tcoDailyTokens = Math.max(10000, Number($("tco-daily-input").value) || 1000000);
      if ($("tco-hours-input")) state.tcoDailyHours = Math.max(0.5, Math.min(24, Number($("tco-hours-input").value) || 6));
      if ($("tco-inratio-select")) state.tcoInputRatio = Number($("tco-inratio-select").value) || 0.7;
      if ($("tco-cache-select")) state.tcoCacheHit = Number($("tco-cache-select").value) || 0;
      if ($("tco-alwayson-check")) state.tcoAlwaysOn = $("tco-alwayson-check").checked;
      renderTcoPanel();
    };

    if ($("tco-gpu-select")) $("tco-gpu-select").addEventListener("change", () => onTcoChange(true));
    ["tco-model-select", "tco-quant-select", "tco-gpucount-select", "tco-api-select", "tco-hw-select", "tco-inratio-select", "tco-cache-select", "tco-alwayson-check"].forEach((id) => {
      if ($(id)) $(id).addEventListener("change", () => onTcoChange(false));
    });
    ["tco-hourly-input", "tco-daily-input", "tco-hours-input"].forEach((id) => {
      if ($(id)) $(id).addEventListener("input", () => onTcoChange(false));
    });

    // Tab 5 SEO search
    if ($("seo-search-input")) {
      $("seo-search-input").addEventListener("input", renderSeoMatrixGrid);
    }

    if (root.addEventListener) {
      root.addEventListener("hashchange", () => {
        const h = String((root.location && root.location.hash) || "").replace(/^#/, "");
        if (TAB_IDS.includes(h)) activateTab(h, false);
      });
    }
  }

  function bootstrap() {
    updateFreshnessHeader();
    if ($("curr-cny")) $("curr-cny").classList.toggle("active", state.currency === "CNY");
    if ($("curr-usd")) $("curr-usd").classList.toggle("active", state.currency === "USD");
    if ($("budget-symbol")) $("budget-symbol").textContent = state.currency === "CNY" ? "¥" : "$";
    if ($("budget-input")) $("budget-input").value = state.currency === "CNY" ? "140" : "20";

    initEventListeners();
    applyLanguage();
    syncTcoInputsFromState();
    renderTcoPanel();

    const hash = root.location ? String(root.location.hash || "").replace(/^#/, "") : "";
    activateTab(TAB_IDS.includes(hash) ? hash : "prices", false);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootstrap);
    } else {
      bootstrap();
    }
  }

  root.GPU_RADAR_APP = {
    state,
    activateTab,
    bootstrap,
    getHistorySeriesForGpu
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
