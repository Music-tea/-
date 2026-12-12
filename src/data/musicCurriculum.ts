import {
  ArticulationOption,
  DynamicChangeOption,
  DynamicsOption,
  ElementId,
  QuizQuestion,
  SceneItem,
  ScoreConfig,
  TempoPreset,
  TimbreOption,
  TonalityOption,
} from '../types/music';

export const DEFAULT_SCORE_CONFIG: ScoreConfig = {
  bpm: 92,
  dynamics: 'mf',
  dynamicChange: 'flat',
  tonality: 'major',
  timbre: 'piano',
  articulation: 'legato',
};

export const ELEMENT_META: {
  id: ElementId;
  index: string;
  title: string;
  english: string;
  summary: string;
  assessmentTip: string;
}[] = [
  {
    id: 'tempo',
    index: '01',
    title: '빠르기',
    english: 'Tempo',
    summary: '곡이 진행되는 속도로, 장면의 시간 흐름과 긴박감을 직접 결정합니다.',
    assessmentTip:
      '같은 멜로디라도 BPM을 60에서 140으로 올리면 평화로운 산책이 곧바로 추격전으로 바뀝니다.',
  },
  {
    id: 'dynamics',
    index: '02',
    title: '셈여림',
    english: 'Dynamics',
    summary: '소리의 크기와 에너지의 밀도를 조절해 인물의 감정 크기나 거리를 표현합니다.',
    assessmentTip:
      '멀리서 지켜보는 고요한 장면은 pp~p, 주인공이 압도당하거나 웅장한 풍경이 펼쳐질 때는 f~ff가 효과적입니다.',
  },
  {
    id: 'dynamicChange',
    index: '03',
    title: '셈여림의 변화',
    english: 'Dynamic Changes',
    summary: '시간에 따라 소리가 커지거나 작아지며 장면의 사건 전개와 감정선을 연결합니다.',
    assessmentTip:
      '문이 서서히 열릴 땐 크레셴도(<), 무언가 갑자기 튀어나오는 순간엔 스포르찬도(sfz)를 배치해 보세요.',
  },
  {
    id: 'tonality',
    index: '04',
    title: '조성',
    english: 'Tonality & Mode',
    summary: '음계와 화음의 색채로 장면의 기본 정서(밝음·슬픔·불안·신비)를 결정합니다.',
    assessmentTip:
      '슬픈 장면이라고 무조건 단조만 쓰기보다, 담담한 장조나 여백 있는 5음 음계로 쓸쓸함을 더 깊게 낼 수도 있습니다.',
  },
  {
    id: 'timbre',
    index: '05',
    title: '악기의 음색',
    english: 'Instrument Timbre',
    summary: '악기 고유의 배음 구조와 소리 결로 장면 속 배경·소재·인물의 성격을 시각화합니다.',
    assessmentTip:
      '자연과 새벽엔 목관악기, 서정적 회상엔 피아노, 거대한 스케일엔 금관, 긴박한 발소리엔 타악·저음 악기가 잘 어울립니다.',
  },
  {
    id: 'articulation',
    index: '06',
    title: '주법',
    english: 'Articulation',
    summary: '음을 이어 붙이거나 끊고, 반복·당김음·지속하는 방식으로 장면의 리듬감과 시간성을 만듭니다.',
    assessmentTip:
      '서정적인 흐름은 레가토, 발걸음·긴장은 스타카토, 집요한 추격은 오스티나토, 역동적 엇박은 싱코페이션, 정적·여운은 긴 음 지속이 효과적입니다.',
  },
];

export const TEMPO_PRESETS: TempoPreset[] = [
  {
    id: 'largo',
    term: 'Largo',
    korean: '라르고 · 매우 느리게',
    bpm: 48,
    description: '시간이 멈춘 듯 깊고 장엄하며 무거운 여백을 만듭니다.',
    sceneFit: '비극적 이별, 깊은 밤의 정적, 웅장한 대자연의 첫 화면',
  },
  {
    id: 'andante',
    term: 'Andante',
    korean: '안단테 · 걷는 빠르기로',
    bpm: 72,
    description: '사람이 천천히 걸어가는 맥박과 비슷해 가장 자연스러운 호흡감을 줍니다.',
    sceneFit: '숲속 산책, 과거 회상, 잔잔한 대화와 내면 독백',
  },
  {
    id: 'moderato',
    term: 'Moderato',
    korean: '모데라토 · 보통 빠르기로',
    bpm: 100,
    description: '과하지도 느리지 않아 이야기가 본격적으로 전개되는 느낌을 줍니다.',
    sceneFit: '여행의 시작, 일상적인 이동, 설명이 이어지는 도입부',
  },
  {
    id: 'allegro',
    term: 'Allegro',
    korean: '알레그로 · 빠르게',
    bpm: 132,
    description: '심장 박동이 빨라지며 활기찬 기대감이나 긴장된 움직임을 형성합니다.',
    sceneFit: '달리기, 경쾌한 모험, 갈등이 수면 위로 떠오르는 추격',
  },
  {
    id: 'presto',
    term: 'Presto',
    korean: '프레스토 · 매우 빠르게',
    bpm: 168,
    description: '숨 돌릴 틈 없이 몰아쳐 위기, 패닉, 폭발적인 에너지를 전달합니다.',
    sceneFit: '일촉즉발의 탈출, 격렬한 대결, 타임어택 클라이맥스',
  },
];

export const DYNAMICS_OPTIONS: DynamicsOption[] = [
  {
    id: 'pp',
    term: 'pp (피아니시모)',
    korean: '매우 여리게',
    dbLabel: '-24 dB',
    gain: 0.1,
    brightnessHz: 950,
    sceneEffect: '속삭임, 숨죽인 잠입, 텅 빈 공간의 고요함',
  },
  {
    id: 'p',
    term: 'p (피아노)',
    korean: '여리게',
    dbLabel: '-18 dB',
    gain: 0.2,
    brightnessHz: 1400,
    sceneEffect: '잔잔한 그리움, 평온한 새벽, 부드러운 배려',
  },
  {
    id: 'mp',
    term: 'mp (메조피아노)',
    korean: '조금 여리게',
    dbLabel: '-12 dB',
    gain: 0.34,
    brightnessHz: 2100,
    sceneEffect: '차분한 나레이션 배경, 일상적인 회상',
  },
  {
    id: 'mf',
    term: 'mf (메조포르테)',
    korean: '조금 세게',
    dbLabel: '-7 dB',
    gain: 0.52,
    brightnessHz: 3200,
    sceneEffect: '선명한 주제 선율 제시, 안정적인 감정 전달',
  },
  {
    id: 'f',
    term: 'f (포르테)',
    korean: '세게',
    dbLabel: '-3 dB',
    gain: 0.74,
    brightnessHz: 4800,
    sceneEffect: '강한 결의, 극적인 재회, 선명한 갈등 표출',
  },
  {
    id: 'ff',
    term: 'ff (포르티시모)',
    korean: '매우 세게',
    dbLabel: '0 dB',
    gain: 0.96,
    brightnessHz: 6800,
    sceneEffect: '클라이맥스 폭발, 장엄한 승리, 압도적인 충격',
  },
];

export const DYNAMIC_CHANGE_OPTIONS: DynamicChangeOption[] = [
  {
    id: 'flat',
    symbol: '—',
    term: '일정 유지',
    korean: '변화 없이 일정하게',
    description: '처음부터 끝까지 동일한 셈여림으로 균일한 분위기를 유지합니다.',
    sceneEffect: '배경처럼 깔리는 정적인 풍경, 흔들리지 않는 긴장 상태',
  },
  {
    id: 'crescendo',
    symbol: '<',
    term: 'Crescendo (크레셴도)',
    korean: '점점 세게',
    description: '여리게 시작해 마디가 진행될수록 소리의 힘과 긴장감을 끌어올립니다.',
    sceneEffect: '위협이 다가오는 순간, 구름 사이로 해가 떠오르는 희망의 고조',
  },
  {
    id: 'decrescendo',
    symbol: '>',
    term: 'Decrescendo (데크레셴도)',
    korean: '점점 여리게',
    description: '강하게 시작해 점차 잦아들며 소멸감, 안도, 긴 여운을 남깁니다.',
    sceneEffect: '기차가 멀어지는 모습, 사건 종료 후 남는 씁쓸한 적막',
  },
  {
    id: 'sfz',
    symbol: 'sfz',
    term: 'Sforzando (스포르찬도)',
    korean: '그 음을 갑자기 강하게',
    description: '잔잔한 흐름 속에서 특정 박자에 날카롭고 강한 충격을 가합니다.',
    sceneEffect: '갑작스러운 문 열림, 정전, 인물의 충격적인 진실 발견',
  },
  {
    id: 'swell',
    symbol: '< >',
    term: 'Messa di voce (부풀림)',
    korean: '점점 세졌다가 여리게',
    description: '감정이 한 번 크게 출렁였다가 다시 차분하게 가라앉는 파동을 만듭니다.',
    sceneEffect: '파도가 밀려왔다 빠지는 해변, 스쳐 지나가는 감정의 동요',
  },
];

export const TONALITY_OPTIONS: TonalityOption[] = [
  {
    id: 'major',
    name: '장조 (Major)',
    english: 'C Major · 밝은 온음계',
    scaleLabel: '도 · 레 · 미 · 파 · 솔 · 라 · 시',
    notesDisplay: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    moodKeywords: ['희망찬', '맑은', '승리의', '따뜻한'],
    description: '장3화음의 안정적이고 밝은 울림으로 긍정적 에너지와 개방감을 만듭니다.',
    sceneEffect: '햇살 가득한 아침, 영웅의 승리, 따뜻한 화해 장면',
  },
  {
    id: 'minor',
    name: '단조 (Minor)',
    english: 'A Minor · 서정적 단음계',
    scaleLabel: '라 · 시 · 도 · 레 · 미 · 파 · 솔',
    notesDisplay: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'],
    moodKeywords: ['슬픈', '비장한', '쓸쓸한', '진지한'],
    description: '으뜸음과 제3음 사이의 단3도 간격이 애수, 고독, 무거운 진지함을 자아냅니다.',
    sceneEffect: '비 오는 거리, 이별의 플랫폼, 비장한 결심의 순간',
  },
  {
    id: 'diminished',
    name: '감화음 · 반음계',
    english: 'Diminished & Chromatic · 긴장 음계',
    scaleLabel: '도 · 미♭ · 솔♭ · 라 (트라이톤 포함)',
    notesDisplay: ['C4', 'Eb4', 'Gb4', 'A4', 'F#4', 'Eb4', 'C4', 'B3'],
    moodKeywords: ['불안한', '미스터리', '공포', '긴박한'],
    description: '불협화음(감5도·반음 충돌)이 해결되지 않고 떠 있어 극도의 불안감을 줍니다.',
    sceneEffect: '어두운 골목 추격전, 괴물의 그림자, 미스터리 단서 발견',
  },
  {
    id: 'pentatonic',
    name: '5음 음계 (Pentatonic)',
    english: 'Major Pentatonic · 여백의 음계',
    scaleLabel: '도 · 레 · 미 · 솔 · 라',
    notesDisplay: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'A4', 'G4'],
    moodKeywords: ['자연적인', '신비로운', '순수한', '동양적'],
    description: '반음(파-미, 시-도)의 긴장이 빠져 있어 맑고 자연 친화적이며 여백이 느껴집니다.',
    sceneEffect: '안개 낀 숲길, 신비로운 전설의 도입, 고요한 자연 풍경',
  },
];

export const TIMBRE_OPTIONS: TimbreOption[] = [
  {
    id: 'piano',
    name: '피아노',
    english: 'Acoustic Piano',
    family: '건반악기',
    harmonicProfile: [95, 72, 48, 30, 18, 10],
    description: '해머가 현을 때리는 명료한 시작(어택)과 점진적으로 사라지는 여운을 가집니다.',
    sceneEffect: '인물의 솔직한 내면, 빗방울·발자국 묘사, 감성적 회상',
  },
  {
    id: 'strings',
    name: '현악기 앙상블',
    english: 'String Ensemble',
    family: '찰현악기',
    harmonicProfile: [82, 85, 76, 65, 52, 40],
    description: '활로 현을 그어 음을 길게 유지할 수 있어 인간의 숨결처럼 깊은 감정선을 만듭니다.',
    sceneEffect: '폭넓은 서정성, 고조되는 서스펜스, 눈물 나는 클라이맥스',
  },
  {
    id: 'brass',
    name: '금관악기',
    english: 'Brass Section',
    family: '금관악기',
    harmonicProfile: [78, 92, 88, 82, 70, 58],
    description: '풍부한 고차 배음과 단단한 울림으로 공간을 가득 채우는 위엄을 지닙니다.',
    sceneEffect: '영웅의 등장, 웅장한 절벽과 성문, 거대한 위협이나 승리',
  },
  {
    id: 'woodwind',
    name: '목관악기 (플루트)',
    english: 'Woodwind / Flute',
    family: '목관악기',
    harmonicProfile: [100, 35, 18, 8, 4, 2],
    description: '배음이 적고 순수한 기음이 강조되어 맑은 바람과 빛처럼 투명한 느낌을 줍니다.',
    sceneEffect: '새벽 숲속 햇살, 순수한 동심, 평화롭고 목가적인 풍경',
  },
  {
    id: 'percussion',
    name: '팀파니 · 리듬 타악',
    english: 'Tuned Percussion',
    family: '타악기',
    harmonicProfile: [98, 42, 62, 25, 38, 15],
    description: '음정이 있는 북과 나무 타격음의 강렬한 어택으로 심장 박동과 추진력을 만듭니다.',
    sceneEffect: '추격전의 발소리, 긴박한 전투, 의식이나 거대한 행진',
  },
];

export const ARTICULATION_OPTIONS: ArticulationOption[] = [
  {
    id: 'legato',
    term: '레가토 (Legato)',
    korean: '음을 매끄럽게 이어서',
    symbol: '⌒',
    gateRatio: 1.08,
    description: '음과 음 사이에 끊어짐이 없도록 부드럽게 연결해 선율의 흐름을 살립니다.',
    sceneEffect: '유유히 흐르는 강물, 안개, 감정이 이어지는 서정적 풍경',
  },
  {
    id: 'staccato',
    term: '스타카토 (Staccato)',
    korean: '음을 짧게 끊어서',
    symbol: '·',
    gateRatio: 0.25,
    description: '원래 음 길이보다 짧고 명료하게 끊어 내 리듬감과 탄력을 줍니다.',
    sceneEffect: '뛰어가는 발소리, 통통 튀는 호기심, 긴박한 시계 초침',
  },
  {
    id: 'ostinato',
    term: '오스티나토 (Ostinato)',
    korean: '짧은 음형을 계속 반복',
    symbol: '↻',
    gateRatio: 0.72,
    description: '일정한 음형이나 리듬 패턴을 집요하게 되풀이해 추진력과 긴장감을 쌓습니다.',
    sceneEffect: '멈추지 않는 추격전, 시한폭탄 카운트다운, 운명적인 행진',
  },
  {
    id: 'syncopation',
    term: '싱코페이션 (Syncopation)',
    korean: '약박에 강세를 주는 당김음',
    symbol: '⇄',
    gateRatio: 0.85,
    description: '정박 대신 엇박·약박에 강세를 실어 예측할 수 없는 역동성과 리듬감을 만듭니다.',
    sceneEffect: '재치 있는 반전, 골목을 빠져나가는 기민한 움직임, 활기찬 전환',
  },
  {
    id: 'sustain',
    term: '긴 음 지속 (Sustain)',
    korean: '한 음을 길게 끌어 유지',
    symbol: '—',
    gateRatio: 1.0,
    description: '선율의 움직임을 줄이고 한 음이나 화음을 길게 지속해 공간감과 정적을 만듭니다.',
    sceneEffect: '시간이 멈춘 듯한 충격, 광활한 풍경, 고요한 여운과 서스펜스',
  },
];

export const SCENES: SceneItem[] = [
  {
    id: 'forest',
    title: '안개 낀 새벽 숲의 오솔길',
    subtitle: '장면 01 · 고요함과 신비로움',
    imagePath: '/src/assets/images/scene_forest_dawn_1797054676788.jpg',
    situation:
      '새벽 안개가 낮게 깔린 소나무 숲길 사이로 막 첫 햇살이 비추기 시작하는 평화롭고도 신비로운 도입 장면입니다.',
    recommendedConfig: {
      bpm: 72,
      dynamics: 'p',
      dynamicChange: 'swell',
      tonality: 'pentatonic',
      timbre: 'woodwind',
      articulation: 'legato',
    },
    recommendedReason:
      '걷는 속도(Andante 72)에 여백 있는 5음 음계, 맑은 목관 음색과 레가토 주법이 숲속 햇살의 투명함을 살려줍니다.',
    mismatchConfig: {
      bpm: 164,
      dynamics: 'ff',
      dynamicChange: 'sfz',
      tonality: 'diminished',
      timbre: 'brass',
      articulation: 'ostinato',
    },
    mismatchReason:
      '매우 빠른 템포와 ff 금관 오스티나토를 입히면 평화로운 숲이 갑자기 위협이 몰려오는 긴박한 추격 장면으로 변질됩니다.',
  },
  {
    id: 'chase',
    title: '비 내리는 밤 골목의 추격전',
    subtitle: '장면 02 · 긴박함과 서스펜스',
    imagePath: '/src/assets/images/scene_chase_alley_1797054678283.jpg',
    situation:
      '젖은 돌바닥에 어두운 불빛이 반사되는 밤 골목, 누군가를 급히 쫓거나 도망치는 숨 막히는 스릴러 장면입니다.',
    recommendedConfig: {
      bpm: 148,
      dynamics: 'f',
      dynamicChange: 'crescendo',
      tonality: 'diminished',
      timbre: 'percussion',
      articulation: 'ostinato',
    },
    recommendedReason:
      '빠른 템포(148 BPM)와 타악기 음색, 집요하게 반복되는 오스티나토 음형이 심장 박동과 추격의 추진력을 극대화합니다.',
    mismatchConfig: {
      bpm: 54,
      dynamics: 'pp',
      dynamicChange: 'decrescendo',
      tonality: 'major',
      timbre: 'woodwind',
      articulation: 'sustain',
    },
    mismatchReason:
      '느린 라르고에 밝은 장조 플루트의 긴 음 지속을 깔면 긴박한 추격이 마치 평화로운 명상 시간처럼 멈춰버립니다.',
  },
  {
    id: 'hero',
    title: '폭풍우 뒤 절벽 위의 빛',
    subtitle: '장면 03 · 웅장함과 감동적 절정',
    imagePath: '/src/assets/images/scene_hero_cliff_1797054678869.jpg',
    situation:
      '거친 폭풍 구름이 갈라지며 황금빛 태양이 쏟아지는 산 정상 절벽, 역경을 이겨낸 주인공이 세상을 내려다보는 클라이맥스입니다.',
    recommendedConfig: {
      bpm: 84,
      dynamics: 'ff',
      dynamicChange: 'crescendo',
      tonality: 'major',
      timbre: 'brass',
      articulation: 'sustain',
    },
    recommendedReason:
      '길게 뻗어나가는 긴 음 지속과 화려한 금관(ff), 점점 고조되는 크레셴도가 밝은 장조와 만나 광활하고 웅장한 절정을 완성합니다.',
    mismatchConfig: {
      bpm: 136,
      dynamics: 'p',
      dynamicChange: 'flat',
      tonality: 'minor',
      timbre: 'piano',
      articulation: 'staccato',
    },
    mismatchReason:
      '작은 소리(p)의 톡톡 끊어지는 스타카토와 단조가 들어가면 웅장한 대서사시가 가볍고 산만한 소품 장면처럼 작아집니다.',
  },
  {
    id: 'station',
    title: '노을 지는 시골 기차역의 이별',
    subtitle: '장면 04 · 쓸쓸함과 깊은 여운',
    imagePath: '/src/assets/images/scene_sunset_station_1797054678174.jpg',
    situation:
      '기차가 떠난 뒤 빈 벤치와 철길 위로 붉은 노을이 길게 드리워진 낡은 역, 말없이 헤어진 뒤 남는 아련한 회상 장면입니다.',
    recommendedConfig: {
      bpm: 64,
      dynamics: 'mp',
      dynamicChange: 'decrescendo',
      tonality: 'minor',
      timbre: 'strings',
      articulation: 'legato',
    },
    recommendedReason:
      '느린 호흡(64 BPM)과 애수 어린 단조, 부드럽게 이어지는 현악기 레가토가 점점 멀어지는 데크레셴도와 어우러져 진한 여운을 남깁니다.',
    mismatchConfig: {
      bpm: 156,
      dynamics: 'ff',
      dynamicChange: 'sfz',
      tonality: 'major',
      timbre: 'percussion',
      articulation: 'syncopation',
    },
    mismatchReason:
      '경쾌하고 엇박이 튀는 타악 싱코페이션과 장조를 입히면 쓸쓸한 이별 플랫폼이 흥겨운 축제 현장으로 바뀌어 몰입을 깨뜨립니다.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-tempo',
    elementId: 'tempo',
    elementLabel: '빠르기',
    prompt:
      '소리를 먼저 들어보세요. 이 빠르기(약 164 BPM)는 수행평가에서 어떤 장면에 가장 효과적일까요?',
    hint: '매우 빠른 박자가 심장 박동과 호흡을 몰아치고 있습니다.',
    audioConfig: {
      bpm: 164,
      dynamics: 'f',
      dynamicChange: 'flat',
      tonality: 'minor',
      timbre: 'percussion',
      articulation: 'staccato',
    },
    options: [
      {
        id: 'a',
        label: '비 오는 밤 어두운 골목의 추격전',
        detail: 'Presto에 가까운 빠른 속도가 긴박한 움직임과 잘 맞습니다.',
      },
      {
        id: 'b',
        label: '새벽 안개 낀 고요한 숲속 명상',
        detail: '느린 호흡이 필요한 장면입니다.',
      },
      {
        id: 'c',
        label: '이별 후 텅 빈 역에서의 오랜 침묵',
        detail: '정적인 여운이 필요한 장면입니다.',
      },
    ],
    correctOptionId: 'a',
    explanation:
      '164 BPM은 프레스토(Presto)에 해당하는 매우 빠른 템포로, 긴박하게 달리는 추격전이나 위기 상황에 최적입니다.',
  },
  {
    id: 'q2-dynamicChange',
    elementId: 'dynamicChange',
    elementLabel: '셈여림의 변화',
    prompt:
      '방금 재생된 음악에서 들린 셈여림의 변화 방식과 그에 어울리는 기호는 무엇일까요?',
    hint: '처음부터 끝까지 소리의 크기가 어떻게 변하는지 귀 기울여 보세요.',
    audioConfig: {
      bpm: 96,
      dynamics: 'f',
      dynamicChange: 'crescendo',
      tonality: 'major',
      timbre: 'strings',
      articulation: 'legato',
    },
    options: [
      {
        id: 'a',
        label: '데크레셴도 ( > ) · 점점 여리게',
        detail: '소리가 서서히 사그라지는 변화',
      },
      {
        id: 'b',
        label: '크레셴도 ( < ) · 점점 세게',
        detail: '여리게 시작해 점차 웅장하고 크게 고조되는 변화',
      },
      {
        id: 'c',
        label: '스포르찬도 ( sfz ) · 한 음만 갑자기 세게',
        detail: '특정 순간에 갑작스러운 충격을 주는 변화',
      },
    ],
    correctOptionId: 'b',
    explanation:
      '크레셴도(<)는 점차 음량을 키워 기대감, 다가오는 위협, 또는 감동의 고조를 표현할 때 핵심적으로 사용합니다.',
  },
  {
    id: 'q3-tonality',
    elementId: 'tonality',
    elementLabel: '조성',
    prompt:
      '소리를 들어보세요. 안정감 없이 불길하고 미스터리한 긴장감을 만들어내는 이 조성은 무엇일까요?',
    hint: '음과 음 사이의 불협화음(트라이톤/반음)이 해결되지 않고 떠 있습니다.',
    audioConfig: {
      bpm: 84,
      dynamics: 'mf',
      dynamicChange: 'flat',
      tonality: 'diminished',
      timbre: 'strings',
      articulation: 'sustain',
    },
    options: [
      {
        id: 'a',
        label: '장조 (Major)',
        detail: '밝고 희망찬 온음계',
      },
      {
        id: 'b',
        label: '5음 음계 (Pentatonic)',
        detail: '반음이 없어 맑고 목가적인 음계',
      },
      {
        id: 'c',
        label: '감화음 · 반음계 (Diminished)',
        detail: '불안정하고 서스펜스가 강한 음계',
      },
    ],
    correctOptionId: 'c',
    explanation:
      '감7화음과 반음계적 진행은 쫓기거나 숨겨진 단서를 찾는 스릴러·공포 장면에서 극도의 불안감을 조성합니다.',
  },
  {
    id: 'q4-timbre',
    elementId: 'timbre',
    elementLabel: '악기의 음색',
    prompt:
      '소리를 들어보세요. 배음이 풍부하고 단단하게 뻗어나가며 영웅적·승리 장면에 어울리는 이 악기군은?',
    hint: '소리의 시작이 웅장하고 금속성의 화려한 울림이 느껴집니다.',
    audioConfig: {
      bpm: 88,
      dynamics: 'f',
      dynamicChange: 'flat',
      tonality: 'major',
      timbre: 'brass',
      articulation: 'sustain',
    },
    options: [
      {
        id: 'a',
        label: '금관악기 (Brass)',
        detail: '웅장하고 화려한 고차 배음을 지닌 악기군',
      },
      {
        id: 'b',
        label: '목관악기 · 플루트 (Woodwind)',
        detail: '배음이 적고 맑고 투명한 공기감의 악기',
      },
      {
        id: 'c',
        label: '피아노 (Piano)',
        detail: '건반을 두드려 맑게 퍼지는 타건 악기',
      },
    ],
    correctOptionId: 'a',
    explanation:
      '금관악기(트럼펫, 호른 등)는 고차 배음이 풍부해 대자연의 절경이나 영웅의 승리를 웅장하게 장식할 때 자주 쓰입니다.',
  },
  {
    id: 'q5-articulation',
    elementId: 'articulation',
    elementLabel: '주법',
    prompt:
      '소리를 들어보세요. 짧은 음형을 집요하게 계속 반복해 추격전이나 긴장감 고조에 쓰이는 주법은?',
    hint: '4개의 음이 끊임없이 같은 패턴으로 회전하며 추진력을 만들고 있습니다.',
    audioConfig: {
      bpm: 132,
      dynamics: 'f',
      dynamicChange: 'flat',
      tonality: 'minor',
      timbre: 'strings',
      articulation: 'ostinato',
    },
    options: [
      {
        id: 'a',
        label: '레가토 (Legato)',
        detail: '음을 끊지 않고 매끄럽게 이어서 연주',
      },
      {
        id: 'b',
        label: '오스티나토 (Ostinato)',
        detail: '짧은 음형을 계속 반복해 긴장감·추진력 형성',
      },
      {
        id: 'c',
        label: '긴 음 지속 (Sustain)',
        detail: '한 음을 길게 유지해 정적·공간감 형성',
      },
    ],
    correctOptionId: 'b',
    explanation:
      '오스티나토는 짧은 음형을 반복해 멈추지 않는 긴장감과 심장 박동 같은 추진력을 만드는 대표적인 영화음악 기법입니다.',
  },
  {
    id: 'q6-dynamics',
    elementId: 'dynamics',
    elementLabel: '셈여림',
    prompt:
      '깊은 밤, 주인공이 들킬세라 숨을 죽이고 몰래 방 안을 살피는 장면입니다. 가장 적절한 셈여림과 주법 조합은?',
    hint: '소리의 에너지가 작고 조심스럽게 끊어져야 긴장된 잠입 분위기가 삽니다.',
    audioConfig: {
      bpm: 96,
      dynamics: 'pp',
      dynamicChange: 'flat',
      tonality: 'minor',
      timbre: 'piano',
      articulation: 'staccato',
    },
    options: [
      {
        id: 'a',
        label: 'ff (매우 세게) + 긴 음 지속',
        detail: '크고 웅장하게 음을 길게 끌어 연주',
      },
      {
        id: 'b',
        label: 'pp (매우 여리게) + 스타카토',
        detail: '속삭이듯 작은 소리로 조심스레 끊어 연주',
      },
      {
        id: 'c',
        label: 'f (세게) + 크레셴도',
        detail: '처음부터 크고 계속 커지며 밀어붙이는 연주',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'pp(매우 여리게)로 전체 음량을 낮추고 스타카토로 조심스러운 발걸음을 묘사하면 숨죽인 잠입 장면이 생생하게 살아납니다.',
  },
];
