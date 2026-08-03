"use client";

import { useMemo, useRef, useState } from "react";
import { BuySignalNotification } from "@/components/BuySignalNotification";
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
    <main className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col items-center gap-4 py-8 text-center">
          <div>
            <p className="text-sm font-semibold text-[#0066cc]">Fund NAV Range Analyzer</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-normal text-[#1d1d1f] sm:text-6xl">
              基金淨值相對低點分析
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-[#6e6e73] sm:text-xl">
              用目前淨值對照日、月、季與 1 年、3 年、5 年歷史區間，快速判斷是否落在適合分批進場的相對低檔。
            </p>
          </div>
          <div className="rounded-full bg-white px-5 py-2 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold text-[#1d1d1f]">公開來源即時擷取</p>
          </div>
        </header>

        <PersonalProfitCard fund={selectedFund} funds={funds} />

        <BuySignalNotification funds={funds} />

        <section className="grid min-w-0 gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="flex min-w-0 flex-col gap-4">
            <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-black/5">
              <label htmlFor="fund-search" className="text-sm font-semibold text-[#1d1d1f]">
                基金名稱或代號
              </label>
              <input
                id="fund-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="例如 DSE11、DSP5 或 安聯"
                className="mt-3 h-11 w-full rounded-md border border-zinc-200 bg-[#f5f5f7] px-3 text-sm text-[#1d1d1f] outline-none transition focus:border-[#0066cc] focus:bg-white focus:ring-2 focus:ring-[#0066cc]/15"
              />
              <div className="mt-4 flex flex-col gap-2">
                {filteredFunds.map((fund) => {
                  const isSelected = fund.code === selectedFund.code;

                  return (
                    <a
                      key={fund.code}
                      href={`/?fund=${encodeURIComponent(fund.code)}#analysis`}
                      target="_self"
                      className={`rounded-lg px-3 py-3 text-left ring-1 ring-inset transition ${
                        isSelected
                          ? "bg-[#e8f3ff] ring-[#0071e3]"
                          : "bg-[#f5f5f7] ring-black/5 hover:bg-white hover:ring-black/10"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[#1d1d1f]">{fund.name}</span>
                        <span className="text-xs font-semibold text-[#86868b]">{fund.code}</span>
                      </span>
                      {isSelected ? (
                        <span className="mt-2 inline-flex rounded-md bg-[#0071e3] px-2 py-1 text-xs font-semibold text-white">
                          目前選取
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex rounded-md bg-white px-2 py-1 text-xs font-semibold text-[#6e6e73]">
                          點選查看分析
                        </span>
                      )}
                      <span className="mt-1 block text-xs text-[#6e6e73]">
                        {fund.category} · {fund.riskLevel}
                      </span>
                      {fund.aliases?.length ? (
                        <span className="mt-1 block text-xs font-medium text-[#0066cc]">
                          搜尋代號：{fund.aliases.slice(0, 2).join(" / ")}
                        </span>
                      ) : null}
                    </a>
                  );
                })}
                {filteredFunds.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-zinc-300 px-3 py-6 text-center text-sm text-[#6e6e73]">
                    查無符合的基金
                  </div>
                ) : null}
              </div>
            </div>

            <div
              className={`rounded-lg p-5 shadow-sm ring-1 ring-black/5 ${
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

          <section id="analysis" ref={analysisRef} className="scroll-mt-4 flex min-w-0 flex-col gap-5">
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
    <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-black/5">
      <p className="text-sm font-medium text-[#6e6e73]">{label}</p>
      <p className="mt-2 min-h-9 text-2xl font-semibold tracking-normal text-[#1d1d1f]">{value}</p>
      <p className="mt-2 text-sm text-[#6e6e73]">{detail}</p>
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
