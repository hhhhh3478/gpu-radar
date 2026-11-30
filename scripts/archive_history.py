#!/usr/bin/env python3
"""
每日 GPU 价格历史快照归档与 7/30/90 天趋势聚合脚本 (T0.3)
- 读取 data/prices.json (或传入的 prices payload)
- 写入当日真实快照 data/history/YYYY-MM-DD.json（严禁伪造历史数据）
- 扫描 data/history/ 下全部真实每日快照，聚合生成：
  1. data/history/index.json
  2. data/history_data.js (window.GPU_RADAR_HISTORY = ...)
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import os
import re
import statistics
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_PRICES_PATH = ROOT_DIR / "data" / "prices.json"
DEFAULT_HISTORY_DIR = ROOT_DIR / "data" / "history"
DEFAULT_HISTORY_JS_PATH = ROOT_DIR / "data" / "history_data.js"

DATE_FILE_RE = re.compile(r"^(\d{4}-\d{2}-\d{2})\.json$")


def atomic_write(path, text, encoding="utf-8"):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(text, encoding=encoding)
    os.replace(temp, path)


def _round2(val: float) -> float:
    return round(float(val), 2)


def _quantile(sorted_vals: list[float], q: float) -> float:
    if not sorted_vals:
        return 0.0
    if len(sorted_vals) == 1:
        return float(sorted_vals[0])
    pos = (len(sorted_vals) - 1) * q
    lo = int(pos)
    hi = min(len(sorted_vals) - 1, lo + 1)
    frac = pos - lo
    return sorted_vals[lo] * (1.0 - frac) + sorted_vals[hi] * frac


def compute_daily_gpu_summary(prices_payload: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """从当日 offers 聚合每款标准 GPU 的全球市场日度统计指标。"""
    gpus_canonical = prices_payload.get("gpus_canonical") or []
    offers = prices_payload.get("offers") or []

    grouped_all: dict[str, list[dict[str, Any]]] = {}
    for offer in offers:
        gid = offer.get("gpu_id")
        if gid:
            grouped_all.setdefault(gid, []).append(offer)

    summary: dict[str, dict[str, Any]] = {}
    canonical_order = [g["id"] for g in gpus_canonical if g.get("id")]
    for gid in grouped_all:
        if gid not in canonical_order:
            canonical_order.append(gid)

    canonical_names = {g["id"]: g.get("name", g["id"]) for g in gpus_canonical if g.get("id")}

    for gid in canonical_order:
        gpu_offers = grouped_all.get(gid, [])
        if not gpu_offers:
            continue

        # 市场底价/分位数统计基于全球付费云实例（排除免费试用和国内参考标尺 cn_ref）
        paid_global = [
            o
            for o in gpu_offers
            if o.get("region_type", "global") == "global"
            and o.get("tier") != "free"
            and (o.get("usd_per_hr") is not None and float(o["usd_per_hr"]) > 0)
        ]
        if not paid_global:
            paid_global = [
                o
                for o in gpu_offers
                if o.get("tier") != "free"
                and (o.get("usd_per_hr") is not None and float(o["usd_per_hr"]) > 0)
            ]
        if not paid_global:
            continue

        paid_sorted = sorted(paid_global, key=lambda o: float(o["usd_per_hr"]))
        cheapest = paid_sorted[0]
        min_usd = _round2(float(cheapest["usd_per_hr"]))
        min_provider = str(cheapest.get("provider_key", "unknown"))

        # 基于同一组全球付费报价底价计算一致的分位数与中位数，保证 min <= p25 <= median <= p75
        all_floors = sorted(float(o["usd_per_hr"]) for o in paid_global)

        p25_usd = _round2(_quantile(all_floors, 0.25))
        median_usd = _round2(statistics.median(all_floors))
        p75_usd = _round2(_quantile(all_floors, 0.75))

        ondemand_prices = [
            float(o["usd_per_hr"])
            for o in paid_global
            if o.get("tier") == "ondemand"
        ]
        ondemand_min_usd = _round2(min(ondemand_prices)) if ondemand_prices else None

        summary[gid] = {
            "gpu": canonical_names.get(gid) or gpu_offers[0].get("gpu") or gid,
            "min_usd": min_usd,
            "p25_usd": p25_usd,
            "median_usd": median_usd,
            "p75_usd": p75_usd,
            "ondemand_min_usd": ondemand_min_usd,
            "min_provider": min_provider,
            "offer_count": len(gpu_offers),
        }
    return summary


def _compute_buy_signal(
    current_min: float,
    current_median: float,
    all_time_low: float,
    daily_points: list[dict[str, Any]],
) -> str:
    if len(daily_points) <= 1:
        # 首日真实快照：若当前底价明显低于中位数（或处于当前最低），标记 good
        return "good" if current_min <= current_median * 0.92 else "fair"

    recent_30 = daily_points[-30:]
    avg_30_min = statistics.mean(float(p["min_usd"]) for p in recent_30)
    if current_min <= all_time_low * 1.03 or current_min <= avg_30_min * 0.95:
        return "good"
    if current_min <= avg_30_min * 1.12:
        return "fair"
    return "high"


def _build_window_stats(daily_points: list[dict[str, Any]], days: int) -> dict[str, Any]:
    sliced = daily_points[-days:] if len(daily_points) > days else list(daily_points)
    mins = [float(p["min_usd"]) for p in sliced]
    meds = [float(p["median_usd"]) for p in sliced]
    return {
        "days": len(sliced),
        "dates": [p["date"] for p in sliced],
        "min_usd": _round2(min(mins)),
        "max_usd": _round2(max(mins)),
        "avg_min_usd": _round2(statistics.mean(mins)),
        "avg_median_usd": _round2(statistics.mean(meds)),
        "daily": sliced,
    }


def aggregate_history(history_dir: Path, generated_at: str | None = None) -> dict[str, Any]:
    """扫描 history_dir 下的全部真实每日快照并聚合 7/30/90 天历史序列。"""
    snapshot_files: list[tuple[str, Path]] = []
    if history_dir.exists():
        for path in history_dir.iterdir():
            if not path.is_file():
                continue
            m = DATE_FILE_RE.match(path.name)
            if m:
                snapshot_files.append((m.group(1), path))

    snapshot_files.sort(key=lambda item: item[0])

    all_dates: list[str] = []
    per_gpu_daily: dict[str, list[dict[str, Any]]] = {}
    gpu_names: dict[str, str] = {}
    canonical_order: list[str] = []
    latest_generated_at = generated_at

    for snap_date, snap_path in snapshot_files:
        try:
            payload = json.loads(snap_path.read_text(encoding="utf-8"))
            if not payload.get("offers"): continue
        except (ValueError, OSError):
            print(f"[WARN] Skipping corrupt snapshot: {snap_path.name}")
            continue
        all_dates.append(snap_date)
        if not latest_generated_at and payload.get("updated_at"):
            latest_generated_at = payload["updated_at"]

        for g in payload.get("gpus_canonical") or []:
            gid = g.get("id")
            if gid and gid not in canonical_order:
                canonical_order.append(gid)
            if gid and g.get("name"):
                gpu_names[gid] = g["name"]

        day_summary = payload.get("summary")
        if not isinstance(day_summary, dict) or not day_summary:
            day_summary = compute_daily_gpu_summary(payload)

        for gid, stats in day_summary.items():
            if gid not in canonical_order:
                canonical_order.append(gid)
            if stats.get("gpu"):
                gpu_names[gid] = stats["gpu"]
            point = {
                "date": snap_date,
                "min_usd": _round2(float(stats["min_usd"])),
                "median_usd": _round2(float(stats["median_usd"])),
                "ondemand_min_usd": (
                    _round2(float(stats["ondemand_min_usd"]))
                    if stats.get("ondemand_min_usd") is not None
                    else None
                ),
                "p25_usd": (
                    _round2(float(stats["p25_usd"]))
                    if stats.get("p25_usd") is not None
                    else None
                ),
                "p75_usd": (
                    _round2(float(stats["p75_usd"]))
                    if stats.get("p75_usd") is not None
                    else None
                ),
                "min_provider": str(stats.get("min_provider", "unknown")),
            }
            per_gpu_daily.setdefault(gid, []).append(point)

    if not latest_generated_at:
        latest_generated_at = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    series: dict[str, Any] = {}
    for gid in canonical_order:
        points = per_gpu_daily.get(gid, [])
        if not points:
            continue
        points.sort(key=lambda p: p["date"])

        # All-time low across all archived snapshots
        low_point = min(points, key=lambda p: (p["min_usd"], p["date"]))
        latest_point = points[-1]
        daily_90 = points[-90:] if len(points) > 90 else list(points)

        buy_signal = _compute_buy_signal(
            current_min=float(latest_point["min_usd"]),
            current_median=float(latest_point["median_usd"]),
            all_time_low=float(low_point["min_usd"]),
            daily_points=points,
        )

        # Strip min_provider inside daily points only if keeping compact; keeping it is tiny and useful
        daily_clean = [
            {
                "date": p["date"],
                "min_usd": p["min_usd"],
                "median_usd": p["median_usd"],
                "ondemand_min_usd": p["ondemand_min_usd"],
                **(
                    {"p25_usd": p["p25_usd"], "p75_usd": p["p75_usd"]}
                    if p.get("p25_usd") is not None and p.get("p75_usd") is not None
                    else {}
                ),
            }
            for p in daily_90
        ]

        series[gid] = {
            "gpu": gpu_names.get(gid, gid),
            "all_time_low_usd": low_point["min_usd"],
            "all_time_low_date": low_point["date"],
            "all_time_low_provider": low_point["min_provider"],
            "current_min_usd": latest_point["min_usd"],
            "current_p25_usd": latest_point.get("p25_usd"),
            "current_median_usd": latest_point["median_usd"],
            "current_p75_usd": latest_point.get("p75_usd"),
            "current_ondemand_min_usd": latest_point.get("ondemand_min_usd"),
            "buy_signal": buy_signal,
            "daily": daily_clean,
            "windows": {
                "7d": _build_window_stats(daily_clean, 7),
                "30d": _build_window_stats(daily_clean, 30),
                "90d": _build_window_stats(daily_clean, 90),
            },
        }

    recent_dates = all_dates[-90:] if len(all_dates) > 90 else list(all_dates)
    return {
        "generated_at": latest_generated_at,
        "total_days": len(all_dates),
        "dates": recent_dates,
        "series": series,
    }


def archive_snapshot(
    prices_payload: dict[str, Any],
    history_dir: Path = DEFAULT_HISTORY_DIR,
    history_js_path: Path = DEFAULT_HISTORY_JS_PATH,
    snapshot_date: str | None = None,
) -> dict[str, Any]:
    """保存当日快照并重新聚合 index.json 与 history_data.js。"""
    if not prices_payload.get("offers"):
        raise ValueError("Empty snapshot refused; existing history preserved")
    for offer in prices_payload["offers"]:
        price = offer.get("usd_per_hr")
        if not isinstance(price, (int, float)) or not math.isfinite(price) or price < 0:
            raise ValueError("Invalid snapshot price")
    if snapshot_date and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", snapshot_date):
        raise ValueError("Invalid snapshot date")
    history_dir.mkdir(parents=True, exist_ok=True)

    updated_at = str(
        prices_payload.get("updated_at")
        or dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    )
    if snapshot_date:
        date_str = snapshot_date
    elif re.match(r"^\d{4}-\d{2}-\d{2}", updated_at):
        date_str = updated_at[:10]
    else:
        date_str = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")

    daily_summary = compute_daily_gpu_summary(prices_payload)
    snapshot_doc = {
        "date": date_str,
        "updated_at": updated_at,
        "usd_to_cny": prices_payload.get("usd_to_cny", 6.67),
        "gpus_canonical": prices_payload.get("gpus_canonical", []),
        "summary": daily_summary,
        "offers": prices_payload.get("offers", []),
    }

    snapshot_path = history_dir / f"{date_str}.json"
    atomic_write(snapshot_path,
        json.dumps(snapshot_doc, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    aggregated = aggregate_history(history_dir, generated_at=updated_at)

    index_path = history_dir / "index.json"
    atomic_write(index_path,
        json.dumps(aggregated, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    history_js_path.parent.mkdir(parents=True, exist_ok=True)
    atomic_write(history_js_path,
        "window.GPU_RADAR_HISTORY = "
        + json.dumps(aggregated, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )

    return aggregated


def main() -> None:
    parser = argparse.ArgumentParser(description="Archive daily GPU price snapshot and rebuild history trend data.")
    parser.add_argument("--prices-file", type=Path, default=DEFAULT_PRICES_PATH)
    parser.add_argument("--history-dir", type=Path, default=DEFAULT_HISTORY_DIR)
    parser.add_argument("--history-js", type=Path, default=DEFAULT_HISTORY_JS_PATH)
    parser.add_argument("--date", type=str, default=None, help="Override UTC snapshot date YYYY-MM-DD")
    args = parser.parse_args()

    prices_path = args.prices_file
    if not prices_path.exists():
        fallback = ROOT_DIR / "prices.json"
        if fallback.exists():
            prices_path = fallback
        else:
            raise FileNotFoundError(f"Prices file not found: {args.prices_file}")

    payload = json.loads(prices_path.read_text(encoding="utf-8"))
    aggregated = archive_snapshot(
        payload,
        history_dir=args.history_dir,
        history_js_path=args.history_js,
        snapshot_date=args.date,
    )
    print(
        f"[OK] Archived snapshot for {aggregated['dates'][-1] if aggregated['dates'] else 'N/A'} "
        f"(total_days={aggregated['total_days']}, gpus={len(aggregated['series'])})"
    )


if __name__ == "__main__":
    main()
