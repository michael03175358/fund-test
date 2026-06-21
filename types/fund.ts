export type NavPoint = {
  date: string;
  nav: number;
};

export type Fund = {
  code: string;
  aliases?: string[];
  name: string;
  category: string;
  currency: string;
  riskLevel: string;
  latestNav: number;
  latestDate: string;
  navHistory: NavPoint[];
  dailyNavHistory?: NavPoint[];
  manager?: string;
  source?: {
    name: string;
    url: string;
    fetchedAt: string;
    note?: string;
  };
  performance?: {
    threeMonth?: number;
    oneYear?: number;
    fiveYear?: number;
    sinceLaunch?: number;
    annualizedStdDev?: number;
  };
};

export type AnalysisPeriodId = "day" | "month" | "quarter" | "oneYear" | "threeYear" | "fiveYear";

export type RangeAnalysis = {
  id: AnalysisPeriodId;
  label: string;
  shortLabel: string;
  min: number;
  max: number;
  average: number;
  percentile: number;
  lowEntryNav: number;
  watchEntryNav: number;
  entryLabel: string;
  entryDetail: string;
  lowPointLabel: string;
  lowPointTone: "good" | "watch" | "neutral";
};
