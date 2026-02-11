
import { Tournament, LeaderboardEntry, MatchScore } from '../types';

export const calculateLeaderboard = (tournament: Tournament): LeaderboardEntry[] => {
  const { teams, matches, scoringRules } = tournament;
  const leaderboard: Record<string, Omit<LeaderboardEntry, 'rank'>> = {};

  // Initialize
  teams.forEach(team => {
    leaderboard[team.id] = {
      teamId: team.id,
      teamName: team.name,
      matchesPlayed: 0,
      totalKills: 0,
      placementPoints: 0,
      killPoints: 0,
      totalPoints: 0,
    };
  });

  // Aggregate matches
  matches.forEach(match => {
    match.scores.forEach((score: MatchScore) => {
      const entry = leaderboard[score.teamId];
      if (entry) {
        entry.matchesPlayed += 1;
        entry.totalKills += score.kills;
        entry.killPoints += score.kills * scoringRules.pointsPerKill;
        entry.placementPoints += scoringRules.placementPoints[score.rank] || 0;
        entry.totalPoints = entry.killPoints + entry.placementPoints;
      }
    });
  });

  // Sort logic: Total Points -> (Kills or Placement depending on setting) -> ...
  const sorted = Object.values(leaderboard).sort((a, b) => {
    // 1st Priority: Total Points
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;

    if (scoringRules.tieBreakerByKills) {
      // 2nd Priority: Kills
      if (b.totalKills !== a.totalKills) return b.totalKills - a.totalKills;
      // 3rd Priority: Placement Points
      return b.placementPoints - a.placementPoints;
    } else {
      // 2nd Priority: Placement Points
      if (b.placementPoints !== a.placementPoints) return b.placementPoints - a.placementPoints;
      // 3rd Priority: Kills
      return b.totalKills - a.totalKills;
    }
  });

  // Assign Ranks
  return sorted.map((entry, index) => ({
    ...entry,
    rank: index + 1
  }));
};
