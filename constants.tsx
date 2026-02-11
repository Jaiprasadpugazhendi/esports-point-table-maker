
import { GameType, ScoringRules, ThemeColor } from './types';

export const DEFAULT_BGMI_SCORING: ScoringRules = {
  pointsPerKill: 1,
  tieBreakerByKills: true,
  placementPoints: {
    1: 15,
    2: 12,
    3: 10,
    4: 8,
    5: 6,
    6: 4,
    7: 2,
    8: 1,
    9: 1,
    10: 1,
    11: 1,
    12: 1,
    13: 0,
    14: 0,
    15: 0,
    16: 0,
  }
};

export const DEFAULT_FREE_FIRE_SCORING: ScoringRules = {
  pointsPerKill: 1,
  tieBreakerByKills: true,
  placementPoints: {
    1: 12,
    2: 9,
    3: 8,
    4: 7,
    5: 6,
    6: 5,
    7: 4,
    8: 3,
    9: 2,
    10: 1,
    11: 0,
    12: 0,
  }
};

export const GAME_OPTIONS = Object.values(GameType);

export const THEME_PRESETS: Record<ThemeColor, { primary: string, hover: string, glow: string }> = {
  indigo: { primary: '#6366f1', hover: '#4f46e5', glow: 'rgba(99, 102, 241, 0.3)' },
  cyan: { primary: '#06b6d4', hover: '#0891b2', glow: 'rgba(6, 182, 212, 0.3)' },
  emerald: { primary: '#10b981', hover: '#059669', glow: 'rgba(16, 185, 129, 0.3)' },
  rose: { primary: '#f43f5e', hover: '#e11d48', glow: 'rgba(244, 63, 94, 0.3)' },
  amber: { primary: '#f59e0b', hover: '#d97706', glow: 'rgba(245, 158, 11, 0.3)' },
  violet: { primary: '#8b5cf6', hover: '#7c3aed', glow: 'rgba(139, 92, 246, 0.3)' },
  luxury: { primary: '#d4af37', hover: '#aa8a2e', glow: 'rgba(212, 175, 55, 0.4)' },
  warm: { primary: '#cfa584', hover: '#bc8f6f', glow: 'rgba(207, 165, 132, 0.3)' },
};

export const INITIAL_TOURNAMENTS = [
  {
    id: 't-1',
    name: 'BGMI Scrims Pro S1',
    game: GameType.BGMI,
    status: 'Ongoing',
    teams: [
      { id: 'tm-1', name: 'Team Soul' },
      { id: 'tm-2', name: 'GodLike Esports' },
      { id: 'tm-3', name: 'Entity Gaming' },
    ],
    matches: [
      {
        id: 'm-1',
        matchNumber: 1,
        scores: [
          { teamId: 'tm-1', rank: 1, kills: 12 },
          { teamId: 'tm-2', rank: 2, kills: 5 },
          { teamId: 'tm-3', rank: 3, kills: 2 },
        ]
      }
    ],
    scoringRules: DEFAULT_BGMI_SCORING,
    totalMatchesExpected: 6,
    createdAt: Date.now()
  }
];
