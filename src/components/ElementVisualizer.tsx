import { StepTelemetry } from '../audio/musicEngine';
import {
  ARTICULATION_OPTIONS,
  DYNAMIC_CHANGE_OPTIONS,
  DYNAMICS_OPTIONS,
  TEMPO_PRESETS,
  TIMBRE_OPTIONS,
  TONALITY_OPTIONS,
} from '../data/musicCurriculum';
import { ElementId, ScoreConfig } from '../types/music';

interface ElementVisualizerProps {
  activeElement: ElementId;
  config: ScoreConfig;
  telemetry: StepTelemetry | null;
  isPlaying: boolean;
}

const PIANO_KEYS: {
  midi: number;
  label: string;
  isSharp: boolean;
}[] = [
  { midi: 57, label: '라', isSharp: false },
  { midi: 58, label: '라#', isSharp: true },
  { midi: 59, label: '시', isSharp: false },
  { midi: 60, label: '도', isSharp: false },
  { midi: 61, label: '도#', isSharp: true },
  { midi: 62, label: '레', isSharp: false },
  { midi: 63, label: '미♭', isSharp: true },
  { midi: 64, label: '미', isSharp: false },
  { midi: 65, label: '파', isSharp: false },
  { midi: 66, label: '파#', isSharp: true },
  { midi: 67, label: '솔', isSharp: false },
  { midi: 68, label: '솔#', isSharp: true },
  { midi: 69, label: '라', isSharp: false },
  { midi: 70, label: '시♭', isSharp: true },
  { midi: 71, label: '시', isSharp: false },
  { midi: 72, label: '도', isSharp: false },
  { midi: 74, label: '레', isSharp: false },
];

const SCALE_MIDI_MAP: Record<ScoreConfig['tonality'], number[]> = {
  major: [60, 62, 64, 65, 67, 69, 71, 72, 74],
  minor: [57, 59, 60, 62, 64, 65, 67, 69],
  diminished: [59, 60, 61, 62, 63, 65, 66, 69],
  pentatonic: [60, 62, 64, 67, 69, 72, 74],
};

function getEnvelopeCurvePoints(change: ScoreConfig['dynamicChange']): string {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const x = (i / 15) * 100;
    const t = i / 15;
    let level = 0.5;
    if (change === 'flat') level = 0.52;
    else if (change === 'crescendo') level = 0.14 + t * 0.78;
    else if (change === 'decrescendo') level = 0.9 - t * 0.76;
    else if (change === 'sfz') level = i === 8 ? 0.96 : i === 9 ? 0.62 : 0.25;
    else if (change === 'swell') level = 0.16 + Math.sin(t * Math.PI) * 0.76;
    const y = 100 - level * 84 - 8;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export function ElementVisualizer({
  activeElement,
  config,
  telemetry,
  isPlaying,
}: ElementVisualizerProps) {
  const currentStep = telemetry?.step ?? -1;
  const activeBeat = currentStep >= 0 ? Math.floor(currentStep / 2) % 4 : -1;

  if (activeElement === 'tempo') {
    const beatMs = Math.round(60000 / config.bpm);
    const activePreset =
      TEMPO_PRESETS.reduce((prev, curr) =>
        Math.abs(curr.bpm - config.bpm) < Math.abs(prev.bpm - config.bpm)
          ? curr
          : prev
      ) ?? TEMPO_PRESETS[2];
    const progressPct = ((config.bpm - 40) / (180 - 40)) * 100;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="text-xs font-medium text-slate-500">
              현재 빠르기 · {activePreset.term} ({activePreset.korean})
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono-tabular text-4xl font-semibold tracking-tight text-slate-900">
                {config.bpm}
              </span>
              <span className="font-mono-tabular text-sm font-medium text-slate-500">
                BPM · 1박 간격 {beatMs} ms
              </span>
            </div>
          </div>

          {/* 4-Beat Pulse Monitor */}
          <div className="flex items-center gap-2.5">
            {[0, 1, 2, 3].map((beat) => {
              const isLit = isPlaying && activeBeat === beat;
              return (
                <div
                  key={beat}
                  className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg border transition-transform duration-100 ${
                    isLit
                      ? beat === 0
                        ? 'scale-105 border-indigo-600 bg-indigo-600 text-white'
                        : 'scale-105 border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span className="font-mono-tabular text-sm font-semibold">
                    {beat + 1}
                  </span>
                  <span className="text-[10px]">
                    {beat === 0 ? '강박' : '박'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tempo Spectrum Bar */}
        <div className="space-y-2.5">
          <div className="relative h-3 w-full overflow-hidden rounded-md bg-slate-100">
            <div
              className="h-full bg-indigo-600 transition-all duration-150"
              style={{ width: `${Math.max(4, Math.min(100, progressPct))}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500 font-mono-tabular">
            <span>40 Largo</span>
            <span>72 Andante</span>
            <span>100 Moderato</span>
            <span>132 Allegro</span>
            <span>168+ Presto</span>
          </div>
        </div>
      </div>
    );
  }

  if (activeElement === 'dynamics') {
    const activeDyn =
      DYNAMICS_OPTIONS.find((d) => d.id === config.dynamics) ??
      DYNAMICS_OPTIONS[3];
    const currentEnergy = isPlaying
      ? telemetry?.energy ?? activeDyn.gain
      : activeDyn.gain;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="text-xs font-medium text-slate-500">
              선택된 셈여림 · {activeDyn.korean}
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-slate-900">
                {activeDyn.id}
              </span>
              <span className="font-mono-tabular text-sm text-slate-500">
                음압 {activeDyn.dbLabel} · 고음역 필터 {activeDyn.brightnessHz} Hz
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">실시간 음향 에너지</div>
            <div className="font-mono-tabular text-lg font-semibold text-indigo-700">
              {Math.round(currentEnergy * 100)}%
            </div>
          </div>
        </div>

        {/* Dynamic Level Ladder & Amplitude Bars */}
        <div className="grid grid-cols-6 gap-2.5 pt-2">
          {DYNAMICS_OPTIONS.map((opt, idx) => {
            const isSelected = opt.id === config.dynamics;
            const barHeight = 24 + idx * 14;
            const activePulse = isPlaying && isSelected ? 'opacity-100' : '';
            return (
              <div
                key={opt.id}
                className="flex flex-col items-center justify-end gap-2"
              >
                <div className="flex h-28 w-full items-end justify-center rounded-lg bg-slate-50 p-2">
                  <div
                    className={`w-full rounded transition-all duration-150 ${
                      isSelected ? 'bg-indigo-600' : 'bg-slate-300'
                    } ${activePulse}`}
                    style={{
                      height: `${
                        isSelected && isPlaying
                          ? Math.min(100, barHeight * (0.8 + currentEnergy * 0.35))
                          : barHeight
                      }%`,
                    }}
                  />
                </div>
                <div className="text-center">
                  <div
                    className={`font-display text-sm font-bold ${
                      isSelected ? 'text-indigo-700' : 'text-slate-700'
                    }`}
                  >
                    {opt.id}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-slate-500">
                    {opt.dbLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeElement === 'dynamicChange') {
    const activeChange =
      DYNAMIC_CHANGE_OPTIONS.find((c) => c.id === config.dynamicChange) ??
      DYNAMIC_CHANGE_OPTIONS[0];
    const points = getEnvelopeCurvePoints(config.dynamicChange);
    const playheadX = currentStep >= 0 ? (currentStep / 15) * 100 : 0;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              2마디(16스텝) 음량 변화 곡선
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-display text-3xl font-bold text-slate-900">
                {activeChange.term}
              </span>
              <span className="font-mono-tabular text-sm font-semibold text-indigo-700">
                기호 {activeChange.symbol}
              </span>
            </div>
          </div>
          <div className="font-mono-tabular text-xs text-slate-500">
            {isPlaying && telemetry
              ? `진행 ${telemetry.step + 1} / 16 · 배율 ${telemetry.dynamicMultiplier.toFixed(2)}x`
              : '재생 시 재생헤드가 곡선을 따라 이동합니다'}
          </div>
        </div>

        {/* SVG Envelope Curve */}
        <div className="relative rounded-lg border border-slate-200 bg-slate-50 p-4">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="h-36 w-full overflow-visible"
            aria-label="셈여림 변화 곡선"
          >
            {/* Horizontal reference lines */}
            <line
              x1="0"
              y1="20"
              x2="100"
              y2="20"
              stroke="#e2e8f0"
              strokeWidth="0.6"
              strokeDasharray="2 2"
            />
            <line
              x1="0"
              y1="50"
              x2="100"
              y2="50"
              stroke="#cbd5e1"
              strokeWidth="0.6"
              strokeDasharray="2 2"
            />
            <line
              x1="0"
              y1="80"
              x2="100"
              y2="80"
              stroke="#e2e8f0"
              strokeWidth="0.6"
              strokeDasharray="2 2"
            />
            {/* Bar divider */}
            <line
              x1="50"
              y1="0"
              x2="50"
              y2="100"
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />
            {/* Envelope polyline */}
            <polyline
              fill="none"
              stroke="#4338ca"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={points}
            />
            {/* Active playhead */}
            {isPlaying && currentStep >= 0 && (
              <line
                x1={playheadX}
                y1="0"
                x2={playheadX}
                y2="100"
                stroke="#d97706"
                strokeWidth="1.5"
              />
            )}
          </svg>
          <div className="mt-2 flex justify-between font-mono-tabular text-[11px] text-slate-500">
            <span>1마디 1박</span>
            <span>2마디 1박 (전환점)</span>
            <span>2마디 끝</span>
          </div>
        </div>
      </div>
    );
  }

  if (activeElement === 'tonality') {
    const activeTonality =
      TONALITY_OPTIONS.find((t) => t.id === config.tonality) ??
      TONALITY_OPTIONS[0];
    const scaleNotes = SCALE_MIDI_MAP[config.tonality];
    const whiteKeys = PIANO_KEYS.filter((k) => !k.isSharp);
    const activeMidi = isPlaying && telemetry ? telemetry.midi : null;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {activeTonality.english}
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900">
              {activeTonality.name}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">사용 음계 구성</div>
            <div className="mt-0.5 text-sm font-medium text-slate-800">
              {activeTonality.scaleLabel}
            </div>
          </div>
        </div>

        {/* Interactive Scale Piano Keyboard */}
        <div className="overflow-x-auto pb-1">
          <div className="relative flex h-36 min-w-[460px] select-none rounded-lg border border-slate-200 bg-slate-100 p-2">
            {whiteKeys.map((wk) => {
              const inScale = scaleNotes.includes(wk.midi);
              const isLit = activeMidi === wk.midi;
              return (
                <div
                  key={wk.midi}
                  className={`relative mx-0.5 flex flex-1 flex-col items-center justify-end rounded-b-md border pb-2 transition-colors ${
                    isLit
                      ? 'border-indigo-700 bg-indigo-600 text-white'
                      : inScale
                      ? 'border-slate-300 bg-white text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  {inScale && !isLit && (
                    <span className="mb-1.5 h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  )}
                  <span className="text-xs font-medium">{wk.label}</span>
                </div>
              );
            })}
            {/* Black keys overlay indicator row */}
            <div className="pointer-events-none absolute inset-x-2 top-2 flex h-20">
              {whiteKeys.map((wk, idx) => {
                const nextSharp = PIANO_KEYS.find(
                  (k) => k.isSharp && k.midi === wk.midi + 1
                );
                if (!nextSharp || idx === whiteKeys.length - 1) {
                  return <div key={wk.midi} className="flex-1" />;
                }
                const inScale = scaleNotes.includes(nextSharp.midi);
                const isLit = activeMidi === nextSharp.midi;
                return (
                  <div key={wk.midi} className="relative flex-1">
                    <div
                      className={`absolute -right-3 top-0 z-10 flex h-full w-6 items-end justify-center rounded-b border pb-1.5 text-[10px] font-medium transition-colors ${
                        isLit
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : inScale
                          ? 'border-slate-900 bg-slate-800 text-indigo-200'
                          : 'border-slate-800 bg-slate-700/70 text-slate-400'
                      }`}
                    >
                      {inScale ? nextSharp.label : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span>대표 정서 키워드:</span>
          {activeTonality.moodKeywords.map((kw, i) => (
            <span key={kw} className="font-medium text-slate-900">
              {kw}
              {i < activeTonality.moodKeywords.length - 1 ? ' ·' : ''}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (activeElement === 'timbre') {
    const activeTimbre =
      TIMBRE_OPTIONS.find((t) => t.id === config.timbre) ?? TIMBRE_OPTIONS[0];
    const harmonicLabels = ['1배음(기음)', '2배음', '3배음', '4배음', '5배음', '6배음'];

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {activeTimbre.family} · {activeTimbre.english}
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-900">
              {activeTimbre.name}
            </div>
          </div>
          <div className="font-mono-tabular text-xs text-slate-500">
            배음(Harmonics) 분포 프로파일
          </div>
        </div>

        {/* Harmonic Spectrum Visualizer */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-6 gap-3">
            {activeTimbre.harmonicProfile.map((val, idx) => {
              const activeBoost =
                isPlaying && telemetry ? 0.85 + telemetry.energy * 0.25 : 1;
              const displayHeight = Math.min(100, Math.round(val * activeBoost));
              return (
                <div key={harmonicLabels[idx]} className="flex flex-col items-center gap-2">
                  <div className="flex h-28 w-full items-end justify-center rounded bg-white p-1.5 border border-slate-100">
                    <div
                      className={`w-full rounded-sm transition-all duration-150 ${
                        idx === 0 ? 'bg-indigo-600' : 'bg-indigo-400'
                      }`}
                      style={{ height: `${displayHeight}%` }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[11px] text-slate-600 whitespace-nowrap">
                    {harmonicLabels[idx]}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-600">
            {activeTimbre.description}
          </p>
        </div>
      </div>
    );
  }

  // Articulation Visualizer
  const activeArt =
    ARTICULATION_OPTIONS.find((a) => a.id === config.articulation) ??
    ARTICULATION_OPTIONS[0];

  const syncopationActiveSlots = new Set([1, 3, 5, 6]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            연주 주법 · {activeArt.korean}
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-display text-2xl font-bold text-slate-900">
              {activeArt.term}
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-indigo-700">
              기호 {activeArt.symbol}
            </span>
          </div>
        </div>
        <div className="font-mono-tabular text-xs text-slate-500">
          {config.articulation === 'ostinato'
            ? '4음 반복 음형 (1-2-3-4)'
            : config.articulation === 'syncopation'
            ? '엇박(2·4·6·7) 강세 리듬'
            : config.articulation === 'sustain'
            ? '1마디 전체 지속음'
            : `음 유지 비율 ${Math.round(activeArt.gateRatio * 100)}%`}
        </div>
      </div>

      {/* 8-note articulation gate timeline */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        {config.articulation === 'sustain' ? (
          <div className="rounded bg-white p-3 border border-slate-100">
            <div className="mb-2 flex justify-between font-mono-tabular text-[10px] text-slate-400">
              <span>1박</span>
              <span>2박</span>
              <span>3박</span>
              <span>4박</span>
            </div>
            <div className="flex h-12 items-center">
              <div
                className={`h-8 w-full rounded transition-colors ${
                  isPlaying ? 'bg-indigo-600' : 'bg-indigo-300'
                }`}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-8 gap-2">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => {
              const isActiveSlot = isPlaying && currentStep % 8 === slot;
              const isSyncAccent =
                config.articulation === 'syncopation' &&
                syncopationActiveSlots.has(slot);
              const isSyncRest =
                config.articulation === 'syncopation' &&
                (slot === 2 || slot === 4 || slot === 7);
              const ostinatoLabel = ['도', '미', '솔', '미'][slot % 4];

              const widthClass =
                config.articulation === 'legato'
                  ? 'w-full'
                  : config.articulation === 'staccato'
                  ? 'w-[28%]'
                  : config.articulation === 'ostinato'
                  ? 'w-[74%]'
                  : isSyncAccent
                  ? 'w-full'
                  : isSyncRest
                  ? 'w-0'
                  : 'w-[55%]';

              return (
                <div
                  key={slot}
                  className={`flex flex-col items-start gap-2 rounded bg-white p-2 border ${
                    isSyncAccent
                      ? 'border-amber-300'
                      : 'border-slate-100'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono-tabular text-[10px] text-slate-400">
                    <span>{slot + 1}</span>
                    {config.articulation === 'ostinato' && (
                      <span className="font-semibold text-indigo-700">
                        {ostinatoLabel}
                      </span>
                    )}
                    {isSyncAccent && (
                      <span className="font-semibold text-amber-600">강</span>
                    )}
                  </div>
                  <div className="flex h-12 w-full items-center">
                    {isSyncRest ? (
                      <div className="h-1 w-full rounded bg-slate-200" />
                    ) : (
                      <div
                        className={`rounded-sm transition-all duration-100 ${widthClass} ${
                          isSyncAccent ? 'h-9' : 'h-7'
                        } ${
                          isActiveSlot
                            ? isSyncAccent
                              ? 'bg-amber-500'
                              : 'bg-indigo-600'
                            : isSyncAccent
                            ? 'bg-amber-300'
                            : 'bg-indigo-300'
                        }`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3 text-xs text-slate-600">
          {config.articulation === 'legato' &&
            '음과 음 사이 빈틈없이 연결되어 선율이 유려하게 흐릅니다.'}
          {config.articulation === 'staccato' &&
            '각 음을 짧게 끊어 쳐서 음 사이에 또렷한 공백과 탄력이 생깁니다.'}
          {config.articulation === 'ostinato' &&
            '같은 4음 패턴(도-미-솔-미 등)이 매 마디 끊임없이 반복되며 추진력을 만듭니다.'}
          {config.articulation === 'syncopation' &&
            '정박(1·3·5)을 비켜가며 엇박(2·4·6·7)에 강한 악센트를 주어 엇갈리는 리듬감을 만듭니다.'}
          {config.articulation === 'sustain' &&
            '한 마디 전체를 끊지 않고 길게 끌어 시간이 멈춘 듯한 공간감과 여운을 형성합니다.'}
        </div>
      </div>
    </div>
  );
}
