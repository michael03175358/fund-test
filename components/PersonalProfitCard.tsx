"use client";

import { useMemo, useState } from "react";
import type { Fund } from "@/types/fund";
import { formatNav, getFundAnalyses } from "@/utils/fundAnalysis";

type PersonalProfitCardProps = {
  fund: Fund;
  funds: Fund[];
};

type InventoryRecord = {
  id: string;
  fundCode: string;
  fundName: string;
  investmentAmount?: number;
  purchaseNav: number;
  updatedAt: string;
};

const storageKey = "fund-inventory-records:v1";

export function PersonalProfitCard({ fund, funds }: PersonalProfitCardProps) {
  const [purchaseNavText, setPurchaseNavText] = useState("");
  const [investmentAmountText, setInvestmentAmountText] = useState("");
  const [editingRecordId, setEditingRecordId] = useState<string>();
  const [records, setRecords] = useState<InventoryRecord[]>(loadInventoryRecords);
  const fundByCode = useMemo(() => new Map(funds.map((fundItem) => [fundItem.code, fundItem])), [funds]);
  const editingRecord = records.find((record) => record.id === editingRecordId);
  const formFund = editingRecord ? fundByCode.get(editingRecord.fundCode) ?? fund : fund;

  const result = useMemo(() => {
    const purchaseNav = parsePositiveNumber(purchaseNavText);
    const investmentAmount = parsePositiveNumber(investmentAmountText);

    if (!purchaseNav) {
      return undefined;
    }

    const profitPerUnit = formFund.latestNav - purchaseNav;
    const returnRate = (profitPerUnit / purchaseNav) * 100;
    const units = investmentAmount ? investmentAmount / purchaseNav : undefined;
    const currentValue = units ? units * formFund.latestNav : undefined;
    const profitAmount = currentValue !== undefined && investmentAmount ? currentValue - investmentAmount : undefined;

    return {
      currentValue,
      profitAmount,
      profitPerUnit,
      returnRate,
    };
  }, [formFund.latestNav, investmentAmountText, purchaseNavText]);

  const toneClassName =
    result && result.returnRate >= 0
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-rose-200 bg-rose-50 text-rose-800";
  const canSave = parsePositiveNumber(purchaseNavText) !== undefined;

  function handleSaveRecord() {
    const purchaseNav = parsePositiveNumber(purchaseNavText);
    const investmentAmount = parsePositiveNumber(investmentAmountText);

    if (!purchaseNav) {
      return;
    }

    const existingRecord = records.find((record) => record.id === editingRecordId);
    const nextRecord: InventoryRecord = {
      id: editingRecordId ?? createRecordId(),
      fundCode: existingRecord?.fundCode ?? fund.code,
      fundName: existingRecord?.fundName ?? fund.name,
      investmentAmount,
      purchaseNav,
      updatedAt: formatRecordTime(),
    };
    const nextRecords = editingRecordId
      ? records.map((record) => (record.id === editingRecordId ? nextRecord : record))
      : [nextRecord, ...records];

    setRecords(nextRecords);
    saveInventoryRecords(nextRecords);
    setEditingRecordId(undefined);
    setPurchaseNavText("");
    setInvestmentAmountText("");
  }

  function handleEditRecord(record: InventoryRecord) {
    setEditingRecordId(record.id);
    setPurchaseNavText(String(record.purchaseNav));
    setInvestmentAmountText(record.investmentAmount ? String(record.investmentAmount) : "");
  }

  function handleDeleteRecord(recordId: string) {
    const nextRecords = records.filter((record) => record.id !== recordId);

    setRecords(nextRecords);
    saveInventoryRecords(nextRecords);

    if (editingRecordId === recordId) {
      setEditingRecordId(undefined);
      setPurchaseNavText("");
      setInvestmentAmountText("");
    }
  }

  function handleCancelEdit() {
    setEditingRecordId(undefined);
    setPurchaseNavText("");
    setInvestmentAmountText("");
  }

  return (
    <section className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1d1d1f]">個人淨值紀錄</h2>
          <p className="mt-1 text-sm font-semibold text-[#0066cc]">
            {formFund.name} · {formFund.code}
          </p>
          <p className="mt-1 text-sm text-[#6e6e73]">記錄你的買進淨值，投入金額以台幣估算庫存損益。</p>
        </div>
        <p className="text-xs font-medium text-[#6e6e73]">目前淨值：{formatNav(formFund.latestNav, formFund.currency)}</p>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-[#1d1d1f]">買進淨值</span>
          <input
            value={purchaseNavText}
            onChange={(event) => setPurchaseNavText(event.target.value)}
            inputMode="decimal"
            placeholder="例如 780.50"
            className="mt-2 h-12 w-full rounded-md border border-zinc-200 bg-[#f5f5f7] px-3 text-sm text-[#1d1d1f] outline-none transition focus:border-[#0066cc] focus:bg-white focus:ring-2 focus:ring-[#0066cc]/15"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-[#1d1d1f]">投入金額（台幣）</span>
          <input
            value={investmentAmountText}
            onChange={(event) => setInvestmentAmountText(event.target.value)}
            inputMode="decimal"
            placeholder="可選，例如 100000 台幣"
            className="mt-2 h-12 w-full rounded-md border border-zinc-200 bg-[#f5f5f7] px-3 text-sm text-[#1d1d1f] outline-none transition focus:border-[#0066cc] focus:bg-white focus:ring-2 focus:ring-[#0066cc]/15"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSaveRecord}
          disabled={!canSave}
          className="h-10 rounded-full bg-[#0071e3] px-5 text-sm font-semibold text-white transition hover:bg-[#0066cc] disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          {editingRecordId ? "更新紀錄" : "儲存紀錄"}
        </button>
        {editingRecordId ? (
          <button
            type="button"
            onClick={handleCancelEdit}
            className="h-10 rounded-full bg-[#f5f5f7] px-5 text-sm font-semibold text-[#1d1d1f] ring-1 ring-black/5 transition hover:bg-white"
          >
            取消修改
          </button>
        ) : null}
      </div>

      {result ? (
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <PersonalMetric label="報酬率" value={formatReturnRate(result.returnRate)} className={toneClassName} />
          <PersonalMetric label="每單位損益" value={formatNav(result.profitPerUnit, formFund.currency)} className={toneClassName} />
          <PersonalMetric
            label="目前估值"
            value={result.currentValue === undefined ? "未輸入金額" : formatTwd(result.currentValue)}
          />
          <PersonalMetric
            label="總損益"
            value={result.profitAmount === undefined ? "未輸入金額" : formatTwd(result.profitAmount)}
            className={result.profitAmount === undefined ? undefined : toneClassName}
          />
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-[#fbfbfd] px-4 py-5 text-sm text-[#6e6e73]">
          輸入買進淨值後，會立即顯示你的庫存損益，也可以儲存成紀錄。
        </div>
      )}

      <div className="mt-5 border-t border-zinc-100 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-[#1d1d1f]">全部已記錄淨值</h3>
          <p className="text-xs font-medium text-[#86868b]">{records.length} 筆</p>
        </div>
        {records.length > 0 ? (
          <div className="mt-3 grid gap-3">
            {records.map((record) => {
              const recordFund = fundByCode.get(record.fundCode) ?? fund;

              return (
                <InventoryRecordRow
                  key={record.id}
                  fund={recordFund}
                  record={record}
                  onDelete={handleDeleteRecord}
                  onEdit={handleEditRecord}
                />
              );
            })}
          </div>
        ) : (
          <div className="mt-3 rounded-lg bg-[#f5f5f7] px-4 py-4 text-sm text-[#6e6e73]">
            尚未儲存紀錄。
          </div>
        )}
      </div>
    </section>
  );
}

type PersonalMetricProps = {
  label: string;
  value: string;
  className?: string;
};

function PersonalMetric({ label, value, className = "border-zinc-200 bg-[#f5f5f7] text-[#1d1d1f]" }: PersonalMetricProps) {
  return (
    <div className={`rounded-lg border p-4 ${className}`}>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className="mt-2 min-h-8 text-xl font-semibold tracking-normal">{value}</p>
    </div>
  );
}

type InventoryRecordRowProps = {
  fund: Fund;
  onDelete: (recordId: string) => void;
  onEdit: (record: InventoryRecord) => void;
  record: InventoryRecord;
};

function InventoryRecordRow({ fund, onDelete, onEdit, record }: InventoryRecordRowProps) {
  const buySignal = getRecordBuySignal(fund);
  const profitPerUnit = fund.latestNav - record.purchaseNav;
  const returnRate = (profitPerUnit / record.purchaseNav) * 100;
  const currentValue = record.investmentAmount ? (record.investmentAmount / record.purchaseNav) * fund.latestNav : undefined;
  const profitAmount =
    currentValue !== undefined && record.investmentAmount ? currentValue - record.investmentAmount : undefined;
  const isPositive = returnRate >= 0;

  return (
    <div className="rounded-lg bg-[#f5f5f7] p-4 ring-1 ring-black/5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0066cc]">
            {record.fundName || fund.name} · {record.fundCode}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#1d1d1f]">
              買進淨值 {formatNav(record.purchaseNav, fund.currency)}
            </p>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                buySignal.toneClassName
              }`}
            >
              {buySignal.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#86868b]">
            投入金額：{record.investmentAmount ? formatTwd(record.investmentAmount) : "未輸入"} · 更新：
            {record.updatedAt}
          </p>
          <p className="mt-1 text-xs text-[#6e6e73]">
            買進訊號通知：{buySignal.periodLabel} · {buySignal.detail}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onEdit(record)}
            className="h-9 rounded-full bg-white px-4 text-xs font-semibold text-[#0066cc] ring-1 ring-black/5"
          >
            修改
          </button>
          <button
            type="button"
            onClick={() => onDelete(record.id)}
            className="h-9 rounded-full bg-white px-4 text-xs font-semibold text-[#d70015] ring-1 ring-black/5"
          >
            刪除
          </button>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <RecordMetric isPositive={isPositive} label="報酬率" value={formatReturnRate(returnRate)} />
        <RecordMetric
          isPositive={isPositive}
          label="總損益"
          value={profitAmount === undefined ? "未輸入金額" : formatTwd(profitAmount)}
        />
        <RecordMetric
          label="目前估值"
          value={currentValue === undefined ? "未輸入金額" : formatTwd(currentValue)}
        />
      </div>
    </div>
  );
}

function getRecordBuySignal(fund: Fund) {
  const analyses = getFundAnalyses(fund);
  const buySignal = analyses.find((analysis) => analysis.lowPointTone === "good");
  const watchSignal = analyses.find((analysis) => analysis.lowPointTone === "watch");
  const signal = buySignal ?? watchSignal;

  if (!signal) {
    return {
      detail: "目前高於平均 +10%，等待回落。",
      label: "等待回落",
      periodLabel: "尚無區間",
      toneClassName: "bg-zinc-100 text-zinc-700",
    };
  }

  return {
    detail: signal.entryDetail,
    label: signal.entryLabel,
    periodLabel: signal.label,
    toneClassName:
      signal.lowPointTone === "good" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800",
  };
}

type RecordMetricProps = {
  isPositive?: boolean;
  label: string;
  value: string;
};

function RecordMetric({ isPositive, label, value }: RecordMetricProps) {
  const valueClassName = isPositive === undefined ? "text-[#1d1d1f]" : isPositive ? "text-emerald-700" : "text-rose-700";

  return (
    <div className="rounded-md bg-white px-3 py-2">
      <p className="text-xs text-[#86868b]">{label}</p>
      <p className={`mt-1 text-sm font-semibold ${valueClassName}`}>{value}</p>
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

function formatTwd(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);
}

function createRecordId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatRecordTime() {
  return new Intl.DateTimeFormat("zh-TW", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
}

function loadInventoryRecords() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawRecords = window.localStorage.getItem(storageKey);

    if (!rawRecords) {
      return [];
    }

    const parsedRecords = JSON.parse(rawRecords);

    return Array.isArray(parsedRecords) ? parsedRecords.filter(isInventoryRecord) : [];
  } catch {
    return [];
  }
}

function saveInventoryRecords(records: InventoryRecord[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(records));
}

function isInventoryRecord(value: unknown): value is InventoryRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as InventoryRecord;

  return (
    typeof record.id === "string" &&
    typeof record.fundCode === "string" &&
    typeof record.fundName === "string" &&
    typeof record.purchaseNav === "number" &&
    Number.isFinite(record.purchaseNav)
  );
}
