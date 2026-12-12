import { useState } from 'react';
import { Check, Copy, Play, Printer, RotateCcw, Sparkles, Square } from 'lucide-react';
import {
  ARTICULATION_OPTIONS,
  DYNAMIC_CHANGE_OPTIONS,
  DYNAMICS_OPTIONS,
  SCENES,
  TIMBRE_OPTIONS,
  TONALITY_OPTIONS,
} from '../data/musicCurriculum';
import {
  ArticulationType,
  DynamicChangeType,
  DynamicsLevel,
  ScoringMemo,
  TimbreType,
  TonalityType,
} from '../types/music';
import { SheetsSubmissionPanel } from './SheetsSubmissionPanel';

interface MemoViewProps {
  memo: ScoringMemo;
  onChangeMemo: (next: ScoringMemo) => void;
  onResetMemo: () => void;
  isPlaying: boolean;
  onPlayMemoConfig: () => void;
  onStopAudio: () => void;
}

export function MemoView({
  memo,
  onChangeMemo,
  onResetMemo,
  isPlaying,
  onPlayMemoConfig,
  onStopAudio,
}: MemoViewProps) {
  const [copied, setCopied] = useState(false);

  const selectedScene =
    SCENES.find((s) => s.id === memo.selectedSceneId) ?? SCENES[0];

  const getSummaryText = () => {
    const dynChangeLabel =
      DYNAMIC_CHANGE_OPTIONS.find((d) => d.id === memo.config.dynamicChange)
        ?.term ?? memo.config.dynamicChange;
    const tonalityLabel =
      TONALITY_OPTIONS.find((t) => t.id === memo.config.tonality)?.name ??
      memo.config.tonality;
    const timbreLabel =
      TIMBRE_OPTIONS.find((t) => t.id === memo.config.timbre)?.name ??
      memo.config.timbre;
    const articulationLabel =
      ARTICULATION_OPTIONS.find((a) => a.id === memo.config.articulation)
        ?.term ?? memo.config.articulation;

    return [
      `[수행평가 장면 음악 설계 메모]`,
      `작성자: ${memo.studentName || '미입력'}`,
      `선택 장면: ${selectedScene.title}${
        memo.customSceneNote ? ` (${memo.customSceneNote})` : ''
      }`,
      `1. 빠르기: ${memo.config.bpm} BPM — ${memo.rationale.tempo || '이유 미작성'}`,
      `2. 셈여림: ${memo.config.dynamics} — ${memo.rationale.dynamics || '이유 미작성'}`,
      `3. 셈여림의 변화: ${dynChangeLabel} — ${memo.rationale.dynamicChange || '이유 미작성'}`,
      `4. 조성: ${tonalityLabel} — ${memo.rationale.tonality || '이유 미작성'}`,
      `5. 악기의 음색: ${timbreLabel} — ${memo.rationale.timbre || '이유 미작성'}`,
      `6. 주법: ${articulationLabel} — ${memo.rationale.articulation || '이유 미작성'}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getSummaryText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleFillSample = () => {
    const sampleScene = SCENES[1]; // 비 내리는 밤 골목의 추격전
    onChangeMemo({
      ...memo,
      studentName: memo.studentName.trim() || '20301 예시학생',
      selectedSceneId: sampleScene.id,
      customSceneNote: '어두운 골목을 달리는 30초 추격 장면',
      config: { ...sampleScene.recommendedConfig },
      rationale: {
        tempo: '숨 막히는 추격 속도와 심장 박동을 살리기 위해 148 BPM으로 빠르게 설정',
        dynamics: '추격의 긴박한 에너지를 전달하기 위해 f(세게)로 설정',
        dynamicChange: '추격자가 점점 가까워지는 느낌을 주기 위해 크레셴도(<) 적용',
        tonality: '불안하고 위태로운 서스펜스를 위해 감화음·반음계 선택',
        timbre: '발걸음과 긴박한 타격감을 강조하기 위해 팀파니·타악기 선택',
        articulation: '멈추지 않고 몰아치는 추진력을 위해 오스티나토 반복 음형 사용',
      },
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500">
            수행평가 발표·제출 준비 · 자동 저장
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            내가 입힐 음악 요소 6가지와 선택 이유를 정리해 보세요
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {isPlaying ? (
            <button
              type="button"
              onClick={onStopAudio}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-slate-800"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>미리듣기 정지</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayMemoConfig}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-indigo-700"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>설계한 배합 듣기</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>복사 완료</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>텍스트 복사</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>인쇄</span>
          </button>
          <button
            type="button"
            onClick={handleFillSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 whitespace-nowrap shrink-0 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>시험용 예시 채우기</span>
          </button>
          <button
            type="button"
            onClick={onResetMemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>초기화</span>
          </button>
        </div>
      </div>

      {/* Form Sheet */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 border-b border-slate-200 pb-6 sm:grid-cols-3">
          <div>
            <label
              htmlFor="memo-student"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              학번 / 이름
            </label>
            <input
              id="memo-student"
              type="text"
              placeholder="예: 20315 김민수"
              value={memo.studentName}
              onChange={(e) =>
                onChangeMemo({ ...memo, studentName: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>

          <div>
            <label
              htmlFor="memo-scene"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              대상 장면 선택
            </label>
            <select
              id="memo-scene"
              value={memo.selectedSceneId}
              onChange={(e) =>
                onChangeMemo({ ...memo, selectedSceneId: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {SCENES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="memo-custom-scene"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              수행평가 실제 장면 메모 (선택)
            </label>
            <input
              id="memo-custom-scene"
              type="text"
              placeholder="예: 주인공이 편지를 읽는 30초 장면"
              value={memo.customSceneNote}
              onChange={(e) =>
                onChangeMemo({ ...memo, customSceneNote: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            />
          </div>
        </div>

        {/* 6 Element Rows */}
        <div className="divide-y divide-slate-200">
          {/* 1. Tempo */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <div className="text-xs font-medium text-indigo-700">01 · 빠르기</div>
              <div className="mt-1.5 flex items-center gap-3">
                <input
                  type="range"
                  min={40}
                  max={180}
                  step={2}
                  value={memo.config.bpm}
                  onChange={(e) =>
                    onChangeMemo({
                      ...memo,
                      config: { ...memo.config, bpm: Number(e.target.value) },
                    })
                  }
                  className="studio-slider flex-1"
                  aria-label="설계 메모 빠르기 BPM"
                />
                <span className="font-mono-tabular text-sm font-semibold text-slate-900 w-20 text-right">
                  {memo.config.bpm} BPM
                </span>
              </div>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="왜 이 빠르기를 선택했나요? (예: 인물의 급박한 발걸음을 표현하기 위해 152 BPM으로 설정)"
                value={memo.rationale.tempo}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: { ...memo.rationale, tempo: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          {/* 2. Dynamics */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <label
                htmlFor="memo-dyn"
                className="block text-xs font-medium text-indigo-700"
              >
                02 · 셈여림
              </label>
              <select
                id="memo-dyn"
                value={memo.config.dynamics}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    config: {
                      ...memo.config,
                      dynamics: e.target.value as DynamicsLevel,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {DYNAMICS_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.term} ({d.korean})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="왜 이 셈여림을 선택했나요? (예: 새벽 숲의 고요함을 위해 p로 여리게 유지)"
                value={memo.rationale.dynamics}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: { ...memo.rationale, dynamics: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          {/* 3. Dynamic Change */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <label
                htmlFor="memo-dyn-change"
                className="block text-xs font-medium text-indigo-700"
              >
                03 · 셈여림의 변화
              </label>
              <select
                id="memo-dyn-change"
                value={memo.config.dynamicChange}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    config: {
                      ...memo.config,
                      dynamicChange: e.target.value as DynamicChangeType,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {DYNAMIC_CHANGE_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.symbol} {d.term}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="어느 지점에서 셈여림이 변하나요? (예: 햇빛이 퍼지는 중반부터 크레셴도로 고조)"
                value={memo.rationale.dynamicChange}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: {
                      ...memo.rationale,
                      dynamicChange: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          {/* 4. Tonality */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <label
                htmlFor="memo-tonality"
                className="block text-xs font-medium text-indigo-700"
              >
                04 · 조성
              </label>
              <select
                id="memo-tonality"
                value={memo.config.tonality}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    config: {
                      ...memo.config,
                      tonality: e.target.value as TonalityType,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {TONALITY_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="이 조성이 장면의 어떤 정서와 맞나요? (예: 이별의 쓸쓸함을 담기 위해 단조 선택)"
                value={memo.rationale.tonality}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: { ...memo.rationale, tonality: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          {/* 5. Timbre */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <label
                htmlFor="memo-timbre"
                className="block text-xs font-medium text-indigo-700"
              >
                05 · 악기의 음색
              </label>
              <select
                id="memo-timbre"
                value={memo.config.timbre}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    config: {
                      ...memo.config,
                      timbre: e.target.value as TimbreType,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {TIMBRE_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.family})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="왜 이 악기를 골랐나요? (예: 자연 속 맑은 빛을 표현하기 위해 플루트 음색 선택)"
                value={memo.rationale.timbre}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: { ...memo.rationale, timbre: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>

          {/* 6. Articulation */}
          <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <label
                htmlFor="memo-articulation"
                className="block text-xs font-medium text-indigo-700"
              >
                06 · 주법
              </label>
              <select
                id="memo-articulation"
                value={memo.config.articulation}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    config: {
                      ...memo.config,
                      articulation: e.target.value as ArticulationType,
                    },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {ARTICULATION_OPTIONS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.term}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-8">
              <input
                type="text"
                placeholder="이 주법으로 어떤 움직임·느낌을 살리나요? (예: 부드러운 바람결을 위해 레가토로 연결)"
                value={memo.rationale.articulation}
                onChange={(e) =>
                  onChangeMemo({
                    ...memo,
                    rationale: {
                      ...memo.rationale,
                      articulation: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            </div>
          </div>
        </div>
      </div>

      <SheetsSubmissionPanel memo={memo} />
    </section>
  );
}
