import { useState } from 'react';

export function PrefixSumVisualizer() {
  const arr = [3, 1, 4, 1, 5, 9, 2];
  const prefix = arr.reduce((acc, v) => [...acc, acc[acc.length - 1] + v], [0]);
  const [left, setLeft] = useState(2);
  const [right, setRight] = useState(5);

  const rangeSum = prefix[right] - prefix[left - 1];

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Mô phỏng Mảng cộng dồn 1D (1-based)
        </div>
        <div className="font-mono text-sm font-bold text-blue-600 tabular-nums dark:text-blue-400">
          Sum[{left}..{right}] = P[{right}] - P[{left - 1}] = {prefix[right]} - {prefix[left - 1]} = {rangeSum}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Chỉ số trái L = {left}</span>
          <input
            type="range"
            min={1}
            max={right}
            value={left}
            onChange={(e) => setLeft(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Chỉ số phải R = {right}</span>
          <input
            type="range"
            min={left}
            max={arr.length}
            value={right}
            onChange={(e) => setRight(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </label>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {arr.map((val, idx) => {
          const i = idx + 1;
          const active = i >= left && i <= right;
          return (
            <div
              key={i}
              className={`rounded-lg border p-2 text-center font-mono transition-colors ${
                active
                  ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <div className="text-[10px] opacity-70">a[{i}]</div>
              <div className="text-sm font-bold">{val}</div>
              <div className="mt-0.5 text-[10px] text-emerald-600 dark:text-emerald-400">
                P={prefix[i]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BinarySearchVisualizer() {
  const arr = [2, 5, 8, 12, 16, 23, 38, 56, 72];
  const [target, setTarget] = useState(23);
  const [step, setStep] = useState(0);

  const steps = [];
  let l = 0;
  let r = arr.length - 1;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    steps.push({ l, r, mid, found: arr[mid] === target });
    if (arr[mid] === target) break;
    if (arr[mid] < target) l = mid + 1;
    else r = mid - 1;
  }

  const current = steps[Math.min(step, steps.length - 1)] || { l: 0, r: arr.length - 1, mid: 4, found: false };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Mô phỏng Tìm kiếm nhị phân
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Target:
            <select
              value={target}
              onChange={(e) => {
                setTarget(Number(e.target.value));
                setStep(0);
              }}
              className="ml-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              {[2, 8, 16, 23, 30, 56, 72].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) % steps.length)}
            className="cursor-pointer rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Bước {Math.min(step + 1, steps.length)}/{steps.length}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-9 gap-1.5">
        {arr.map((v, idx) => {
          const isMid = idx === current.mid;
          const inRange = idx >= current.l && idx <= current.r;
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-center font-mono text-xs transition-colors ${
                isMid
                  ? current.found
                    ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-amber-500 bg-amber-50 font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : inRange
                    ? 'border-blue-300 bg-white text-slate-800 dark:border-blue-700 dark:bg-slate-900 dark:text-slate-100'
                    : 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 dark:border-slate-800 dark:bg-slate-950'
              }`}
            >
              <div className="text-[10px] opacity-70">{idx}</div>
              <div>{v}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TwoPointersVisualizer() {
  const arr = [2, 1, 5, 1, 3, 2];
  const [limit, setLimit] = useState(7);

  let bestL = 0;
  let bestR = -1;
  let sum = 0;
  for (let l = 0, r = 0; r < arr.length; r++) {
    sum += arr[r];
    while (sum > limit && l <= r) {
      sum -= arr[l];
      l++;
    }
    if (r - l > bestR - bestL) {
      bestL = l;
      bestR = r;
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-900/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">
          Mô phỏng Hai con trỏ — Đoạn dài nhất có tổng ≤ {limit}
        </span>
        <span className="font-mono text-xs font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
          Độ dài tối ưu: {bestR >= bestL ? bestR - bestL + 1 : 0}
        </span>
      </div>
      <label className="block text-xs text-slate-600 dark:text-slate-300">
        Giới hạn tổng S = {limit}
        <input
          type="range"
          min={2}
          max={14}
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="mt-1 w-full accent-blue-600"
        />
      </label>
      <div className="grid grid-cols-6 gap-2">
        {arr.map((val, idx) => {
          const active = idx >= bestL && idx <= bestR;
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-center font-mono text-sm font-semibold ${
                active
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              {val}
            </div>
          );
        })}
      </div>
    </div>
  );
}
