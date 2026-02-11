
import { Tournament, AuditEntry, UserRole, AuthState, User, Team, GameType } from '../types';

const API_URL = 'http://localhost:3001/api';

export const db = {
  // Users
  getUsers: async (): Promise<User[]> => {
    try {
      const res = await fetch(`${API_URL}/users`);
      return await res.json();
    } catch (e) { console.error(e); return []; }
  },

  registerUser: async (email: string, password?: string): Promise<User | null> => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  },

  handleGoogleLogin: async (email: string): Promise<User> => {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return await res.json();
  },

  updateUser: async (updatedUser: User) => {
    await fetch(`${API_URL}/users/${updatedUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser)
    });
  },

  deleteUser: async (id: string) => {
    await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
  },

  authenticate: async (email: string, password?: string): Promise<User | null> => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  },

  // Teams & Membership Logic
  getGlobalTeams: async (): Promise<Team[]> => {
    try {
      const res = await fetch(`${API_URL}/teams`);
      return await res.json();
    } catch { return []; }
  },

  canJoinTeam: async (userId: string, game: GameType): Promise<{ allowed: boolean; reason?: string }> => {
    // This logic relies on checking all teams. Ideally backend should do this validation.
    // For now we fetch all teams and check. 
    // Optimization: Move logic to backend endpoint /api/teams/check-eligibility
    const teams = await db.getGlobalTeams();
    const alreadyInGameTeam = teams.find(t => t.game === game && t.members.some(m => m.userId === userId));

    if (alreadyInGameTeam) {
      return { allowed: false, reason: `You are already registered in squad "${alreadyInGameTeam.name}" for ${game}.` };
    }
    return { allowed: true };
  },

  saveGlobalTeam: async (team: Team): Promise<{ success: boolean; error?: string }> => {
    // Basic pre-check
    if (team.members.length > 10) return { success: false, error: 'Maximum squad capacity is 10 members.' };

    await fetch(`${API_URL}/teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(team)
    });
    return { success: true };
  },

  deleteGlobalTeam: async (id: string) => {
    await fetch(`${API_URL}/teams/${id}`, { method: 'DELETE' });
  },

  // Tournaments
  getTournaments: async (): Promise<Tournament[]> => {
    try {
      const res = await fetch(`${API_URL}/tournaments`);
      return await res.json();
    } catch { return []; }
  },
  saveTournaments: async (tournaments: Tournament[]) => {
    // Bulk save
    await fetch(`${API_URL}/tournaments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tournaments)
    });
  },

  // Audit Logs
  getLogs: async (): Promise<AuditEntry[]> => {
    try {
      const res = await fetch(`${API_URL}/logs`);
      return await res.json();
    } catch { return []; }
  },
  addLog: async (action: string, details: string, role: UserRole, userEmail: string) => {
    await fetch(`${API_URL}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, details, role, userEmail })
    });
  },

  // Auth Session - We still use localStorage for session persistence on refresh for now, 
  // or we could assume session is lost. Let's keep localStorage for the token/user object 
  // to avoid re-login on refresh.
  getSession: (): AuthState => {
    const data = localStorage.getItem('lh_session');
    return data ? JSON.parse(data) : { user: null, isAuthenticated: false };
  },
  saveSession: (session: AuthState) => {
    localStorage.setItem('lh_session', JSON.stringify(session));
  },
  clearSession: () => localStorage.removeItem('lh_session'),

  // Database Management
  exportData: async () => {
    const res = await fetch(`${API_URL}/admin/export`);
    return await res.text(); // returns JSON string
  },
  importData: async (jsonData: string): Promise<boolean> => {
    try {
      const data = JSON.parse(jsonData);
      const res = await fetch(`${API_URL}/admin/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return res.ok;
    } catch { return false; }
  },
  clearAllData: async () => {
    await fetch(`${API_URL}/admin/clear`, { method: 'DELETE' });
  },
  getStats: async () => {
    const res = await fetch(`${API_URL}/stats`);
    return await res.json();
  }
};
