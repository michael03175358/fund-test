import type { AnalysisPeriodId, Fund, NavPoint, RangeAnalysis } from "@/types/fund";

type AnalysisPeriod = {
  id: AnalysisPeriodId;
  label: string;
  shortLabel: string;
  days: number;
};

export const analysisPeriods: AnalysisPeriod[] = [
  { id: "day", label: "近 7 日", shortLabel: "日", days: 7 },
  { id: "month", label: "近 1 個月", shortLabel: "月", days: 30 },
  { id: "quarter", label: "近 1 季", shortLabel: "季", days: 91 },
  { id: "oneYear", label: "近 1 年", shortLabel: "1 年", days: 365 },
  { id: "threeYear", label: "近 3 年", shortLabel: "3 年", days: 365 * 3 },
  { id: "fiveYear", label: "近 5 年", shortLabel: "5 年", days: 365 * 5 },
];

export function formatNav(value: number, currency: string) {
  if (currency === "NAV") {
    return value.toLocaleString("zh-TW", {
      maximumFractionDigits: 4,
      minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    });
  }

  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function filterHistoryByPeriod(history: NavPoint[], days: number) {
  const latestPoint = history[history.length - 1];
  const latestDate = latestPoint ? parseDate(latestPoint.date) : undefined;

  if (!latestDate) {
    return history.slice(-(days + 1));
  }

  const cutoffDate = new Date(latestDate);
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const filteredHistory = history.filter((point) => {
    const pointDate = parseDate(point.date);

    return pointDate ? pointDate >= cutoffDate && pointDate <= latestDate : false;
  });

  return filteredHistory.length > 0 ? filteredHistory : history.slice(-(days + 1));
}

export function calculateRangeAnalysis(fund: Fund, period: AnalysisPeriod): RangeAnalysis {
  const sourceHistory = fund.dailyNavHistory ?? fund.navHistory;
  const history = filterHistoryByPeriod(sourceHistory, period.days);
  const values = history.map((point) => point.nav);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const total = values.reduce((sum, value) => sum + value, 0);
  const average = total / values.length;
  const percentile = calculatePercentileRank(values, fund.latestNav);
  const boundedPercentile = Math.min(100, Math.max(0, percentile));
  const lowEntryNav = average * 0.9;
  const watchEntryNav = average * 1.1;

  return {
    id: period.id,
    label: period.label,
    shortLabel: period.shortLabel,
    min,
    max,
    average,
    percentile: boundedPercentile,
    lowEntryNav,
    watchEntryNav,
    ...getLowPointSignal(fund.latestNav, average),
  };
}

export function getFundAnalyses(fund: Fund) {
  return analysisPeriods.map((period) => calculateRangeAnalysis(fund, period));
}

function getLowPointSignal(currentNav: number, averageNav: number) {
  const lowerBound = averageNav * 0.9;
  const upperBound = averageNav * 1.1;

  if (currentNav <= lowerBound) {
    return {
      lowPointLabel: "低於平均",
      entryLabel: "可分批進場",
      entryDetail: "目前低於該期間平均淨值 10% 以上，屬相對低檔，可用分批方式控管波動。",
      lowPointTone: "good" as const,
    };
  }

  if (currentNav <= upperBound) {
    return {
      lowPointLabel: "平均區間",
      entryLabel: "可小額分批",
      entryDetail: "目前落在該期間平均淨值正負 10% 區間內，可用小額分批方式進場觀察。",
      lowPointTone: "watch" as const,
    };
  }

  return {
    lowPointLabel: "高於平均",
    entryLabel: "等待回落",
    entryDetail: "目前高於該期間平均淨值 10% 以上，較不符合相對低點進場條件。",
    lowPointTone: "neutral" as const,
  };
}

function calculatePercentileRank(values: number[], currentValue: number) {
  if (values.length <= 1) {
    return 50;
  }

  const sortedValues = [...values].sort((a, b) => a - b);
  const belowCount = sortedValues.filter((value) => value < currentValue).length;
  const equalCount = sortedValues.filter((value) => value === currentValue).length;

  return ((belowCount + equalCount * 0.5) / sortedValues.length) * 100;
}

function parseDate(value: string) {
  const date = new Date(`${value}T00:00:00+08:00`);

  return Number.isNaN(date.getTime()) ? undefined : date;
}
