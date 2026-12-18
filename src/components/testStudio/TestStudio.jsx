import { useMemo, useState } from 'react';
import { Archive, Code2, FlaskConical, Terminal } from 'lucide-react';
import {
  buildAutoSubtasks,
  buildSubtaskZipEntries,
  materializeSubtasks,
} from '../../utils/subtaskBuilder';
import {
  createDefaultGeneratorConfig,
  generateStressKit,
} from '../../utils/testGenerator';
import { downloadZipFile } from '../../utils/zipBuilder';
import { CopyableCodeBlock } from '../MarkdownMath';
import CodeEditorPanel from './CodeEditorPanel';
import TestGeneratorPanel from './TestGeneratorPanel';
import TestRunnerPanel from './TestRunnerPanel';

function createInitialTests(samples) {
  if (Array.isArray(samples) && samples.length > 0) {
    return samples.map((s, idx) => ({
      id: `sample-${idx + 1}`,
      name: `Sample #${idx + 1}`,
      input: String(s.input ?? s.in ?? ''),
      expected: String(s.output ?? s.out ?? ''),
      actual: '',
    }));
  }
  return [
    {
      id: 'custom-1',
      name: 'Test #1',
      input: '5\n1 2 3 4 5\n',
      expected: '15\n',
      actual: '',
    },
  ];
}

export default function TestStudio({
  draftKey = 'lab-sandbox',
  problemCode = 'TASK',
  statementMd = '',
  samples = [],
  injectedTest = null,
  onOpenSettings,
}) {
  const [activeTab, setActiveTab] = useState('code'); // 'code' | 'generator' | 'stress'
  const [code, setCode] = useState('');
  const [bruteCode, setBruteCode] = useState('');
  const [checkerCode, setCheckerCode] = useState('');
  const [testCases, setTestCases] = useState(() => createInitialTests(samples));
  const [activeTestId, setActiveTestId] = useState(() => createInitialTests(samples)[0]?.id || 'custom-1');
  const [genConfig, setGenConfig] = useState(() => createDefaultGeneratorConfig());
  const [subtasks, setSubtasks] = useState(() =>
    buildAutoSubtasks(statementMd, samples, createDefaultGeneratorConfig())
  );
  const [prevProblemSig, setPrevProblemSig] = useState(() => `${draftKey}::${samples?.length || 0}`);
  const [prevInjectedToken, setPrevInjectedToken] = useState(null);

  const problemSig = `${draftKey}::${samples?.length || 0}`;
  if (problemSig !== prevProblemSig) {
    setPrevProblemSig(problemSig);
    const fresh = createInitialTests(samples);
    setTestCases(fresh);
    setActiveTestId(fresh[0]?.id || 'custom-1');
    setSubtasks(buildAutoSubtasks(statementMd, samples, genConfig));
  }

  if (injectedTest?.token && injectedTest.token !== prevInjectedToken) {
    setPrevInjectedToken(injectedTest.token);
    const newId = `injected-${injectedTest.token}`;
    setTestCases((prev) => [
      ...prev,
      {
        id: newId,
        name: injectedTest.name || `Test #${prev.length + 1}`,
        input: injectedTest.input ?? '',
        expected: injectedTest.expected ?? '',
        actual: '',
      },
    ]);
    setActiveTestId(newId);
    setActiveTab('code');
  }

  const stressKit = useMemo(
    () => generateStressKit(genConfig, problemCode),
    [genConfig, problemCode]
  );

  const handleAddTest = (input = '', expected = '', customName = '') => {
    const newId = `tc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTestCases((prev) => [
      ...prev,
      {
        id: newId,
        name: customName || `Test #${prev.length + 1}`,
        input,
        expected,
        actual: '',
      },
    ]);
    setActiveTestId(newId);
  };

  const handleUpdateTest = (id, patch) => {
    setTestCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)));
  };

  const handleDeleteTest = (id) => {
    setTestCases((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((tc) => tc.id !== id);
      if (activeTestId === id) {
        setActiveTestId(next[0]?.id || '');
      }
      return next;
    });
  };

  const handleInjectGenerated = (inputText, label) => {
    handleAddTest(inputText, '', label);
    setActiveTab('code');
  };

  const cleanCode = String(problemCode || 'TASK').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'TASK';

  const handlePrepareSubtasks = () => materializeSubtasks(subtasks, samples, genConfig);

  const handleDownloadSubtaskZip = (compareMode = 'tokens') => {
    const materialized = handlePrepareSubtasks();
    const entries = buildSubtaskZipEntries({
      problemCode: cleanCode,
      compareMode: typeof compareMode === 'string' ? compareMode : 'tokens',
      subtasks: materialized,
      genConfig,
      mainCpp: code,
      bruteCpp: bruteCode,
      checkerCpp: checkerCode,
    });
    downloadZipFile(`${cleanCode}_subtask_pack.zip`, entries);
  };

  const handleDownloadStressZip = () => {
    downloadZipFile(`${cleanCode}_stress_kit.zip`, [
      { name: 'sol.cpp', content: code || '// Đặt lời giải tối ưu của bạn vào đây\n' },
      { name: 'gen.cpp', content: stressKit.genCpp },
      { name: 'brute.cpp', content: stressKit.bruteCpp },
      { name: 'stress.ps1', content: stressKit.stressPs1 },
      { name: 'stress.sh', content: stressKit.stressSh },
    ]);
  };

  const tabs = [
    { id: 'code', label: 'Code & Chấm Test', icon: Code2 },
    { id: 'generator', label: 'Sinh Test Mạnh', icon: FlaskConical },
    { id: 'stress', label: 'Stress Kit C++17', icon: Terminal },
  ];

  return (
    <div data-testid="test-studio" className="space-y-3">
      {/* Studio Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Không gian Code và Sinh Test"
        className="algo-scroll flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-[#30363D] dark:bg-[#0D1117]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#161B22] dark:text-[#58A6FF]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'code' && (
        <div className="space-y-3">
          <CodeEditorPanel
            draftKey={draftKey}
            problemCode={problemCode}
            code={code}
            onChangeCode={setCode}
            bruteCode={bruteCode}
            onChangeBruteCode={setBruteCode}
            checkerCode={checkerCode}
            onChangeCheckerCode={setCheckerCode}
          />
          <TestRunnerPanel
            code={code}
            bruteCode={bruteCode}
            checkerCode={checkerCode}
            problemCode={problemCode}
            testCases={testCases}
            activeTestId={activeTestId}
            onSelectTestId={setActiveTestId}
            onAddTest={() => handleAddTest()}
            onUpdateTest={handleUpdateTest}
            onDeleteTest={handleDeleteTest}
            onOpenSettings={onOpenSettings}
            onPrepareSubtasks={handlePrepareSubtasks}
            onDownloadSubtaskZip={handleDownloadSubtaskZip}
          />
        </div>
      )}

      {activeTab === 'generator' && (
        <TestGeneratorPanel
          config={genConfig}
          onChangeConfig={setGenConfig}
          statementMd={statementMd}
          sampleInput={samples?.[0]?.input ?? samples?.[0]?.in ?? ''}
          problemCode={problemCode}
          onInjectInput={handleInjectGenerated}
          subtasks={subtasks}
          onChangeSubtasks={setSubtasks}
          onResetSubtasks={() => setSubtasks(buildAutoSubtasks(statementMd, samples, genConfig))}
          onDownloadSubtaskZip={() => handleDownloadSubtaskZip('tokens')}
        />
      )}

      {activeTab === 'stress' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-[#30363D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#E6EDF3]">
                Bộ Stress-Test Themis / OI cho {cleanCode}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#8B949E]">
                Tự động sinh khớp preset <span className="font-mono font-semibold">{genConfig.preset}</span> (N ≤ {genConfig.n}). Tự dừng tại counterexample đầu tiên và lưu vào <code className="font-mono">hack.inp</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadStressZip}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-blue-500"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Tải trọn bộ Stress Kit (.zip)</span>
            </button>
          </div>

          <CopyableCodeBlock codeText={stressKit.genCpp} language="cpp" title="gen.cpp (mt19937_64)" />
          <CopyableCodeBlock codeText={stressKit.bruteCpp} language="cpp" title="brute.cpp (Vét cạn chuẩn)" />
          <CopyableCodeBlock codeText={stressKit.stressPs1} language="text" title="stress.ps1 (Windows PowerShell)" />
          <CopyableCodeBlock codeText={stressKit.stressSh} language="text" title="stress.sh (Linux / macOS)" />
        </div>
      )}
    </div>
  );
}
