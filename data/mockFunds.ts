import type { Fund, NavPoint } from "@/types/fund";

type MockFundSeed = {
  code: string;
  aliases?: string[];
  name: string;
  category: string;
  currency: string;
  riskLevel: string;
  baseNav: number;
  latestNav?: number;
  trend: number;
  wave: number;
  dip: number;
  latestDate: string;
  manager?: string;
  source?: Fund["source"];
  performance?: Fund["performance"];
};

const seeds: MockFundSeed[] = [
  {
    code: "TWG001",
    name: "台灣優質成長基金",
    category: "台股一般型",
    currency: "TWD",
    riskLevel: "RR4",
    baseNav: 28.6,
    trend: 0.026,
    wave: 2.8,
    dip: 5.4,
    latestDate: "2026-05-31",
  },
  {
    code: "A36004",
    aliases: ["DSE11"],
    name: "台灣安聯科技成長基金（安聯台灣科技基金）",
    category: "產業股票-科技",
    currency: "TWD",
    riskLevel: "RR5",
    baseNav: 420,
    latestNav: 756.14,
    trend: 0.11,
    wave: 88,
    dip: 18,
    latestDate: "2026-06-08",
    manager: "安聯證券投資信託股份有限公司",
    source: {
      name: "鉅亨網基金 - 安聯台灣科技基金",
      url: "https://fund.cnyes.com/detail/%E5%AE%89%E8%81%AF%E5%8F%B0%E7%81%A3%E7%A7%91%E6%8A%80%E5%9F%BA%E9%87%91/A36004/",
      fetchedAt: "2026-06-09",
      note: "來源頁顯示單位淨值日期 2026/06/08；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 60.08,
      oneYear: 268.99,
      sinceLaunch: 689.57,
    },
  },
  {
    code: "USQ888",
    name: "美國科技精選基金",
    category: "全球股票型",
    currency: "USD",
    riskLevel: "RR5",
    baseNav: 18.4,
    trend: 0.04,
    wave: 3.2,
    dip: 3.1,
    latestDate: "2026-05-31",
  },
  {
    code: "DSP5",
    aliases: [
      "TLZ64-DSP5",
      "安聯收益成長基金-AM穩定月收類股(美元)",
      "安聯台灣收益成長",
      "安聯收益成長",
      "Allianz Income and Growth",
    ],
    name: "台灣安聯收益成長基金",
    category: "境外基金-平衡型",
    currency: "USD",
    riskLevel: "RR3",
    baseNav: 8.2,
    latestNav: 8.7672,
    trend: 0.012,
    wave: 0.72,
    dip: 0.2,
    latestDate: "2026-06-08",
    manager: "安聯環球投資基金",
    source: {
      name: "富邦人壽投資型保險專區 - DSP5 基本資料/淨值/績效",
      url: "https://invest.fubonlife.com.tw/w/wb/wb01.djhtm?a=TLZ64-DSP5",
      fetchedAt: "2026-06-09",
      note: "富邦頁面顯示標的代碼 DSP5、淨值日期 2026/06/08、淨值 8.7672 美元；日/月/季/年相對低點區間仍為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 7.5,
      oneYear: 15.77,
      fiveYear: 30.2,
      annualizedStdDev: 5.97,
    },
  },
  {
    code: "BND168",
    name: "全球收益債券基金",
    category: "全球債券型",
    currency: "USD",
    riskLevel: "RR3",
    baseNav: 11.8,
    trend: 0.008,
    wave: 0.8,
    dip: 1.2,
    latestDate: "2026-05-31",
  },
  {
    code: "EMM520",
    name: "新興市場機會基金",
    category: "新興市場股票型",
    currency: "USD",
    riskLevel: "RR5",
    baseNav: 14.2,
    trend: 0.017,
    wave: 2.5,
    dip: 2.8,
    latestDate: "2026-05-31",
  },
  {
    code: "FBD15",
    name: "富邦人壽委託富邦投信-享富利全權委託投資帳戶",
    category: "富邦人壽附保證投資型標的",
    currency: "NAV",
    riskLevel: "V11=Y",
    baseNav: 10.2,
    latestNav: 10.3466,
    trend: 0.012,
    wave: 0.85,
    dip: 0.35,
    latestDate: "2026-06-05",
    manager: "富邦證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 5.1385,
      oneYear: 15.2969,
      sinceLaunch: 21.813,
      annualizedStdDev: 9.5815,
    },
  },
  {
    code: "FDD1",
    name: "富邦人壽委託富達投信-享優利全權委託投資帳戶",
    category: "富邦人壽附保證投資型標的",
    currency: "NAV",
    riskLevel: "V11=Y",
    baseNav: 9.82,
    latestNav: 9.93,
    trend: 0.01,
    wave: 0.7,
    dip: 0.22,
    latestDate: "2026-06-05",
    manager: "富達證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 5.705,
      oneYear: 17.7175,
      sinceLaunch: 13.834,
      annualizedStdDev: 8.0452,
    },
  },
  {
    code: "MLD1",
    name: "富邦人壽委託貝萊德投信-享倍利月提解全權委託投資帳戶",
    category: "富邦人壽附保證投資型標的",
    currency: "NAV",
    riskLevel: "V11=Y",
    baseNav: 11.35,
    latestNav: 11.6,
    trend: 0.014,
    wave: 0.9,
    dip: 0.28,
    latestDate: "2026-06-05",
    manager: "貝萊德證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 4.9186,
      oneYear: 15.977,
      sinceLaunch: 48.435,
      annualizedStdDev: 8.6776,
    },
  },
  {
    code: "SCD3",
    name: "富邦人壽委託施羅德投信-享得利全權委託投資帳戶-G級別",
    category: "富邦人壽附保證投資型標的",
    currency: "NAV",
    riskLevel: "V11=Y",
    baseNav: 11.25,
    latestNav: 11.6,
    trend: 0.016,
    wave: 0.95,
    dip: 0.3,
    latestDate: "2026-06-05",
    manager: "施羅德證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 6.4419,
      oneYear: 20.1399,
      sinceLaunch: 50.918,
      annualizedStdDev: 7.2456,
    },
  },
  {
    code: "SCD7",
    name: "富邦人壽委託施羅德投信-享得利全權委託投資帳戶-G1級別",
    category: "富邦人壽附保證投資型標的",
    currency: "NAV",
    riskLevel: "V11=Y",
    baseNav: 10.75,
    latestNav: 10.96,
    trend: 0.012,
    wave: 0.82,
    dip: 0.24,
    latestDate: "2026-06-05",
    manager: "施羅德證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 6.5312,
      oneYear: 20.7191,
      sinceLaunch: 29.869,
      annualizedStdDev: 8.3256,
    },
  },
  {
    code: "FBD12",
    name: "富邦人壽委託富邦投信-富多利月提解全權委託投資帳戶(現金撥回)",
    category: "富邦人壽全委帳戶",
    currency: "NAV",
    riskLevel: "V11=N",
    baseNav: 11.25,
    latestNav: 11.5624,
    trend: 0.018,
    wave: 1.05,
    dip: 0.26,
    latestDate: "2026-06-05",
    manager: "富邦證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 15.5148,
      oneYear: 35.3049,
      sinceLaunch: 42.602,
      annualizedStdDev: 8.3668,
    },
  },
  {
    code: "DSD3",
    name: "富邦人壽委託安聯投信-優享退月提解全權委託投資帳戶-N級別(現金撥回)",
    category: "富邦人壽全委帳戶",
    currency: "NAV",
    riskLevel: "V11=N",
    baseNav: 11.85,
    latestNav: 12.27,
    trend: 0.02,
    wave: 1.1,
    dip: 0.22,
    latestDate: "2026-06-05",
    manager: "安聯證券投資信託股份有限公司",
    source: {
      name: "富邦人壽投資型保險專區",
      url: "https://invest.fubonlife.com.tw/index.html",
      fetchedAt: "2026-06-09 14:02:03",
      note: "公開 JSON 欄位 V1/V2/V5/V6/V7/V8/V9/V10；歷史走勢為 MVP 合成資料。",
    },
    performance: {
      threeMonth: 11.7784,
      oneYear: 37.1822,
      sinceLaunch: 54.535,
      annualizedStdDev: 6.2114,
    },
  },
];

function toMonthDate(latestDate: string, monthsAgo: number) {
  const date = new Date(`${latestDate}T00:00:00`);
  date.setMonth(date.getMonth() - monthsAgo);
  return date.toISOString().slice(0, 10);
}

function toDayDate(latestDate: string, daysAgo: number) {
  const date = new Date(`${latestDate}T00:00:00`);
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function buildHistory(seed: MockFundSeed): NavPoint[] {
  const history = Array.from({ length: 61 }, (_, index) => {
    const monthsAgo = 60 - index;
    const progress = index / 60;
    const seasonal = Math.sin(index / 4.2) * seed.wave;
    const cycle = Math.cos(index / 8.5) * (seed.wave * 0.42);
    const recentDip = Math.exp(-monthsAgo / 9) * seed.dip;
    const nav = seed.baseNav * (1 + seed.trend * progress) + seasonal + cycle - recentDip;

    return {
      date: toMonthDate(seed.latestDate, monthsAgo),
      nav: Number(Math.max(nav, 1).toFixed(2)),
    };
  });

  if (seed.latestNav) {
    history[history.length - 1] = {
      date: seed.latestDate,
      nav: seed.latestNav,
    };
  }

  return history;
}

function buildDailyHistory(seed: MockFundSeed): NavPoint[] {
  const totalDays = 365 * 5;
  const history = Array.from({ length: totalDays + 1 }, (_, index) => {
    const daysAgo = totalDays - index;
    const progress = index / totalDays;
    const seasonal = Math.sin(index / 41) * seed.wave;
    const shortCycle = Math.cos(index / 17) * (seed.wave * 0.18);
    const recentDip = Math.exp(-daysAgo / 70) * seed.dip;
    const nav = seed.baseNav * (1 + seed.trend * progress) + seasonal + shortCycle - recentDip;

    return {
      date: toDayDate(seed.latestDate, daysAgo),
      nav: Number(Math.max(nav, 1).toFixed(4)),
    };
  });

  if (seed.latestNav) {
    history[history.length - 1] = {
      date: seed.latestDate,
      nav: seed.latestNav,
    };
  }

  return history;
}

export const mockFunds: Fund[] = seeds.map((seed) => {
  const navHistory = buildHistory(seed);
  const dailyNavHistory = buildDailyHistory(seed);
  const latestNav = navHistory[navHistory.length - 1].nav;

  return {
    code: seed.code,
    aliases: seed.aliases,
    name: seed.name,
    category: seed.category,
    currency: seed.currency,
    riskLevel: seed.riskLevel,
    latestDate: seed.latestDate,
    latestNav,
    navHistory,
    dailyNavHistory,
    manager: seed.manager,
    source: seed.source,
    performance: seed.performance,
  };
});

export const featuredFunds = mockFunds.filter((fund) => ["A36004", "DSP5"].includes(fund.code));
