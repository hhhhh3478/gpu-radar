/**
 * ============================================================================
 * 💰 返佣链接配置中心与轻量统计埋点 (Affiliate & Analytics Configuration)
 * ============================================================================
 * 使用说明（中文）：
 * 你只需要把下方引号里的 `YOUR_..._ID` 替换成你在各平台免费注册后拿到的推广 ID，
 * 全站（首页比价表、5 大一键部署模板直达链接、300+ SEO 子页面）的「租用 / 领赠金」按钮
 * 就会自动注入你的返佣追踪参数！
 *
 * 各平台免费获取推广 ID 入口：
 * 1. Vast.ai (0 门槛, 终身 3% 消费分成, 支持 PayPal / Wise 提现):
 *    注册登录 https://cloud.vast.ai/referrals/ 复制你的 ref_id，替换下方的 "YOUR_VAST_ID"
 * 2. RunPod (新客抽 $5–$500 赠金, 满 25 人升级 PartnerStack 10% 现金返佣):
 *    注册登录 https://www.runpod.io/console/referrals 复制你的 ref 码，替换下方的 "YOUR_RUNPOD_ID"
 * 3. DigitalOcean (送新客 $200 试用金极好推, 你拿前 12 个月 10% 现金返佣):
 *    申请地址 https://www.digitalocean.com/partners/affiliate-program 复制链接后缀 ID，替换下方的 "YOUR_DO_ID"
 * 4. Vultr (每带来 1 位活跃付费新客最高奖 $100 美金, PayPal 提现):
 *    注册登录 https://my.vultr.com/affiliate/ 复制你的 ref 号，替换下方的 "YOUR_VULTR_ID"
 *
 * 【安全兜底机制】
 * 如果你还没来得及替换某个平台的 `YOUR_..._ID` 占位符，本站的 `buildAffiliateUrl()` 会自动
 * 剥离无效占位符参数，确保用户点击官网和一键部署模板时依然能 100% 正常打开目标页面，不会报错！
 *
 * 【无 Cookie 隐私统计 (GoatCounter / Cloudflare Web Analytics)】
 * - GoatCounter (免费开源, 免弹窗): 填写 `goatcounterCode` (例如 "gpuradar")
 * - Cloudflare Web Analytics (免费): 填写 `cfBeaconToken` (32 位 token)
 * 留空则不加载外部脚本；同时所有外链点击会在本地 localStorage 记录匿名测试统计 (`gpu_radar_click_stats`)。
 * ============================================================================
 */
(function (root) {
  "use strict";

  var AFFILIATES = {
    vast: {
      url: "https://cloud.vast.ai/?ref_id=YOUR_VAST_ID",
      ref_param: "ref_id",
      ref_id: "YOUR_VAST_ID",
      placeholder: "YOUR_VAST_ID",
      bonus_zh: "按秒计费 · 全网底价",
      bonus_en: "Per-second billing · Lowest floor"
    },
    runpod: {
      url: "https://runpod.io?ref=YOUR_RUNPOD_ID",
      ref_param: "ref",
      ref_id: "YOUR_RUNPOD_ID",
      placeholder: "YOUR_RUNPOD_ID",
      bonus_zh: "🎁 走链接注册抽 $5–$500 赠金",
      bonus_en: "🎁 Sign up bonus: $5–$500 credit"
    },
    digitalocean: {
      url: "https://m.do.co/c/YOUR_DO_ID",
      fallback_url: "https://www.digitalocean.com/products/gpu-droplets",
      ref_param: "path_suffix",
      ref_id: "YOUR_DO_ID",
      placeholder: "YOUR_DO_ID",
      bonus_zh: "🔥 送新用户 $200 免费额度",
      bonus_en: "🔥 $200 Free Credit for new users"
    },
    vultr: {
      url: "https://www.vultr.com/?ref=YOUR_VULTR_ID",
      ref_param: "ref",
      ref_id: "YOUR_VULTR_ID",
      placeholder: "YOUR_VULTR_ID",
      bonus_zh: "🎁 新客享免费算力体验金",
      bonus_en: "🎁 Free cloud credit for new accounts"
    },
    lambda: {
      url: "https://lambdalabs.com/service/gpu-cloud",
      ref_param: null,
      ref_id: "",
      placeholder: "",
      bonus_zh: "企业级直连集群 · 无溢价",
      bonus_en: "Enterprise AI cluster · Transparent pricing"
    },
    gcp: {
      url: "https://cloud.google.com/compute/gpus-pricing",
      ref_param: null,
      ref_id: "",
      placeholder: "",
      bonus_zh: "新客享 $300 试用赠金",
      bonus_en: "$300 Free Trial for new accounts"
    },
    colab: {
      url: "https://colab.research.google.com/",
      ref_param: null,
      ref_id: "",
      placeholder: "",
      bonus_zh: "Google 账号直接免费用",
      bonus_en: "Free tier with Google account"
    },
    autodl: {
      url: "https://www.autodl.com/",
      ref_param: null,
      ref_id: "",
      placeholder: "",
      is_reference_only: true,
      bonus_zh: "国内算力对照基准（无返佣，仅供诚实比价）",
      bonus_en: "Mainland China price benchmark (Reference only, no affiliate)"
    }
  };

  var ANALYTICS = {
    goatcounterCode: "", // 例如填写 "gpuradar" -> 自动加载 https://gpuradar.goatcounter.com/count.js
    cfBeaconToken: "",   // 例如填写 Cloudflare Web Analytics 的 32 位 token
    localStatsKey: "gpu_radar_click_stats"
  };

  function extractConfiguredRefId(providerKey) {
    var entry = AFFILIATES[providerKey];
    if (!entry || entry.is_reference_only) return "";

    var rawId = (entry.ref_id || "").trim();
    var placeholder = entry.placeholder || "";

    // 如果用户只修改了 url 中的 YOUR_..._ID 而没改 ref_id 字段，尝试从 url 中反解析
    if ((!rawId || /^YOUR_.*_ID$/i.test(rawId)) && entry.url) {
      if (providerKey === "digitalocean") {
        var doMatch = entry.url.match(/m\.do\.co\/c\/([^/?#]+)/i);
        if (doMatch && doMatch[1]) rawId = doMatch[1];
      } else if (entry.ref_param) {
        try {
          var parsed = new URL(entry.url);
          var paramVal = parsed.searchParams.get(entry.ref_param);
          if (paramVal) rawId = paramVal.trim();
        } catch (_e) {
          var reg = new RegExp("[?&]" + entry.ref_param + "=([^&#]+)");
          var m = entry.url.match(reg);
          if (m && m[1]) rawId = decodeURIComponent(m[1]).trim();
        }
      }
    }

    if (!rawId || /^YOUR_.*_ID$/i.test(rawId)) return "";
    
    return rawId;
  }

  function isAffiliateConfigured(providerKey) {
    var entry = AFFILIATES[providerKey];
    if (!entry || entry.is_reference_only || !entry.ref_param) return false;
    return extractConfiguredRefId(providerKey).length > 0;
  }

  function stripBrokenPlaceholders(urlStr) {
    if (!urlStr) return "#";
    try {
      var u = new URL(urlStr);
      var toDelete = [];
      u.searchParams.forEach(function (val, key) {
        if (/^YOUR_.*_ID$/i.test(val) || val === "") {
          toDelete.push(key);
        }
      });
      toDelete.forEach(function (k) {
        u.searchParams.delete(k);
      });
      return u.toString();
    } catch (_e) {
      return urlStr
        .replace(/([?&])(ref_id|ref)=YOUR_[A-Z0-9_]+(&|$)/gi, function (_m, p1, _p2, p3) {
          return p1 === "?" && p3 === "&" ? "?" : p3 === "&" ? "&" : "";
        })
        .replace(/[?&]$/, "");
    }
  }

  /**
   * 构造带有返佣参数的直达链接（支持首页平台链接 & 一键部署模板 URL）。
   * 若尚未填写 YOUR_..._ID 占位符，会自动剥离无效占位参数以保证外链正常打开。
   */
  function buildAffiliateUrl(providerKey, customUrl) {
    var entry = AFFILIATES[providerKey];
    if (!entry && !customUrl) return "#";

    var refId = entry ? extractConfiguredRefId(providerKey) : "";
    var targetUrl = customUrl || (entry ? entry.url : "#");
    try {
      var checked = new URL(targetUrl);
      if (checked.protocol !== "https:") return "#";
      if (entry && customUrl) {
        var allowed = {vast:["cloud.vast.ai","vast.ai"],runpod:["runpod.io","www.runpod.io","console.runpod.io"],digitalocean:["m.do.co","www.digitalocean.com"],vultr:["www.vultr.com"],autodl:["www.autodl.com"],colab:["colab.research.google.com"]};
        if (allowed[providerKey] && !allowed[providerKey].includes(checked.hostname)) return "#";
      }
    } catch (_) { return "#"; }

    // 针对 DigitalOcean 首页占位符兜底：m.do.co/c/YOUR_DO_ID 会 404，未配置时回退官网 GPU 产品页
    if (providerKey === "digitalocean" && !customUrl && !refId && entry && entry.fallback_url) {
      return entry.fallback_url;
    }

    // 如果未配置真实返佣 ID，剥离任何占位符参数返回干净 URL
    if (!refId || !entry || !entry.ref_param) {
      return stripBrokenPlaceholders(targetUrl);
    }

    // DigitalOcean 短链形式：若传入的是自定义官网链接则附加 ref 参数；若是 m.do.co 短链则替换占位符
    if (providerKey === "digitalocean") {
      if (true) {
        return "https://m.do.co/c/" + encodeURIComponent(refId);
      }
      if (/m\.do\.co\/c\//i.test(customUrl)) {
        return customUrl.replace(/m\.do\.co\/c\/[^/?#]+/i, "m.do.co/c/" + encodeURIComponent(refId));
      }
      try {
        var doUrl = new URL(customUrl);
        doUrl.searchParams.set("refcode", refId);
        return doUrl.toString();
      } catch (_e) {
        return stripBrokenPlaceholders(customUrl);
      }
    }

    // Vast (`ref_id`) / RunPod (`ref`) / Vultr (`ref`) 统一注入 query 参数
    try {
      var u = new URL(targetUrl);
      u.searchParams.set(entry.ref_param, refId);
      return u.toString();
    } catch (_e) {
      var clean = stripBrokenPlaceholders(targetUrl);
      var sep = clean.indexOf("?") === -1 ? "?" : "&";
      return clean + sep + encodeURIComponent(entry.ref_param) + "=" + encodeURIComponent(refId);
    }
  }

  /**
   * 非 PII 出站点击追踪：
   * 1. 若配置了 GoatCounter，发送事件 `out-<providerKey>-<contextLabel>`
   * 2. 若配置了 Cloudflare Zaraz/Beacon 自定义事件钩子，尝试触发
   * 3. 写入本地 localStorage (`gpu_radar_click_stats`) 便于站长在浏览器 DevTools 立即验收
   */
  function trackOutboundClick(providerKey, contextLabel, gpuOrTemplateId) {
    var provider = String(providerKey || "unknown").toLowerCase();
    var ctx = String(contextLabel || "table").toLowerCase();
    var targetId = String(gpuOrTemplateId || "general");
    var eventPath = "out-" + provider + "-" + ctx;

    // 1. GoatCounter 无 Cookie 事件
    try {
      if (root.goatcounter && typeof root.goatcounter.count === "function") {
        root.goatcounter.count({
          path: eventPath + (targetId ? "/" + targetId : ""),
          title: "Outbound " + provider + " (" + ctx + ": " + targetId + ")",
          event: true
        });
      }
    } catch (_e1) {}

    // 2. Cloudflare Web Analytics / Zaraz 兼容钩子
    try {
      if (root.zaraz && typeof root.zaraz.track === "function") {
        root.zaraz.track(eventPath, {
          provider: provider,
          context: ctx,
          target: targetId
        });
      }
    } catch (_e2) {}

    // 3. 本地非 PII 测试计数器 (localStorage)
    try {
      if (typeof root.localStorage !== "undefined") {
        var key = ANALYTICS.localStatsKey || "gpu_radar_click_stats";
        var raw = root.localStorage.getItem(key);
        var stats = raw ? JSON.parse(raw) : { total: 0, by_provider: {}, by_event: {}, last_click_at: null };
        if (!stats || typeof stats !== "object") {
          stats = { total: 0, by_provider: {}, by_event: {}, last_click_at: null };
        }
        stats.total = (stats.total || 0) + 1;
        stats.by_provider = stats.by_provider || {};
        stats.by_event = stats.by_event || {};
        stats.by_provider[provider] = (stats.by_provider[provider] || 0) + 1;
        stats.by_event[eventPath] = (stats.by_event[eventPath] || 0) + 1;
        stats.last_target = targetId;
        stats.last_click_at = new Date().toISOString();
        root.localStorage.setItem(key, JSON.stringify(stats));
      }
    } catch (_e3) {}

    return eventPath;
  }

  function injectAnalyticsScripts() {
    if (typeof root.document === "undefined" || !root.document.head) return;

    var gcCode = (ANALYTICS.goatcounterCode || "").trim();
    if (gcCode && !root.document.querySelector("script[data-goatcounter]")) {
      var gc = root.document.createElement("script");
      gc.async = true;
      gc.setAttribute("data-goatcounter", "https://" + encodeURIComponent(gcCode) + ".goatcounter.com/count");
      gc.src = "https://gc.zgo.at/count.js";
      root.document.head.appendChild(gc);
    }

    var cfToken = (ANALYTICS.cfBeaconToken || "").trim();
    if (cfToken && !root.document.querySelector("script[data-cf-beacon]")) {
      var cf = root.document.createElement("script");
      cf.defer = true;
      cf.src = "https://static.cloudflareinsights.com/beacon.min.js";
      cf.setAttribute("data-cf-beacon", JSON.stringify({ token: cfToken }));
      root.document.head.appendChild(cf);
    }
  }

  if (root.document) root.document.addEventListener("click", function (event) {
    var a = event.target.closest && event.target.closest("a");
    if (!a || a.hasAttribute("data-provider") || !a.rel.includes("sponsored")) return;
    try {
      var host = new URL(a.href).hostname;
      var provider = Object.keys(AFFILIATES).find(function(k) { return new URL(AFFILIATES[k].url).hostname === host; });
      if (provider) trackOutboundClick(provider, "guide", "general");
    } catch (_) {}
  });
  root.GPU_RADAR_AFFILIATES = AFFILIATES;
  root.GPU_RADAR_ANALYTICS = ANALYTICS;
  root.isAffiliateConfigured = isAffiliateConfigured;
  root.buildAffiliateUrl = buildAffiliateUrl;
  root.trackOutboundClick = trackOutboundClick;

  if (typeof root.document !== "undefined") {
    if (root.document.readyState === "loading") {
      root.document.addEventListener("DOMContentLoaded", injectAnalyticsScripts);
    } else {
      injectAnalyticsScripts();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
