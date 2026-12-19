import { useState } from 'react';
import { Code2, FlaskConical } from 'lucide-react';
import {
  buildAutoSubtasks,
  buildTaskSpec,
  downloadTaskJson,
} from '../../utils/subtaskBuilder';
import { createDefaultGeneratorConfig } from '../../utils/testGenerator';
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
  problemArchetype = '',
  statementMd = '',
  samples = [],
  injectedTest = null,
  onOpenSettings,
  onOpenLesson,
}) {
  const [activeTab, setActiveTab] = useState('code'); // 'code' | 'subtasks'
  const [sourceMode, setSourceMode] = useState('inline'); // 'inline' | 'local_file'
  const [code, setCode] = useState('');
  const [bruteCode, setBruteCode] = useState('');
  const [checkerCode, setCheckerCode] = useState('');
  const [ioMode, setIoMode] = useState({ mode: 'stdio', fileName: '' });
  const [testCases, setTestCases] = useState(() => createInitialTests(samples));
  const [activeTestId, setActiveTestId] = useState(
    () => createInitialTests(samples)[0]?.id || 'custom-1'
  );
  const [genConfig, setGenConfig] = useState(() => createDefaultGeneratorConfig());
  const [subtasks, setSubtasks] = useState(() =>
    buildAutoSubtasks(statementMd, samples, createDefaultGeneratorConfig())
  );
  const [prevProblemSig, setPrevProblemSig] = useState(
    () => `${draftKey}::${samples?.length || 0}`
  );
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

  const handleBuildTaskSpec = (compareMode = 'tokens') =>
    buildTaskSpec({
      problemId: problemCode,
      subtasks,
      samples,
      genConfig,
      bruteCpp: bruteCode,
      checkerCpp: checkerCode,
      comparator: typeof compareMode === 'string' ? compareMode : 'tokens',
      ioMode,
    });

  const handleDownloadTaskJson = (compareMode = 'tokens') => {
    downloadTaskJson(handleBuildTaskSpec(compareMode));
  };

  const tabs = [
    { id: 'code', label: 'Chấm Subtask & Coach', icon: Code2 },
    { id: 'subtasks', label: 'Cấu hình Subtask & gen.cpp', icon: FlaskConical },
  ];

  return (
    <div data-testid="test-studio" className="space-y-3">
      {/* Studio Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Không gian Code và Chấm Subtask"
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
          {sourceMode === 'inline' && (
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
          )}
          <TestRunnerPanel
            code={code}
            problemCode={problemCode}
            problemArchetype={problemArchetype}
            testCases={testCases}
            activeTestId={activeTestId}
            onSelectTestId={setActiveTestId}
            onAddTest={() => handleAddTest()}
            onUpdateTest={handleUpdateTest}
            onDeleteTest={handleDeleteTest}
            onOpenSettings={onOpenSettings}
            onOpenLesson={onOpenLesson}
            onBuildTaskSpec={handleBuildTaskSpec}
            onDownloadTaskJson={handleDownloadTaskJson}
            ioMode={ioMode}
            onChangeIoMode={setIoMode}
            sourceMode={sourceMode}
            onChangeSourceMode={setSourceMode}
          />
        </div>
      )}

      {activeTab === 'subtasks' && (
        <TestGeneratorPanel
          config={genConfig}
          onChangeConfig={setGenConfig}
          statementMd={statementMd}
          sampleInput={samples?.[0]?.input ?? samples?.[0]?.in ?? ''}
          problemCode={problemCode}
          subtasks={subtasks}
          onChangeSubtasks={setSubtasks}
          onResetSubtasks={() => setSubtasks(buildAutoSubtasks(statementMd, samples, genConfig))}
          onDownloadTaskJson={() => handleDownloadTaskJson('tokens')}
          ioMode={ioMode}
          onChangeIoMode={setIoMode}
        />
      )}
    </div>
  );
}
