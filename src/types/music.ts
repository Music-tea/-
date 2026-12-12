export type ElementId =
  | 'tempo'
  | 'dynamics'
  | 'dynamicChange'
  | 'tonality'
  | 'timbre'
  | 'articulation';

export type DynamicsLevel = 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff';

export type DynamicChangeType =
  | 'flat'
  | 'crescendo'
  | 'decrescendo'
  | 'sfz'
  | 'swell';

export type TonalityType = 'major' | 'minor' | 'diminished' | 'pentatonic';

export type TimbreType =
  | 'piano'
  | 'strings'
  | 'brass'
  | 'woodwind'
  | 'percussion';

export type ArticulationType =
  | 'legato'
  | 'staccato'
  | 'ostinato'
  | 'syncopation'
  | 'sustain';

export interface ScoreConfig {
  bpm: number;
  dynamics: DynamicsLevel;
  dynamicChange: DynamicChangeType;
  tonality: TonalityType;
  timbre: TimbreType;
  articulation: ArticulationType;
}

export interface TempoPreset {
  id: string;
  term: string;
  korean: string;
  bpm: number;
  description: string;
  sceneFit: string;
}

export interface DynamicsOption {
  id: DynamicsLevel;
  term: string;
  korean: string;
  dbLabel: string;
  gain: number;
  brightnessHz: number;
  sceneEffect: string;
}

export interface DynamicChangeOption {
  id: DynamicChangeType;
  symbol: string;
  term: string;
  korean: string;
  description: string;
  sceneEffect: string;
}

export interface TonalityOption {
  id: TonalityType;
  name: string;
  english: string;
  scaleLabel: string;
  notesDisplay: string[];
  moodKeywords: string[];
  description: string;
  sceneEffect: string;
}

export interface TimbreOption {
  id: TimbreType;
  name: string;
  english: string;
  family: string;
  harmonicProfile: number[]; // 6 normalized harmonic strengths for spectrum visualization
  description: string;
  sceneEffect: string;
}

export interface ArticulationOption {
  id: ArticulationType;
  term: string;
  korean: string;
  symbol: string;
  gateRatio: number;
  description: string;
  sceneEffect: string;
}

export interface SceneItem {
  id: string;
  title: string;
  subtitle: string;
  imagePath: string;
  situation: string;
  recommendedConfig: ScoreConfig;
  recommendedReason: string;
  mismatchConfig: ScoreConfig;
  mismatchReason: string;
}

export interface QuizQuestion {
  id: string;
  elementId: ElementId;
  elementLabel: string;
  prompt: string;
  hint: string;
  audioConfig: ScoreConfig;
  options: {
    id: string;
    label: string;
    detail: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface ScoringMemo {
  studentName: string;
  selectedSceneId: string;
  customSceneNote: string;
  config: ScoreConfig;
  rationale: {
    tempo: string;
    dynamics: string;
    dynamicChange: string;
    tonality: string;
    timbre: string;
    articulation: string;
  };
  updatedAt: string;
}
