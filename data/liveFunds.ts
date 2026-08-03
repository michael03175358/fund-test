import { featuredFunds } from "@/data/mockFunds";
import type { Fund, NavPoint } from "@/types/fund";

const CNYES_A36004_URL =
  "https://fund.cnyes.com/detail/%E5%AE%89%E8%81%AF%E5%8F%B0%E7%81%A3%E7%A7%91%E6%8A%80%E5%9F%BA%E9%87%91/A36004/";
const CNYES_A36004_NAV_URL = "https://fund.api.cnyes.com/fund/api/v1/funds/A36004/nav";
const ENTRUST_A36004_NAV_URL = "https://wmfund.entrust.com.tw/w/wr/wr02.djhtm?a=ACDD04-A21003";
const FUBON_DSP5_PERFORMANCE_URL = "https://invest.fubonlife.com.tw/w/wb/wb03.djhtm?a=TLZ64-DSP5";
const FUBON_DSP5_NAV_HISTORY_URL = "https://invest.fubonlife.com.tw/w/bcd/BCDNavList.djbcd?a=TLZ64&b=1";
const FUBON_DSP5_SOURCE_URL = "https://invest.fubonlife.com.tw/w/wb/wb01.djhtm?a=TLZ64-DSP5";

type CnyesData = {
  fundById?: Record<string, { items?: CnyesFundItem }>;
  fundDocumentById?: Record<string, { items?: CnyesFundDocument }>;
  fundReturnPerfById?: Record<string, { items?: { returns?: CnyesPerformance } }>;
  fundRiskDataById?: Record<string, { data?: CnyesRiskData[] }>;
};

type CnyesFundItem = {
  displayNameLocal?: string;
  baseCurrency?: string;
  categoryAbbr?: string;
  nav?: number;
  priceDate?: number;
};

type CnyesFundDocument = {
  investmentProviderNameLocal?: string;
  riskLevel?: number;
  categoryAbbr?: string;
};

type CnyesPerformance = {
  return3Month?: number;
  return1Year?: number;
  accReturn5Year?: number;
};

type CnyesRiskData = {
  label?: string;
  "1y"?: number;
};

type CnyesNavResponse = {
  items?: {
    nav?: number[];
    tradeDate?: number[];
  };
};

type Dsp5Performance = {
  latestNav: number;
  latestDate: string;
  threeMonth?: number;
  oneYear?: number;
  fiveYear?: number;
  annualizedStdDev?: number;
};

export async function getFeaturedFunds(): Promise<Fund[]> {
  const funds = cloneFunds(featuredFunds);
  const liveFunds = await Promise.all(funds.map((fund) => fetchLiveFund(fund)));

  return liveFunds;
}

async function fetchLiveFund(fund: Fund): Promise<Fund> {
  try {
    if (fund.code === "A36004") {
      return await fetchA36004(fund);
    }

    if (fund.code === "DSP5") {
      return await fetchDsp5(fund);
    }
  } catch {
    return withFallbackNote(fund);
  }

  return fund;
}

async function fetchA36004(fallback: Fund): Promise<Fund> {
  const response = await fetch(withCacheBust(CNYES_A36004_URL), {
    cache: "no-store",
    headers: noCacheHeaders(),
  });

  if (!response.ok) {
    throw new Error("Cnyes fund page unavailable");
  }

  const html = await response.text();
  const data = parseCnyesData(html);
  const item = data.fundById?.A36004?.items;
  const document = data.fundDocumentById?.A36004?.items;
  const returns = data.fundReturnPerfById?.A36004?.items?.returns;
  const stdDev = data.fundRiskDataById?.A36004?.data?.find((row) => row.label === "std")?.["1y"];
  const latestNav = toNumber(item?.nav);
  const latestDate = timestampToDate(item?.priceDate);

  if (latestNav === undefined || latestDate === undefined) {
    throw new Error("Cnyes fund data missing NAV");
  }

  const recentHistory = await fetchA36004RecentHistory();
  const recentLatest = recentHistory[recentHistory.length - 1];
  const liveLatest =
    recentLatest && recentLatest.date >= latestDate ? { latestNav: recentLatest.nav, latestDate: recentLatest.date } : { latestNav, latestDate };
  const liveHistory = await fetchA36004DailyHistory(liveLatest.latestDate);
  const mergedDailyHistory = mergeHistories(
    liveHistory.length > 0 ? replaceHistoryRange(fallback.dailyNavHistory ?? [], liveHistory) : fallback.dailyNavHistory ?? [],
    recentHistory,
  );

  return updateLatestPoint({
    ...fallback,
    name: fallback.name,
    category: item?.categoryAbbr ?? document?.categoryAbbr ?? fallback.category,
    currency: item?.baseCurrency ?? fallback.currency,
    riskLevel: document?.riskLevel ? `RR${document.riskLevel}` : fallback.riskLevel,
    latestNav: liveLatest.latestNav,
    latestDate: liveLatest.latestDate,
    dailyNavHistory: mergedDailyHistory.length > 0 ? mergedDailyHistory : fallback.dailyNavHistory,
    manager: document?.investmentProviderNameLocal ?? fallback.manager,
    source: {
      name: `公開基金淨值表 - ${item?.displayNameLocal ?? "安聯台灣科技基金"}`,
      url: recentLatest && recentLatest.date >= latestDate ? ENTRUST_A36004_NAV_URL : CNYES_A36004_URL,
      fetchedAt: formatFetchTime(),
      note: `即時擷取來源頁顯示淨值日期 ${liveLatest.latestDate}、淨值 ${liveLatest.latestNav} ${item?.baseCurrency ?? fallback.currency}；近 30 日優先使用公開淨值表，較長期間使用鉅亨 API 與備援歷史資料合併。`,
    },
    performance: {
      ...fallback.performance,
      threeMonth: toNumber(returns?.return3Month) ?? fallback.performance?.threeMonth,
      oneYear: toNumber(returns?.return1Year) ?? fallback.performance?.oneYear,
      fiveYear: toNumber(returns?.accReturn5Year) ?? fallback.performance?.fiveYear,
      annualizedStdDev: toNumber(stdDev) ?? fallback.performance?.annualizedStdDev,
    },
  });
}

async function fetchA36004DailyHistory(latestDate: string): Promise<NavPoint[]> {
  try {
    const endDate = parseLocalDate(latestDate);

    if (!endDate) {
      return [];
    }

    const startDate = new Date(endDate);
    startDate.setFullYear(startDate.getFullYear() - 5);
    const url = `${CNYES_A36004_NAV_URL}?startAt=${toUnixSeconds(startDate)}&endAt=${toUnixSeconds(endDate)}`;
    const response = await fetch(withCacheBust(url), {
      cache: "no-store",
      headers: noCacheHeaders(),
    });

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as CnyesNavResponse;

    return parseCnyesNavHistory(data);
  } catch {
    return [];
  }
}

async function fetchA36004RecentHistory(): Promise<NavPoint[]> {
  try {
    const response = await fetch(withCacheBust(ENTRUST_A36004_NAV_URL), {
      cache: "no-store",
      headers: noCacheHeaders(),
    });

    if (!response.ok) {
      return [];
    }

    const html = new TextDecoder("big5").decode(await response.arrayBuffer());

    return parseRecentNavTable(html);
  } catch {
    return [];
  }
}

async function fetchDsp5(fallback: Fund): Promise<Fund> {
  const response = await fetch(withCacheBust(FUBON_DSP5_PERFORMANCE_URL), {
    cache: "no-store",
    headers: noCacheHeaders(),
  });

  if (!response.ok) {
    throw new Error("Fubon fund page unavailable");
  }

  const html = new TextDecoder("big5").decode(await response.arrayBuffer());
  const performance = parseDsp5Performance(html);

  if (!performance) {
    throw new Error("Fubon DSP5 performance data missing");
  }

  const liveHistory = await fetchDsp5DailyHistory(performance.latestDate);

  return updateLatestPoint({
    ...fallback,
    latestNav: performance.latestNav,
    latestDate: performance.latestDate,
    dailyNavHistory:
      liveHistory.length > 0 ? replaceHistoryRange(fallback.dailyNavHistory ?? [], liveHistory) : fallback.dailyNavHistory,
    source: {
      name: "富邦人壽投資型保險專區 - DSP5 淨值/績效",
      url: FUBON_DSP5_SOURCE_URL,
      fetchedAt: formatFetchTime(),
      note: `即時擷取富邦績效頁顯示淨值日期 ${performance.latestDate}、淨值 ${performance.latestNav} 美元；近 1 年日淨值使用富邦圖表資料，較長期間仍使用 MVP 合成歷史資料。`,
    },
    performance: {
      ...fallback.performance,
      threeMonth: performance.threeMonth ?? fallback.performance?.threeMonth,
      oneYear: performance.oneYear ?? fallback.performance?.oneYear,
      fiveYear: performance.fiveYear ?? fallback.performance?.fiveYear,
      annualizedStdDev: performance.annualizedStdDev ?? fallback.performance?.annualizedStdDev,
    },
  });
}

async function fetchDsp5DailyHistory(latestDate: string): Promise<NavPoint[]> {
  try {
    const endDate = parseLocalDate(latestDate);

    if (!endDate) {
      return [];
    }

    const startDate = new Date(endDate);
    startDate.setFullYear(startDate.getFullYear() - 1);
    const url = `${FUBON_DSP5_NAV_HISTORY_URL}&c=${formatFubonDateParam(startDate)}&d=${formatFubonDateParam(endDate)}`;
    const response = await fetch(withCacheBust(url), {
      cache: "no-store",
      headers: noCacheHeaders(),
    });

    if (!response.ok) {
      return [];
    }

    const text = new TextDecoder("big5").decode(await response.arrayBuffer());

    return parseFubonBcdHistory(text);
  } catch {
    return [];
  }
}

function parseCnyesData(html: string): CnyesData {
  const match = html.match(/window\.__data=([\s\S]*?);<\/script>/);

  if (!match?.[1]) {
    throw new Error("Cnyes data payload not found");
  }

  return JSON.parse(match[1]) as CnyesData;
}

function parseDsp5Performance(html: string): Dsp5Performance | undefined {
  const summaryCells = extractFirstFundRowCells(html);

  if (summaryCells.length < 5) {
    return undefined;
  }

  const cumulativeSection = html.split("累積報酬率(%)")[1] ?? "";
  const cumulativeCells = extractFirstFundRowCells(cumulativeSection);
  const latestNav = parseNumber(summaryCells[1]);
  const latestDate = parseDate(summaryCells[2]);

  if (latestNav === undefined || latestDate === undefined) {
    return undefined;
  }

  return {
    latestNav,
    latestDate,
    annualizedStdDev: parseNumber(summaryCells[4]),
    threeMonth: parseNumber(cumulativeCells[5]),
    oneYear: parseNumber(cumulativeCells[8]),
    fiveYear: parseNumber(cumulativeCells[11]),
  };
}

function extractFirstFundRowCells(html: string): string[] {
  const row = html.match(/<tr>\s*<td>安聯收益成長[\s\S]*?<\/tr>/);

  if (!row?.[0]) {
    return [];
  }

  return Array.from(row[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)).map((match) => stripHtml(match[1]));
}

function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function parseRecentNavTable(html: string): NavPoint[] {
  const section = html.split("近30日淨值")[1] ?? html;
  const cells = Array.from(section.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g))
    .slice(0, 140)
    .map((match) => stripHtml(match[1]));
  const points = new Map<string, NavPoint>();

  for (let index = 0; index < cells.length - 1; index += 1) {
    const date = parseDate(cells[index]);
    const nav = parseNumber(cells[index + 1]);

    if (date && nav !== undefined) {
      points.set(date, { date, nav });
    }
  }

  if (points.size === 0) {
    Array.from(stripHtml(section).matchAll(/(\d{4}\/\d{2}\/\d{2})\s+([0-9,]+(?:\.[0-9]+)?)/g)).forEach((match) => {
      const date = parseDate(match[1]);
      const nav = parseNumber(match[2]);

      if (date && nav !== undefined) {
        points.set(date, { date, nav });
      }
    });
  }

  return [...points.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function updateLatestPoint(fund: Fund): Fund {
  return {
    ...fund,
    navHistory: replaceLastPoint(fund.navHistory, fund.latestDate, fund.latestNav),
    dailyNavHistory: fund.dailyNavHistory
      ? replaceLastPoint(fund.dailyNavHistory, fund.latestDate, fund.latestNav)
      : undefined,
  };
}

function replaceHistoryRange(baseHistory: NavPoint[], liveHistory: NavPoint[]) {
  const sortedLiveHistory = [...liveHistory].sort((a, b) => a.date.localeCompare(b.date));
  const firstLiveDate = sortedLiveHistory[0]?.date;
  const lastLiveDate = sortedLiveHistory[sortedLiveHistory.length - 1]?.date;

  if (!firstLiveDate || !lastLiveDate) {
    return baseHistory;
  }

  return [
    ...baseHistory.filter((point) => point.date < firstLiveDate || point.date > lastLiveDate),
    ...sortedLiveHistory,
  ].sort((a, b) => a.date.localeCompare(b.date));
}

function mergeHistories(baseHistory: NavPoint[], overrideHistory: NavPoint[]) {
  const points = new Map<string, NavPoint>();

  baseHistory.forEach((point) => points.set(point.date, point));
  overrideHistory.forEach((point) => points.set(point.date, point));

  return [...points.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function replaceLastPoint(history: NavPoint[], date: string, nav: number): NavPoint[] {
  return history.map((point, index) => (index === history.length - 1 ? { date, nav } : point));
}

function withFallbackNote(fund: Fund): Fund {
  return {
    ...fund,
    source: fund.source
      ? {
          ...fund.source,
          fetchedAt: formatFetchTime(),
          note: `${fund.source.note ?? ""} 目前無法連線到公開資料來源，暫以 MVP 備援資料顯示。`.trim(),
        }
      : fund.source,
  };
}

function cloneFunds(funds: Fund[]): Fund[] {
  return funds.map((fund) => ({
    ...fund,
    aliases: fund.aliases ? [...fund.aliases] : undefined,
    navHistory: fund.navHistory.map((point) => ({ ...point })),
    dailyNavHistory: fund.dailyNavHistory?.map((point) => ({ ...point })),
    source: fund.source ? { ...fund.source } : undefined,
    performance: fund.performance ? { ...fund.performance } : undefined,
  }));
}

function timestampToDate(value?: number) {
  if (!value) {
    return undefined;
  }

  return new Date(value * 1000).toISOString().slice(0, 10);
}

function parseDate(value: string) {
  const match = value.match(/(\d{4})\/(\d{2})\/(\d{2})/);

  if (!match) {
    return undefined;
  }

  return `${match[1]}-${match[2]}-${match[3]}`;
}

function parseFubonBcdHistory(text: string): NavPoint[] {
  const [datePart, navPart] = text.trim().split(/\s+/);

  if (!datePart || !navPart) {
    return [];
  }

  const dates = datePart.split(",");
  const navs = navPart.split(",");

  return dates
    .map((date, index) => {
      const nav = parseNumber(navs[index]);
      const formattedDate = parseFubonBcdDate(date);

      return nav !== undefined && formattedDate ? { date: formattedDate, nav } : undefined;
    })
    .filter((point): point is NavPoint => Boolean(point));
}

function parseCnyesNavHistory(data: CnyesNavResponse): NavPoint[] {
  const navs = data.items?.nav ?? [];
  const tradeDates = data.items?.tradeDate ?? [];

  return navs
    .map((nav, index) => {
      const date = timestampToDate(tradeDates[index]);

      return typeof nav === "number" && date ? { date, nav } : undefined;
    })
    .filter((point): point is NavPoint => Boolean(point))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function parseFubonBcdDate(value: string) {
  const match = value.match(/^(\d{4})(\d{2})(\d{2})$/);

  if (!match) {
    return undefined;
  }

  return `${match[1]}-${match[2]}-${match[3]}`;
}

function parseNumber(value?: string) {
  if (!value) {
    return undefined;
  }

  const number = Number(value.replace(/,/g, ""));
  return Number.isFinite(number) ? number : undefined;
}

function toNumber(value?: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function formatFetchTime() {
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function parseLocalDate(value: string) {
  const date = new Date(`${value}T00:00:00+08:00`);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatFubonDateParam(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function toUnixSeconds(date: Date) {
  return Math.floor(date.getTime() / 1000);
}

function withCacheBust(url: string) {
  const separator = url.includes("?") ? "&" : "?";

  return `${url}${separator}_=${Date.now()}`;
}

function noCacheHeaders() {
  return {
    "cache-control": "no-cache",
    pragma: "no-cache",
  };
}
