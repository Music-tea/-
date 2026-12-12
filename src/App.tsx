import { useEffect, useState } from 'react';
import { musicEngine, StepTelemetry } from './audio/musicEngine';
import { ElementLabView } from './components/ElementLabView';
import { MemoView } from './components/MemoView';
import { QuizView } from './components/QuizView';
import { SceneStudioView } from './components/SceneStudioView';
import { NavTab, TopBar } from './components/TopBar';
import { DEFAULT_SCORE_CONFIG, SCENES } from './data/musicCurriculum';
import { isValidAppsScriptUrl } from './lib/sheetsService';
import { ElementId, ScoreConfig, ScoringMemo } from './types/music';

const MEMO_STORAGE_KEY = 'scene_music_assessment_memo_v1';

const INITIAL_MEMO: ScoringMemo = {
  studentName: '',
  selectedSceneId: SCENES[0].id,
  customSceneNote: '',
  config: { ...SCENES[0].recommendedConfig },
  rationale: {
    tempo: '',
    dynamics: '',
    dynamicChange: '',
    tonality: '',
    timbre: '',
    articulation: '',
  },
  updatedAt: new Date().toISOString(),
};

const VALID_ARTICULATIONS = new Set([
  'legato',
  'staccato',
  'ostinato',
  'syncopation',
  'sustain',
]);

function loadSavedMemo(): ScoringMemo {
  try {
    const raw = window.localStorage.getItem(MEMO_STORAGE_KEY);
    if (!raw) return INITIAL_MEMO;
    const parsed = JSON.parse(raw) as ScoringMemo;
    if (parsed && parsed.config && parsed.rationale) {
      if (!VALID_ARTICULATIONS.has(parsed.config.articulation)) {
        parsed.config.articulation = 'legato';
      }
      return parsed;
    }
    return INITIAL_MEMO;
  } catch {
    return INITIAL_MEMO;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('lab');
  const [activeElement, setActiveElement] = useState<ElementId>('tempo');
  const [config, setConfig] = useState<ScoreConfig>(DEFAULT_SCORE_CONFIG);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(SCENES[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingQuizId, setPlayingQuizId] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<StepTelemetry | null>(null);
  const [memo, setMemo] = useState<ScoringMemo>(loadSavedMemo);

  // Capture ?submitUrl= from teacher share link on initial page load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const submitUrl = params.get('submitUrl');
      if (submitUrl && isValidAppsScriptUrl(submitUrl)) {
        window.localStorage.setItem(
          'scene_music_submit_webhook_v1',
          submitUrl.trim()
        );
      }
    } catch {
      // Ignore URL/storage errors
    }
  }, []);

  // Subscribe to Web Audio engine telemetry
  useEffect(() => {
    const unsubscribe = musicEngine.subscribe((next) => {
      setTelemetry(next);
      if (next === null) {
        setIsPlaying(false);
        setPlayingQuizId(null);
      }
    });
    return () => {
      unsubscribe();
      musicEngine.stop();
    };
  }, []);

  // Persist memo automatically
  useEffect(() => {
    try {
      window.localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(memo));
    } catch {
      // Ignore storage quota errors
    }
  }, [memo]);

  const handleChangeConfig = (next: ScoreConfig) => {
    setConfig(next);
    musicEngine.setConfig(next);
  };

  const handlePlayLoop = (overrideConfig?: ScoreConfig) => {
    const target = overrideConfig ?? config;
    if (overrideConfig) {
      setConfig(overrideConfig);
    }
    setPlayingQuizId(null);
    setIsPlaying(true);
    musicEngine.start(target, true);
  };

  const handleStop = () => {
    musicEngine.stop();
    setIsPlaying(false);
    setPlayingQuizId(null);
    setTelemetry(null);
  };

  const handleToggleTopPlay = () => {
    if (isPlaying) {
      handleStop();
    } else if (activeTab === 'memo') {
      handlePlayLoop(memo.config);
    } else {
      handlePlayLoop(config);
    }
  };

  const handlePlayContrast = (contrastConfig: ScoreConfig) => {
    setConfig(contrastConfig);
    setPlayingQuizId(null);
    setIsPlaying(true);
    musicEngine.start(contrastConfig, true);
  };

  const handlePlayQuizClip = (quizId: string, quizConfig: ScoreConfig) => {
    setPlayingQuizId(quizId);
    setIsPlaying(true);
    musicEngine.start(quizConfig, false);
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab !== activeTab && playingQuizId) {
      handleStop();
    }
    setActiveTab(tab);
  };

  const handleSaveToMemo = (sceneId: string, savedConfig: ScoreConfig) => {
    setMemo((prev) => ({
      ...prev,
      selectedSceneId: sceneId,
      config: { ...savedConfig },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleResetMemo = () => {
    setMemo(INITIAL_MEMO);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isPlaying={isPlaying}
        onTogglePlay={handleToggleTopPlay}
      />

      <main className="flex-1 pb-12">
        {activeTab === 'lab' && (
          <ElementLabView
            activeElement={activeElement}
            onSelectElement={setActiveElement}
            config={config}
            onChangeConfig={handleChangeConfig}
            isPlaying={isPlaying}
            onPlayCurrent={() => handlePlayLoop()}
            onStop={handleStop}
            onPlayContrast={handlePlayContrast}
            onGoToStudio={() => setActiveTab('studio')}
            telemetry={telemetry}
          />
        )}

        {activeTab === 'studio' && (
          <SceneStudioView
            selectedSceneId={selectedSceneId}
            onSelectScene={setSelectedSceneId}
            config={config}
            onChangeConfig={handleChangeConfig}
            isPlaying={isPlaying}
            onPlay={handlePlayLoop}
            onStop={handleStop}
            onSaveToMemo={handleSaveToMemo}
            telemetry={telemetry}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            playingQuizId={playingQuizId}
            onPlayQuizClip={handlePlayQuizClip}
            onStopAudio={handleStop}
          />
        )}

        {activeTab === 'memo' && (
          <MemoView
            memo={memo}
            onChangeMemo={(next) => {
              setMemo(next);
              if (isPlaying) {
                musicEngine.setConfig(next.config);
              }
            }}
            onResetMemo={handleResetMemo}
            isPlaying={isPlaying}
            onPlayMemoConfig={() => handlePlayLoop(memo.config)}
            onStopAudio={handleStop}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500 no-print">
        오늘부터 음악감독(노쌤) · 빠르기 · 셈여림 · 셈여림의 변화 · 조성 · 악기의 음색 · 주법
      </footer>
    </div>
  );
}
