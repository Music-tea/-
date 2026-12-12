import { useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Film,
  Play,
  Sparkles,
  Square,
  TriangleAlert,
} from 'lucide-react';
import { StepTelemetry } from '../audio/musicEngine';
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
  ScoreConfig,
  TimbreType,
  TonalityType,
} from '../types/music';

interface SceneStudioViewProps {
  selectedSceneId: string;
  onSelectScene: (sceneId: string) => void;
  config: ScoreConfig;
  onChangeConfig: (next: ScoreConfig) => void;
  isPlaying: boolean;
  onPlay: (overrideConfig?: ScoreConfig) => void;
  onStop: () => void;
  onSaveToMemo: (sceneId: string, config: ScoreConfig) => void;
  telemetry: StepTelemetry | null;
}

export function SceneStudioView({
  selectedSceneId,
  onSelectScene,
  config,
  onChangeConfig,
  isPlaying,
  onPlay,
  onStop,
  onSaveToMemo,
  telemetry,
}: SceneStudioViewProps) {
  const [presetMode, setPresetMode] = useState<'custom' | 'recommended' | 'mismatch'>(
    'custom'
  );
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const activeScene =
    SCENES.find((s) => s.id === selectedSceneId) ?? SCENES[0];

  const handleApplyRecommended = () => {
    setPresetMode('recommended');
    onChangeConfig(activeScene.recommendedConfig);
    onPlay(activeScene.recommendedConfig);
  };

  const handleApplyMismatch = () => {
    setPresetMode('mismatch');
    onChangeConfig(activeScene.mismatchConfig);
    onPlay(activeScene.mismatchConfig);
  };

  const handleManualChange = (partial: Partial<ScoreConfig>) => {
    setPresetMode('custom');
    onChangeConfig({ ...config, ...partial });
  };

  const handleSave = () => {
    onSaveToMemo(activeScene.id, config);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const currentPulseScale =
    isPlaying && telemetry
      ? 1 + telemetry.energy * 0.012
      : 1;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 border-b border-slate-200 pb-6">
        <div className="text-xs font-medium text-slate-500">
          실전 감각 익히기 · 6대 요소 통합 조합
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
          장면을 보면서 음악 요소 6가지를 직접 조합해 입혀보세요
        </h1>
      </div>

      {/* Scene Switcher */}
      <div
        role="tablist"
        aria-label="연습 장면 선택"
        className="mb-6 grid grid-cols-1 gap-2 rounded-xl bg-slate-100 p-1.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {SCENES.map((scene) => {
          const isSelected = scene.id === activeScene.id;
          return (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onSelectScene(scene.id);
                setPresetMode('custom');
              }}
              className={`rounded-lg px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="text-[11px] font-medium text-indigo-700 truncate">
                {scene.subtitle}
              </div>
              <div className="mt-0.5 text-sm font-semibold truncate">
                {scene.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Split Studio Layout: Left Scene Viewport (7 cols) / Right 6-Element Mixer (5 cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Cinema Viewport + Contrast Experiment */}
        <div className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            <div className="relative aspect-video w-full overflow-hidden">
              {!brokenImages[activeScene.id] ? (
                <img
                  src={activeScene.imagePath}
                  alt={activeScene.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({
                      ...prev,
                      [activeScene.id]: true,
                    }))
                  }
                  className="h-full w-full object-cover transition-transform duration-150"
                  style={{ transform: `scale(${currentPulseScale})` }}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-6 text-slate-300">
                  <Film className="mb-2 h-8 w-8 text-slate-400" />
                  <span className="text-sm font-medium">{activeScene.title}</span>
                </div>
              )}

              {/* Measured Scrim Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="text-xs font-medium text-indigo-200">
                  {activeScene.subtitle}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                  {activeScene.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-200">
                  {activeScene.situation}
                </p>
              </div>
            </div>

            {/* Live Timeline & Transport Strip */}
            <div className="border-t border-slate-800 bg-slate-950 px-5 py-3.5 text-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {isPlaying ? (
                    <button
                      type="button"
                      onClick={onStop}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0 hover:bg-slate-100 transition-colors"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      <span>음악 정지</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPlay()}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-indigo-500 transition-colors"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>장면과 함께 재생</span>
                    </button>
                  )}
                  <span className="font-mono-tabular text-xs text-slate-400">
                    {config.bpm} BPM · {config.dynamics} · {config.tonality}
                  </span>
                </div>
                <span className="font-mono-tabular text-xs text-slate-400">
                  {isPlaying && telemetry
                    ? `Step ${telemetry.step + 1} / 16`
                    : '재생 대기'}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-16 gap-1">
                {Array.from({ length: 16 }).map((_, idx) => {
                  const active = isPlaying && telemetry?.step === idx;
                  return (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-sm transition-colors ${
                        active ? 'bg-amber-400' : 'bg-slate-800'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* One-Click Contrast Lab */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  어울리는 배합 vs 정반대 배합 비교 실험
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  두 버튼을 번갈아 눌러 음악 요소가 장면의 의미를 어떻게 뒤바꾸는지 확인하세요.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleApplyRecommended}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    presetMode === 'recommended'
                      ? 'bg-indigo-600 text-white'
                      : 'border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>추천 배합 들어보기</span>
                </button>
                <button
                  type="button"
                  onClick={handleApplyMismatch}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    presetMode === 'mismatch'
                      ? 'bg-amber-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <TriangleAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span>정반대 분위기 실험</span>
                </button>
              </div>
            </div>

            {presetMode !== 'custom' && (
              <div className="mt-4 border-t border-slate-100 pt-3.5 text-sm leading-relaxed text-slate-700">
                <span className="font-semibold text-slate-900">
                  {presetMode === 'recommended'
                    ? '추천 배합 해설: '
                    : '정반대 실험 해설: '}
                </span>
                {presetMode === 'recommended'
                  ? activeScene.recommendedReason
                  : activeScene.mismatchReason}
              </div>
            )}
          </div>
        </div>

        {/* Right: 6-Element Unified Mixer */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h3 className="text-base font-bold text-slate-900">
              6대 음악 요소 실시간 믹서
            </h3>
            <span className="text-xs text-slate-500">즉시 소리 반영</span>
          </div>

          <div className="space-y-5">
            {/* 1. Tempo */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                <label htmlFor="studio-bpm" className="text-slate-700">
                  01. 빠르기 (Tempo)
                </label>
                <span className="font-mono-tabular font-semibold text-indigo-700">
                  {config.bpm} BPM
                </span>
              </div>
              <input
                id="studio-bpm"
                type="range"
                min={40}
                max={180}
                step={2}
                value={config.bpm}
                onChange={(e) =>
                  handleManualChange({ bpm: Number(e.target.value) })
                }
                className="studio-slider w-full"
              />
            </div>

            {/* 2. Dynamics */}
            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700">
                02. 셈여림 (Dynamics)
              </div>
              <div className="grid grid-cols-6 gap-1">
                {DYNAMICS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      handleManualChange({
                        dynamics: opt.id as DynamicsLevel,
                      })
                    }
                    className={`rounded-md py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      config.dynamics === opt.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {opt.id}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Dynamic Changes */}
            <div>
              <label
                htmlFor="studio-dyn-change"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                03. 셈여림의 변화 (Dynamic Changes)
              </label>
              <select
                id="studio-dyn-change"
                value={config.dynamicChange}
                onChange={(e) =>
                  handleManualChange({
                    dynamicChange: e.target.value as DynamicChangeType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {DYNAMIC_CHANGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.symbol} {opt.term} ({opt.korean})
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Tonality */}
            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700">
                04. 조성 (Tonality)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {TONALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      handleManualChange({
                        tonality: opt.id as TonalityType,
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      config.tonality === opt.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Timbre */}
            <div>
              <label
                htmlFor="studio-timbre"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                05. 악기의 음색 (Timbre)
              </label>
              <select
                id="studio-timbre"
                value={config.timbre}
                onChange={(e) =>
                  handleManualChange({
                    timbre: e.target.value as TimbreType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {TIMBRE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} ({opt.family})
                  </option>
                ))}
              </select>
            </div>

            {/* 6. Articulation */}
            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700">
                06. 주법 (Articulation)
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {ARTICULATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      handleManualChange({
                        articulation: opt.id as ArticulationType,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                      config.articulation === opt.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.term.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Save to Scoring Memo */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleSave}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>설계 메모에 저장되었습니다</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  <span>이 배합을 설계 메모에 담기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
