export type OptionKey = 'A' | 'B' | 'C';

export interface QuizQuestion {
  id: number;
  section: string;
  question: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  explanation: string;
}

export type GameStatus = 'lobby' | 'playing' | 'paused' | 'finished';

export interface PlayerInfo {
  id: string;
  name: string;
  avatar: string;
  jerseyColor: string;
  score: number;
  goals: number;
  shots: number;
  questionIndex: number | null;
  pendingAward: number;
  streak: number;
  maxStreak: number;
  hasShield: boolean;
  doubleShotsLeft: number;
  connected: boolean;
  lastDelta: number;
  lastEvent?: string;
}

export type BlindBoxRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'trap' | 'chaos';

export interface BlindBoxOption {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  emoji: string;
  rarity: BlindBoxRarity;
}

export interface BlindBoxResult {
  chosenIndex: number;
  chosen: BlindBoxOption;
  allBoxes: BlindBoxOption[];
  delta: number;
  newScore: number;
  shieldBlocked?: boolean;
  summaryText: string;
  affectedTargetName?: string;
}

export interface LiveEvent {
  id: string;
  timestamp: number;
  playerName: string;
  avatar: string;
  message: string;
  type: 'goal' | 'buff' | 'trap' | 'chaos' | 'join';
}

export interface RoomStatePayload {
  status: GameStatus;
  durationSeconds: number;
  remainingSeconds: number;
  totalGoals: number;
  totalShots: number;
  players: PlayerInfo[];
  events: LiveEvent[];
}
