import { useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Square,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/musicCurriculum';
import { ScoreConfig } from '../types/music';

interface QuizViewProps {
  playingQuizId: string | null;
  onPlayQuizClip: (quizId: string, config: ScoreConfig) => void;
  onStopAudio: () => void;
}

export function QuizView({
  playingQuizId,
  onPlayQuizClip,
  onStopAudio,
}: QuizViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctOptionId
  ).length;

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleReset = () => {
    onStopAudio();
    setAnswers({});
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Score Summary */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500">
            수행평가 직전 실전 점검 · 6문항 청음 테스트
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            소리를 직접 듣고 어떤 음악 요소가 쓰였는지 맞혀보세요
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">현재 정답 현황</div>
            <div className="font-mono-tabular text-lg font-bold text-slate-900">
              {correctCount} / {QUIZ_QUESTIONS.length} 문항
              <span className="ml-2 text-xs font-normal text-slate-500">
                (응답 {answeredCount})
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>다시 풀기</span>
          </button>
        </div>
      </div>

      {/* Question List */}
      <div className="space-y-6">
        {QUIZ_QUESTIONS.map((q, index) => {
          const selectedId = answers[q.id];
          const isAnswered = Boolean(selectedId);
          const isCorrect = selectedId === q.correctOptionId;
          const isPlayingThis = playingQuizId === q.id;

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-indigo-700">
                    문항 0{index + 1} · {q.elementLabel}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-slate-900 sm:text-lg">
                    {q.prompt}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>힌트: {q.hint}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    isPlayingThis
                      ? onStopAudio()
                      : onPlayQuizClip(q.id, q.audioConfig)
                  }
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isPlayingThis
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isPlayingThis ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>멈추기</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>문제 소리 듣기</span>
                    </>
                  )}
                </button>
              </div>

              {/* Options */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {q.options.map((opt) => {
                  const chosen = selectedId === opt.id;
                  const isRightOption = opt.id === q.correctOptionId;

                  let stateStyle =
                    'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';
                  if (isAnswered) {
                    if (isRightOption) {
                      stateStyle =
                        'border-emerald-600 bg-emerald-50/70 text-emerald-950';
                    } else if (chosen && !isRightOption) {
                      stateStyle = 'border-rose-600 bg-rose-50/70 text-rose-950';
                    } else {
                      stateStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      className={`rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${stateStyle}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold">{opt.label}</span>
                        {isAnswered && isRightOption && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                        {isAnswered && chosen && !isRightOption && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-700" />
                        )}
                      </div>
                      <p className="mt-1 text-xs opacity-80">{opt.detail}</p>
                    </button>
                  );
                })}
              </div>

              {/* Dual-coded Feedback */}
              {isAnswered && (
                <div
                  className={`mt-4 border-t pt-4 text-sm ${
                    isCorrect
                      ? 'border-emerald-200 text-emerald-900'
                      : 'border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span>정답입니다</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-700" />
                        <span>오답입니다 · 해설을 확인해 보세요</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-slate-700 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
