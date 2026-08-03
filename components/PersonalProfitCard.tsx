"use client";

import { useMemo, useState } from "react";
import type { Fund } from "@/types/fund";
import { formatNav } from "@/utils/fundAnalysis";

type PersonalProfitCardProps = {
  fund: Fund;
};

export function PersonalProfitCard({ fund }: PersonalProfitCardProps) {
  const [purchaseNavText, setPurchaseNavText] = useState("");
  const [investmentAmountText, setInvestmentAmountText] = useState("");

  const result = useMemo(() => {
    const purchaseNav = parsePositiveNumber(purchaseNavText);
    const investmentAmount = parsePositiveNumber(investmentAmountText);

    if (!purchaseNav) {
      return undefined;
    }

    const profitPerUnit = fund.latestNav - purchaseNav;
    const returnRate = (profitPerUnit / purchaseNav) * 100;
    const units = investmentAmount ? investmentAmount / purchaseNav : undefined;
    const currentValue = units ? units * fund.latestNav : undefined;
    const profitAmount = currentValue !== undefined && investmentAmount ? currentValue - investmentAmount : undefined;

    return {
      currentValue,
      profitAmount,
      profitPerUnit,
      returnRate,
    };
  }, [fund.latestNav, investmentAmountText, purchaseNavText]);

  const toneClassName =
    result && result.returnRate >= 0
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-rose-200 bg-rose-50 text-rose-800";

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">庫存損益</h2>
          <p className="mt-1 text-sm font-semibold text-cyan-700">
            {fund.name} · {fund.code}
          </p>
          <p className="mt-1 text-sm text-zinc-500">輸入你的庫存買進淨值，對照目前淨值估算損益。</p>
        </div>
        <p className="text-xs font-medium text-zinc-500">目前淨值：{formatNav(fund.latestNav, fund.currency)}</p>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-zinc-900">買進淨值</span>
          <input
            value={purchaseNavText}
            onChange={(event) => setPurchaseNavText(event.target.value)}
            inputMode="decimal"
            placeholder="例如 780.50"
            className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-zinc-900">投入金額</span>
          <input
            value={investmentAmountText}
            onChange={(event) => setInvestmentAmountText(event.target.value)}
            inputMode="decimal"
            placeholder="可選，例如 100000"
            className="mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          />
        </label>
      </div>

      {result ? (
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <PersonalMetric label="報酬率" value={formatReturnRate(result.returnRate)} className={toneClassName} />
          <PersonalMetric label="每單位損益" value={formatNav(result.profitPerUnit, fund.currency)} className={toneClassName} />
          <PersonalMetric
            label="目前估值"
            value={result.currentValue === undefined ? "未輸入金額" : formatNav(result.currentValue, fund.currency)}
          />
          <PersonalMetric
            label="總損益"
            value={result.profitAmount === undefined ? "未輸入金額" : formatNav(result.profitAmount, fund.currency)}
            className={result.profitAmount === undefined ? undefined : toneClassName}
          />
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 px-4 py-5 text-sm text-zinc-500">
          輸入買進淨值後，會立即顯示你的庫存損益。
        </div>
      )}
    </section>
  );
}

type PersonalMetricProps = {
  label: string;
  value: string;
  className?: string;
};

function PersonalMetric({ label, value, className = "border-zinc-200 bg-zinc-50 text-zinc-800" }: PersonalMetricProps) {
  return (
    <div className={`rounded-lg border p-4 ${className}`}>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className="mt-2 min-h-8 text-xl font-semibold tracking-normal">{value}</p>
    </div>
  );
}

function parsePositiveNumber(value: string) {
  const number = Number(value.replace(/,/g, "").trim());

  return Number.isFinite(number) && number > 0 ? number : undefined;
}

function formatReturnRate(value: number) {
  return `${value > 0 ? "+" : ""}${value.toLocaleString("zh-TW", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}%`;
}
