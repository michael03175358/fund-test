"use client";

import { useMemo, useRef, useState } from "react";
import { PersonalProfitCard } from "@/components/PersonalProfitCard";
import { RangeTable } from "@/components/RangeTable";
import type { Fund } from "@/types/fund";
import { formatNav, formatPercent, getFundAnalyses } from "@/utils/fundAnalysis";

type FundDashboardProps = {
  funds: Fund[];
  initialSelectedCode?: string;
};

const summaryToneClassName = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-800",
  watch: "border-amber-200 bg-amber-50 text-amber-900",
  neutral: "border-zinc-200 bg-zinc-50 text-zinc-700",
};

export function FundDashboard({ funds, initialSelectedCode }: FundDashboardProps) {
  const [query, setQuery] = useState("");
  const analysisRef = useRef<HTMLElement>(null);
  const selectedCode = funds.some((fund) => fund.code === initialSelectedCode) ? initialSelectedCode : funds[0]?.code;
  const selectedFund = funds.find((fund) => fund.code === selectedCode) ?? funds[0];
  const analyses = useMemo(() => getFundAnalyses(selectedFund), [selectedFund]);
  const fiveYearAnalysis = analyses.find((analysis) => analysis.id === "fiveYear") ?? analyses[analyses.length - 1];
  const filteredFunds = funds.filter((fund) => {
    const keyword = query.trim().toLowerCase();
    const aliases = fund.aliases ?? [];
    return (
      keyword.length === 0 ||
      fund.name.toLowerCase().includes(keyword) ||
      fund.code.toLowerCase().includes(keyword) ||
      aliases.some((alias) => alias.toLowerCase().includes(keyword))
    );
  });

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-700">Fund NAV Range Analyzer</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-zinc-950 sm:text-4xl">
              基金淨值相對低點分析
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
              用目前淨值對照日、月、季與 1 年、3 年、5 年歷史區間，快速判斷是否落在適合分批進場的相對低檔。
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3">
            <p className="text-xs font-medium text-zinc-500">資料狀態</p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">公開來源即時擷取</p>
          </div>
        </header>

        <section className="grid min-w-0 gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="flex min-w-0 flex-col gap-4">
            <div className="rounded-lg border border-zinc-200 bg-white p-5">
              <label htmlFor="fund-search" className="text-sm font-semibold text-zinc-900">
                基金名稱或代號
              </label>
              <input
                id="fund-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="例如 DSE11、DSP5 或 安聯"
                className="mt-3 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              />
              <div className="mt-4 flex flex-col gap-2">
                {filteredFunds.map((fund) => {
                  const isSelected = fund.code === selectedFund.code;

                  return (
                    <a
                      key={fund.code}
                      href={`/?fund=${encodeURIComponent(fund.code)}#analysis`}
                      target="_self"
                      className={`rounded-lg border px-3 py-3 text-left transition ${
                        isSelected
                          ? "border-cyan-600 bg-cyan-50"
                          : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-zinc-950">{fund.name}</span>
                        <span className="text-xs font-semibold text-zinc-500">{fund.code}</span>
                      </span>
                      {isSelected ? (
                        <span className="mt-2 inline-flex rounded-md bg-cyan-700 px-2 py-1 text-xs font-semibold text-white">
                          目前選取
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex rounded-md bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-600">
                          點選查看分析
                        </span>
                      )}
                      <span className="mt-1 block text-xs text-zinc-500">
                        {fund.category} · {fund.riskLevel}
                      </span>
                      {fund.aliases?.length ? (
                        <span className="mt-1 block text-xs font-medium text-cyan-700">
                          搜尋代號：{fund.aliases.slice(0, 2).join(" / ")}
                        </span>
                      ) : null}
                    </a>
                  );
                })}
                {filteredFunds.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-zinc-300 px-3 py-6 text-center text-sm text-zinc-500">
                    查無符合的基金
                  </div>
                ) : null}
              </div>
            </div>

            <div
              className={`rounded-lg border p-5 ${
                summaryToneClassName[fiveYearAnalysis.lowPointTone]
              }`}
            >
              <p className="text-sm font-semibold">五年區間訊號</p>
              <p className="mt-2 text-2xl font-semibold">{fiveYearAnalysis.lowPointLabel}</p>
              <p className="mt-2 text-sm leading-6">
                以五年平均淨值正負 10% 判斷進場區間；目前五年百分位為 {formatPercent(fiveYearAnalysis.percentile)}。
              </p>
            </div>
          </aside>

          <section id="analysis" ref={analysisRef} className="scroll-mt-4 flex min-w-0 flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-3">
              <MetricCard
                label="目前淨值"
                value={formatNav(selectedFund.latestNav, selectedFund.currency)}
                detail={`截至 ${selectedFund.latestDate}`}
              />
              <MetricCard
                label="基金類型"
                value={selectedFund.category}
                detail={selectedFund.manager ?? selectedFund.riskLevel}
              />
              <MetricCard
                label="五年百分位"
                value={formatPercent(fiveYearAnalysis.percentile)}
                detail={fiveYearAnalysis.lowPointLabel}
              />
            </div>

            {selectedFund.performance ? (
              <div className="grid gap-4 md:grid-cols-4">
                <MetricCard
                  label="三個月績效"
                  value={formatSignedPercent(selectedFund.performance.threeMonth)}
                  detail="來源績效頁"
                />
                <MetricCard
                  label="一年績效"
                  value={formatSignedPercent(selectedFund.performance.oneYear)}
                  detail="來源績效頁"
                />
                <MetricCard
                  label={selectedFund.performance.fiveYear === undefined ? "成立以來" : "五年績效"}
                  value={formatSignedPercent(selectedFund.performance.fiveYear ?? selectedFund.performance.sinceLaunch)}
                  detail={selectedFund.performance.fiveYear === undefined ? "來源績效頁" : "來源績效頁五年"}
                />
                <MetricCard
                  label="年化標準差"
                  value={formatSignedPercent(selectedFund.performance.annualizedStdDev)}
                  detail="來源績效頁"
                />
              </div>
            ) : null}

            <PersonalProfitCard fund={selectedFund} />

            <RangeTable fund={selectedFund} analyses={analyses} />
          </section>
        </section>
      </div>
    </main>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
};

function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5">
      <p className="text-sm font-medium text-zinc-500">{label}</p>
      <p className="mt-2 min-h-9 text-2xl font-semibold tracking-normal text-zinc-950">{value}</p>
      <p className="mt-2 text-sm text-zinc-500">{detail}</p>
    </div>
  );
}

function formatSignedPercent(value?: number) {
  if (value === undefined) {
    return "N/A";
  }

  return `${value > 0 ? "+" : ""}${value.toLocaleString("zh-TW", {
    maximumFractionDigits: 4,
  })}%`;
}
