import { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import MathMarkdown from './MathMarkdown';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function ThemisQuiz({ questions = [], savedAnswers, onAnswersChange }) {
  const [quizState, setQuizState] = useState(() => ({
    questionsRef: questions,
    answers: savedAnswers && typeof savedAnswers === 'object' ? savedAnswers : {},
  }));
  const answers =
    quizState.questionsRef === questions
      ? quizState.answers
      : savedAnswers && typeof savedAnswers === 'object'
        ? savedAnswers
        : {};

  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <div className="rounded-[16px] border-[1.5px] border-dashed border-white/[0.14] bg-[#0F172A]/70 p-6 text-center text-sm text-slate-400">
        Chưa có câu hỏi trắc nghiệm Bẫy Themis cho bài học này.
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce((acc, q, idx) => {
    if (answers[idx] !== undefined && answers[idx] === q.correctIndex) {
      return acc + 1;
    }
    return acc;
  }, 0);

  const handleSelect = (qIndex, optIndex) => {
    if (answers[qIndex] !== undefined) return;
    const nextAnswers = { ...answers, [qIndex]: optIndex };
    setQuizState({
      questionsRef: questions,
      answers: nextAnswers,
    });
    onAnswersChange?.(nextAnswers);
  };

  const handleReset = () => {
    setQuizState({ questionsRef: questions, answers: {} });
    onAnswersChange?.({});
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-[1.5px] border-white/[0.08] bg-[#0F172A]/70 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-rose-600" />
          <div>
            <p className="text-sm font-bold text-slate-100">
              Trắc nghiệm Bẫy Themis ({questions.length} câu)
            </p>
            <p className="text-xs text-slate-400">
              Đã trả lời {answeredCount}/{questions.length} · Đúng{' '}
              <span className="font-semibold text-[#22C55E]">{correctCount}</span> câu
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={answeredCount === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-white/[0.08] bg-[#192134] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/[0.14] hover:bg-[#10242E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Làm lại Quiz</span>
        </button>
      </div>

      {questions.map((item, qIndex) => {
        const selectedIndex = answers[qIndex];
        const isLocked = selectedIndex !== undefined;
        const isCorrect = isLocked && selectedIndex === item.correctIndex;

        return (
          <div
            key={qIndex}
            className="rounded-[16px] border-[1.5px] border-white/[0.08] bg-[#192134] p-5 shadow-xs"
          >
            <div className="mb-4 flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-bold text-white">
                {qIndex + 1}
              </span>
              <h4 className="pt-0.5 text-base font-semibold leading-snug text-white">
                <MathMarkdown content={item.question} inline className="text-base font-semibold leading-snug text-white" />
              </h4>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(item.options || []).map((optionText, optIndex) => {
                const label = OPTION_LABELS[optIndex] || String.fromCharCode(65 + optIndex);
                const isThisSelected = selectedIndex === optIndex;
                const isThisCorrect = optIndex === item.correctIndex;

                let buttonStyle =
                  'border-white/[0.08] bg-[#192134] text-slate-100 hover:border-[#22C55E]/60 hover:bg-[#22C55E]/10';
                let badgeStyle = 'bg-[#10242E] text-slate-200 border-white/[0.08]';

                if (isLocked) {
                  if (isThisCorrect) {
                    buttonStyle =
                      'border-[#22C55E] bg-[#22C55E]/15 text-emerald-100 ring-1 ring-[#22C55E]/40';
                    badgeStyle = 'bg-[#22C55E] text-[#0F172A] border-[#22C55E]';
                  } else if (isThisSelected) {
                    buttonStyle =
                      'border-rose-500 bg-[#DC2626]/20 text-rose-100 ring-1 ring-rose-500/40';
                    badgeStyle = 'bg-rose-600 text-white border-rose-600';
                  } else {
                    buttonStyle = 'border-white/[0.08] bg-[#0F172A]/70 text-slate-400 opacity-75';
                    badgeStyle = 'bg-[#10242E] text-slate-400 border-white/[0.08]';
                  }
                }

                return (
                  <button
                    key={optIndex}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleSelect(qIndex, optIndex)}
                    className={`flex items-start gap-3 rounded-xl border-[1.5px] p-3.5 text-left transition ${buttonStyle} ${
                      isLocked ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${badgeStyle}`}
                    >
                      {label}
                    </span>
                    <span className="flex-1 pt-0.5 text-sm font-medium leading-relaxed">
                      <MathMarkdown content={optionText} inline className="text-sm font-medium leading-relaxed" />
                    </span>
                    {isLocked && isThisCorrect && (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isLocked && isThisSelected && !isThisCorrect && (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {isLocked && (
              <div
                className={`mt-4 rounded-xl border-[1.5px] p-4 text-sm leading-relaxed ${
                  isCorrect
                    ? 'border-[#22C55E]/35 bg-[#22C55E]/15 text-emerald-200'
                    : 'border-[#D97706]/40 bg-[#D97706]/15 text-amber-200'
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 font-bold">
                  <HelpCircle className="h-4 w-4 shrink-0" />
                  <span>
                    {isCorrect ? 'Chính xác! Giải thích chi tiết:' : 'Chưa đúng! Giải thích chi tiết:'}
                  </span>
                </div>
                <div className="text-slate-100">
                  <MathMarkdown
                    content={item.explanation || 'Không có giải thích bổ sung.'}
                    className="text-sm leading-relaxed text-slate-100"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
