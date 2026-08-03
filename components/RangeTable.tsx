import type { Fund, RangeAnalysis } from "@/types/fund";
import { formatNav } from "@/utils/fundAnalysis";

type RangeTableProps = {
  fund: Fund;
  analyses: RangeAnalysis[];
};

const toneClassName = {
  good: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  watch: "bg-amber-50 text-amber-800 ring-amber-200",
  neutral: "bg-zinc-100 text-zinc-700 ring-zinc-200",
};

export function RangeTable({ fund, analyses }: RangeTableProps) {
  return (
    <div className="min-w-0 overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5">
      <div className="border-b border-zinc-100 px-5 py-5">
        <h2 className="text-xl font-semibold text-[#1d1d1f]">歷史區間分析</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-[#fbfbfd] text-xs font-semibold uppercase tracking-normal text-[#6e6e73]">
            <tr>
              <th className="px-5 py-3">期間</th>
              <th className="px-5 py-3">最低淨值</th>
              <th className="px-5 py-3">最高淨值</th>
              <th className="px-5 py-3">平均淨值</th>
              <th className="px-5 py-3">平均 ±10% 門檻</th>
              <th className="px-5 py-3">訊號</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {analyses.map((analysis) => (
              <tr key={analysis.id} className="text-[#6e6e73]">
                <td className="px-5 py-4 font-medium text-[#1d1d1f]">{analysis.label}</td>
                <td className="px-5 py-4">{formatNav(analysis.min, fund.currency)}</td>
                <td className="px-5 py-4">{formatNav(analysis.max, fund.currency)}</td>
                <td className="px-5 py-4">{formatNav(analysis.average, fund.currency)}</td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-[#1d1d1f]">
                    -10%：{formatNav(analysis.lowEntryNav, fund.currency)}
                  </div>
                  <div className="mt-1 text-xs text-[#86868b]">
                    +10%：{formatNav(analysis.watchEntryNav, fund.currency)}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                      toneClassName[analysis.lowPointTone]
                    }`}
                  >
                    {analysis.lowPointLabel}
                  </span>
                  <div className="mt-2 text-xs font-medium text-zinc-600">{analysis.entryLabel}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
