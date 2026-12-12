import { ArrowRight, Play, Shuffle, Square, Volume2 } from 'lucide-react';
import { StepTelemetry } from '../audio/musicEngine';
import {
  ARTICULATION_OPTIONS,
  DYNAMIC_CHANGE_OPTIONS,
  DYNAMICS_OPTIONS,
  ELEMENT_META,
  TEMPO_PRESETS,
  TIMBRE_OPTIONS,
  TONALITY_OPTIONS,
} from '../data/musicCurriculum';
import { ElementId, ScoreConfig } from '../types/music';
import { ElementVisualizer } from './ElementVisualizer';

interface ElementLabViewProps {
  activeElement: ElementId;
  onSelectElement: (id: ElementId) => void;
  config: ScoreConfig;
  onChangeConfig: (next: ScoreConfig) => void;
  isPlaying: boolean;
  onPlayCurrent: () => void;
  onStop: () => void;
  onPlayContrast: (contrastConfig: ScoreConfig) => void;
  onGoToStudio: () => void;
  telemetry: StepTelemetry | null;
}

export function ElementLabView({
  activeElement,
  onSelectElement,
  config,
  onChangeConfig,
  isPlaying,
  onPlayCurrent,
  onStop,
  onPlayContrast,
  onGoToStudio,
  telemetry,
}: ElementLabViewProps) {
  const meta =
    ELEMENT_META.find((e) => e.id === activeElement) ?? ELEMENT_META[0];

  const handleContrastDemo = () => {
    const base = { ...config };
    if (activeElement === 'tempo') {
      base.bpm = config.bpm >= 115 ? 54 : 156;
    } else if (activeElement === 'dynamics') {
      base.dynamics =
        config.dynamics === 'ff' || config.dynamics === 'f' ? 'pp' : 'ff';
    } else if (activeElement === 'dynamicChange') {
      base.dynamicChange =
        config.dynamicChange === 'crescendo' ? 'decrescendo' : 'crescendo';
    } else if (activeElement === 'tonality') {
      base.tonality = config.tonality === 'major' ? 'diminished' : 'major';
    } else if (activeElement === 'timbre') {
      base.timbre = config.timbre === 'brass' ? 'woodwind' : 'brass';
    } else if (activeElement === 'articulation') {
      base.articulation =
        config.articulation === 'sustain' ? 'ostinato' : 'sustain';
    }
    onPlayContrast(base);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Intro Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500">
            수행평가 직전 핵심 정리 · 6대 음악 요소
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            소리 요소를 하나씩 조절하며 장면 분위기의 변화를 직접 들어보세요
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToStudio}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 md:self-auto"
        >
          <span>실전 장면 매칭으로 이동</span>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </button>
      </div>

      {/* 6-Element Segmented Selector */}
      <div
        role="tablist"
        aria-label="음악의 6대 요소 선택"
        className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5 sm:grid-cols-3 lg:grid-cols-6"
      >
        {ELEMENT_META.map((item) => {
          const selected = item.id === activeElement;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectElement(item.id)}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                selected
                  ? 'bg-white text-indigo-700 font-semibold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="font-mono-tabular text-xs text-slate-400">
                {item.index}
              </span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Sandbox Layout (65% Interactive Stage / 35% Control & Concept Deck) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Zone: Interactive Stage (7 cols ~ 60-65%) */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-indigo-700">
                {meta.index}. {meta.english}
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                {meta.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {meta.summary}
              </p>
            </div>
          </div>

          {/* Element-specific Real-time Visualizer */}
          <ElementVisualizer
            activeElement={activeElement}
            config={config}
            telemetry={telemetry}
            isPlaying={isPlaying}
          />

          {/* 16-Step Phrase Progress Bar */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>2마디 악구 진행 (16단계)</span>
              <span className="font-mono-tabular">
                {isPlaying && telemetry
                  ? `${telemetry.step + 1} / 16`
                  : '대기 중'}
              </span>
            </div>
            <div className="grid grid-cols-16 gap-1">
              {Array.from({ length: 16 }).map((_, idx) => {
                const isActive = isPlaying && telemetry?.step === idx;
                const isBarStart = idx === 0 || idx === 8;
                return (
                  <div
                    key={idx}
                    className={`h-2 rounded-sm transition-colors ${
                      isActive
                        ? 'bg-indigo-600'
                        : isBarStart
                        ? 'bg-slate-300'
                        : 'bg-slate-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Stage Quick Transport & Contrast Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            {isPlaying ? (
              <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>재생 멈추기</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlayCurrent}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-indigo-700 transition-colors"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>현재 설정으로 듣기</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleContrastDemo}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors"
            >
              <Shuffle className="h-3.5 w-3.5 text-indigo-600" />
              <span>정반대 설정으로 비교 듣기</span>
            </button>
          </div>
        </div>

        {/* Right Zone: Control & Concept Deck (5 cols ~ 35-40%) */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              {meta.title} 조절 패널
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Volume2 className="h-3.5 w-3.5" />
              <span>조작 시 즉시 반영</span>
            </span>
          </div>

          {/* Element Controls */}
          <div className="space-y-4">
            {activeElement === 'tempo' && (
              <>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <label htmlFor="bpm-slider" className="font-medium text-slate-700">
                      빠르기 수치 (BPM)
                    </label>
                    <span className="font-mono-tabular font-semibold text-indigo-700">
                      {config.bpm} BPM
                    </span>
                  </div>
                  <input
                    id="bpm-slider"
                    type="range"
                    min={40}
                    max={180}
                    step={2}
                    value={config.bpm}
                    onChange={(e) =>
                      onChangeConfig({ ...config, bpm: Number(e.target.value) })
                    }
                    className="studio-slider w-full"
                  />
                </div>
                <div className="space-y-2">
                  {TEMPO_PRESETS.map((preset) => {
                    const isClose = Math.abs(config.bpm - preset.bpm) <= 8;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({ ...config, bpm: preset.bpm })
                        }
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          isClose
                            ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold">
                            {preset.term}{' '}
                            <span className="font-normal text-slate-500">
                              · {preset.korean}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {preset.sceneFit}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-indigo-700 shrink-0 ml-2">
                          {preset.bpm}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {activeElement === 'dynamics' && (
              <div className="space-y-2">
                {DYNAMICS_OPTIONS.map((opt) => {
                  const selected = config.dynamics === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, dynamics: opt.id })
                      }
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">
                          {opt.term}{' '}
                          <span className="font-normal text-slate-500">
                            · {opt.korean}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {opt.sceneEffect}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-xs font-medium text-slate-500 shrink-0 ml-2">
                        {opt.dbLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeElement === 'dynamicChange' && (
              <div className="space-y-2">
                {DYNAMIC_CHANGE_OPTIONS.map((opt) => {
                  const selected = config.dynamicChange === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, dynamicChange: opt.id })
                      }
                      className={`flex w-full items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">
                          {opt.term}{' '}
                          <span className="font-normal text-slate-500">
                            · {opt.korean}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {opt.sceneEffect}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-sm font-bold text-indigo-700 shrink-0">
                        {opt.symbol}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeElement === 'tonality' && (
              <div className="space-y-2.5">
                {TONALITY_OPTIONS.map((opt) => {
                  const selected = config.tonality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, tonality: opt.id })
                      }
                      className={`w-full rounded-lg border px-3.5 py-3 text-left transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{opt.name}</span>
                        <span className="text-xs text-slate-500">
                          {opt.scaleLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {opt.sceneEffect}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {activeElement === 'timbre' && (
              <div className="space-y-2">
                {TIMBRE_OPTIONS.map((opt) => {
                  const selected = config.timbre === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, timbre: opt.id })
                      }
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{opt.name}</span>
                        <span className="text-xs text-slate-500">
                          {opt.family}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {opt.sceneEffect}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeElement === 'articulation' && (
              <div className="space-y-2">
                {ARTICULATION_OPTIONS.map((opt) => {
                  const selected = config.articulation === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeConfig({ ...config, articulation: opt.id })
                      }
                      className={`flex w-full items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">
                          {opt.term}{' '}
                          <span className="font-normal text-slate-500">
                            · {opt.korean}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {opt.sceneEffect}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-sm font-bold text-indigo-700 shrink-0">
                        {opt.symbol}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pre-Assessment Tip Callout (Hairline divider, no nested card border) */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="text-xs font-semibold text-indigo-700">
              수행평가 직전 적용 팁
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {meta.assessmentTip}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
