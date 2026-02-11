
export enum GameType {
  FREE_FIRE = 'Free Fire',
  BGMI = 'BGMI',
  VALORANT = 'Valorant',
  OTHER = 'Other'
}

export enum TournamentStatus {
  UPCOMING = 'Upcoming',
  ONGOING = 'Ongoing',
  COMPLETED = 'Completed'
}

export enum TournamentAccess {
  OPEN = 'Open',
  CLOSED = 'Closed'
}

export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  CREATOR = 'Creator',
  PLAYER = 'Player'
}

export type ThemeColor = 'indigo' | 'cyan' | 'emerald' | 'rose' | 'amber' | 'violet' | 'luxury' | 'warm';

export interface PlayerProfile {
  uid: string; // Unique Identifier (e.g. LH-XXXX-X)
  rating: number; // Player reputation system from PDF gap analysis
  bio?: string;
}

export interface User {
  id: string;
  email: string;
  password?: string;
  role: UserRole;
  profile: PlayerProfile;
  createdAt: number;
}

export interface TeamMember {
  userId: string;
  uid: string;
  email: string;
  joinedAt: number;
}

export interface Team {
  id: string;
  name: string;
  game: GameType;
  captainName?: string;
  contactEmail?: string;
  ownerId?: string;
  members: TeamMember[]; // Max 10
}

export interface ScoringRules {
  pointsPerKill: number;
  placementPoints: Record<number, number>;
  tieBreakerByKills: boolean;
}

export interface MatchScore {
  teamId: string;
  rank: number;
  kills: number;
}

export interface Match {
  id: string;
  matchNumber: number;
  scores: MatchScore[];
}

export interface Tournament {
  id: string;
  name: string;
  game: GameType;
  status: TournamentStatus;
  accessType: TournamentAccess;
  region: string; // From PDF (Asia, Global, India, UAE)
  prizePool: string; // From PDF ($1,000, $25,000, etc)
  year: number;
  teams: Team[];
  matches: Match[];
  scoringRules: ScoringRules;
  totalMatchesExpected: number;
  createdAt: number;
  creatorId: string;
}

export interface LeaderboardEntry {
  teamId: string;
  teamName: string;
  matchesPlayed: number;
  totalKills: number;
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
  rank: number;
}

export interface AuditEntry {
  id: string;
  timestamp: number;
  action: string;
  details: string;
  role: UserRole;
  userEmail: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export type AppView = 'dashboard' | 'create' | 'detail' | 'edit' | 'superadmin' | 'teams' | 'database' | 'network';
