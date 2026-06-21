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
    <div className="min-w-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 px-5 py-4">
        <h2 className="text-base font-semibold text-zinc-950">歷史區間分析</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs font-semibold uppercase tracking-normal text-zinc-500">
            <tr>
              <th className="px-5 py-3">期間</th>
              <th className="px-5 py-3">最低淨值</th>
              <th className="px-5 py-3">最高淨值</th>
              <th className="px-5 py-3">平均淨值</th>
              <th className="px-5 py-3">平均 ±10% 門檻</th>
              <th className="px-5 py-3">訊號</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {analyses.map((analysis) => (
              <tr key={analysis.id} className="text-zinc-700">
                <td className="px-5 py-4 font-medium text-zinc-950">{analysis.label}</td>
                <td className="px-5 py-4">{formatNav(analysis.min, fund.currency)}</td>
                <td className="px-5 py-4">{formatNav(analysis.max, fund.currency)}</td>
                <td className="px-5 py-4">{formatNav(analysis.average, fund.currency)}</td>
                <td className="px-5 py-4">
                  <div className="font-semibold text-zinc-950">
                    -10%：{formatNav(analysis.lowEntryNav, fund.currency)}
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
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
