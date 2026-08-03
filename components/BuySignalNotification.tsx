"use client";

import { useEffect, useMemo, useState } from "react";
import type { Fund, RangeAnalysis } from "@/types/fund";
import { formatNav, getFundAnalyses } from "@/utils/fundAnalysis";

type BuySignalNotificationProps = {
  funds: Fund[];
};

type BuySignal = {
  analysis: RangeAnalysis;
  fund: Fund;
};

type NotificationStatus = "blocked" | "enabled" | "idle" | "unsupported";

const notificationEnabledKey = "fund-buy-signal-notification-enabled:v1";
const notifiedSignalKey = "fund-buy-signal-last-notified:v1";

export function BuySignalNotification({ funds }: BuySignalNotificationProps) {
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>(getInitialNotificationStatus);
  const signals = useMemo(() => getBuySignals(funds), [funds]);
  const strongSignals = signals.filter((signal) => signal.analysis.lowPointTone === "good");
  const signalKey = signals
    .map((signal) => `${signal.fund.code}:${signal.fund.latestDate}:${signal.analysis.id}:${signal.analysis.lowPointTone}`)
    .join("|");
  const isNotificationEnabled = notificationStatus === "enabled";

  useEffect(() => {
    if (!isNotificationEnabled || signals.length === 0 || typeof window === "undefined" || !("Notification" in window)) {
      return;
    }

    if (Notification.permission !== "granted") {
      return;
    }

    const lastNotifiedKey = window.localStorage.getItem(notifiedSignalKey);

    if (lastNotifiedKey === signalKey) {
      return;
    }

    const firstSignal = signals[0];
    const summary = `${firstSignal.fund.name} ${firstSignal.analysis.label}：${firstSignal.analysis.entryLabel}`;

    new Notification("基金買進訊號", {
      body: signals.length > 1 ? `${summary}，另有 ${signals.length - 1} 個訊號。` : summary,
    });
    window.localStorage.setItem(notifiedSignalKey, signalKey);
  }, [isNotificationEnabled, signalKey, signals]);

  async function handleEnableNotification() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationStatus("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      setNotificationStatus("blocked");
      return;
    }

    window.localStorage.setItem(notificationEnabledKey, "true");
    setNotificationStatus("enabled");

    if (signals.length > 0) {
      const firstSignal = signals[0];
      new Notification("買進訊號通知已開啟", {
        body: `${firstSignal.fund.name} 目前有 ${firstSignal.analysis.entryLabel} 訊號。`,
      });
      window.localStorage.setItem(notifiedSignalKey, signalKey);
    }
  }

  return (
    <section className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1d1d1f]">買進訊號通知</h2>
          <p className="mt-1 text-sm text-[#6e6e73]">依平均淨值正負 10% 判斷，可同時追蹤所有基金。</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              signals.length > 0 ? "bg-amber-50 text-amber-800" : "bg-[#f5f5f7] text-[#6e6e73]"
            }`}
          >
            {signals.length > 0 ? `${signals.length} 個訊號` : "暫無訊號"}
          </span>
          <button
            type="button"
            onClick={handleEnableNotification}
            disabled={notificationStatus === "enabled" || notificationStatus === "unsupported"}
            className="h-9 rounded-full bg-[#0071e3] px-4 text-xs font-semibold text-white transition hover:bg-[#0066cc] disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {getNotificationButtonLabel(notificationStatus)}
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-lg bg-[#f5f5f7] p-4">
        <p className="text-sm font-semibold text-[#1d1d1f]">
          {strongSignals.length > 0
            ? `目前有 ${strongSignals.length} 個可分批進場訊號`
            : signals.length > 0
              ? "目前可小額分批觀察"
              : "目前尚未出現買進訊號"}
        </p>
        <p className="mt-1 text-xs leading-5 text-[#6e6e73]">
          瀏覽器通知需保持網站開啟；正式投資前仍請自行評估風險。
        </p>
      </div>

      {signals.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {signals.map((signal) => (
            <SignalCard key={`${signal.fund.code}-${signal.analysis.id}`} signal={signal} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-[#fbfbfd] px-4 py-5 text-sm text-[#6e6e73]">
          目前兩檔基金都高於買進觀察區間，等待回落。
        </div>
      )}
    </section>
  );
}

function SignalCard({ signal }: { signal: BuySignal }) {
  const isStrongSignal = signal.analysis.lowPointTone === "good";

  return (
    <div className="rounded-lg bg-[#fbfbfd] p-4 ring-1 ring-black/5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#1d1d1f]">{signal.fund.name}</p>
          <p className="mt-1 text-xs font-semibold text-[#0066cc]">{signal.fund.code}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isStrongSignal ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
          }`}
        >
          {signal.analysis.entryLabel}
        </span>
      </div>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-md bg-white px-3 py-2">
          <p className="text-xs text-[#86868b]">期間</p>
          <p className="mt-1 font-semibold text-[#1d1d1f]">{signal.analysis.label}</p>
        </div>
        <div className="rounded-md bg-white px-3 py-2">
          <p className="text-xs text-[#86868b]">目前淨值</p>
          <p className="mt-1 font-semibold text-[#1d1d1f]">{formatNav(signal.fund.latestNav, signal.fund.currency)}</p>
        </div>
      </div>
    </div>
  );
}

function getBuySignals(funds: Fund[]) {
  return funds
    .flatMap((fund) =>
      getFundAnalyses(fund)
        .filter((analysis) => analysis.lowPointTone !== "neutral")
        .map((analysis) => ({ analysis, fund })),
    )
    .sort((left, right) => {
      const toneOrder = { good: 0, watch: 1, neutral: 2 };

      return toneOrder[left.analysis.lowPointTone] - toneOrder[right.analysis.lowPointTone];
    });
}

function getInitialNotificationStatus(): NotificationStatus {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  if (Notification.permission === "granted" && window.localStorage.getItem(notificationEnabledKey) === "true") {
    return "enabled";
  }

  if (Notification.permission === "denied") {
    return "blocked";
  }

  return "idle";
}

function getNotificationButtonLabel(status: NotificationStatus) {
  if (status === "enabled") {
    return "通知已開啟";
  }

  if (status === "blocked") {
    return "通知被封鎖";
  }

  if (status === "unsupported") {
    return "不支援通知";
  }

  return "開啟通知";
}
