import { useState } from 'react';
import { ArrowRight, Code2, Cpu, FlaskConical, Sliders } from 'lucide-react';
import TestStudio from './testStudio/TestStudio';
import {
  BinarySearchVisualizer,
  PrefixSumVisualizer,
  TwoPointersVisualizer,
} from './visualizers';

export default function LabTools({ onOpenHandbook, onOpenSettings, onOpenLesson }) {
  const [activeLabTab, setActiveLabTab] = useState('studio'); // 'studio' | 'complexity' | 'visualizers'
  const [nVal, setNVal] = useState(100000);
  const [bytesPerItem, setBytesPerItem] = useState(8);

  const memoryMb = ((nVal * bytesPerItem) / (1024 * 1024)).toFixed(2);
  const nLogN = Math.round(nVal * Math.max(1, Math.log2(Math.max(2, nVal))));
  const nSquared = nVal <= 10000 ? nVal * nVal : Infinity;

  const tabs = [
    { id: 'studio', label: 'Test & Stress-Test Studio', icon: FlaskConical },
    { id: 'complexity', label: 'Ước lượng Big-O & RAM', icon: Cpu },
    { id: 'visualizers', label: 'Trực quan hóa thuật toán', icon: Sliders },
  ];

  return (
    <div className="space-y-4">
      <div className="algo-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] font-semibold tracking-wider text-blue-600 uppercase dark:text-[#58A6FF]">
              Themis Test Studio · Complexity & Visualizers
            </div>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-[#E6EDF3]">
              Phòng Lab Thuật toán & Sinh Test Mạnh
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#8B949E]">
              Soạn code C++17, chấm diff chuẩn Themis offline, sinh test biên/hiểm/cực đại, tải bộ Stress Kit và trực quan hóa thuật toán.
            </p>
          </div>
          {onOpenHandbook && (
            <button
              type="button"
              onClick={onOpenHandbook}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-blue-500"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Mở 40 Dạng C++17</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Các công cụ trong Phòng Lab"
          className="algo-scroll mt-4 flex items-center gap-1.5 overflow-x-auto border-t border-slate-200 pt-3.5 dark:border-[#30363D]"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeLabTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLabTab(tab.id)}
                className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-600 text-white dark:bg-[#2563EB]'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeLabTab === 'studio' && (
        <div className="algo-card p-4 sm:p-5">
          <TestStudio
            draftKey="lab-sandbox"
            problemCode="SANDBOX"
            onOpenSettings={onOpenSettings}
            onOpenLesson={onOpenLesson}
          />
        </div>
      )}

      {activeLabTab === 'complexity' && (
        <div className="algo-card p-5 sm:p-6">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
            Máy tính Độ phức tạp (10⁸ phép tính/giây) & Bộ nhớ RAM
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]">
                Kích thước dữ liệu N
                <input
                  type="number"
                  min={1}
                  max={50000000}
                  value={nVal}
                  onChange={(e) => setNVal(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                />
              </label>
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#C9D1D9]">
                Kiểu dữ liệu phần tử
                <select
                  value={bytesPerItem}
                  onChange={(e) => setBytesPerItem(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                >
                  <option value={1}>char / bool (1 byte)</option>
                  <option value={4}>int (4 bytes)</option>
                  <option value={8}>long long / double (8 bytes)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
                <div className="text-xs text-slate-500 dark:text-[#8B949E]">RAM 1 mảng kích thước N</div>
                <div className="mt-1 font-mono text-lg font-extrabold text-slate-900 tabular-nums dark:text-[#E6EDF3]">
                  {memoryMb} MB
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
                <div className="text-xs text-slate-500 dark:text-[#8B949E]">O(N log N)</div>
                <div
                  className={`mt-1 font-mono text-lg font-extrabold tabular-nums ${
                    nLogN <= 1e8 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {nLogN <= 1e8 ? 'An toàn (AC)' : 'Nguy cơ TLE'}
                </div>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#0D1117]">
                <div className="text-xs text-slate-500 dark:text-[#8B949E]">Đánh giá O(N²)</div>
                <div
                  className={`mt-1 font-mono text-sm font-semibold tabular-nums ${
                    nSquared <= 1e8
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {nSquared <= 1e8
                    ? `~${nSquared.toLocaleString('vi-VN')} phép tính — Chạy ổn trong 1 giây`
                    : 'Vượt ngưỡng 10⁸ phép tính/giây — Cần tối ưu xuống O(N log N) hoặc O(N)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeLabTab === 'visualizers' && (
        <div className="algo-card space-y-5 p-5 sm:p-6">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
            Trực quan hóa thuật toán cốt lõi
          </h2>
          <PrefixSumVisualizer />
          <BinarySearchVisualizer />
          <TwoPointersVisualizer />
        </div>
      )}
    </div>
  );
}
