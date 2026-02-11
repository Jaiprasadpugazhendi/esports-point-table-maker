
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../utils/database';
import { Team, UserRole, GameType, TeamMember, User } from '../types';
import {
  Users,
  Trash2,
  Edit2,
  Search,
  Plus,
  X,
  User as UserIcon,
  Mail,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Gamepad2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface TeamManagementProps {
  role: UserRole;
  userId: string;
}

const TeamManagement: React.FC<TeamManagementProps> = ({ role, userId }) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [game, setGame] = useState<GameType>(GameType.BGMI);
  const [email, setEmail] = useState('');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [memberUidInput, setMemberUidInput] = useState('');

  useEffect(() => {
    Promise.all([db.getGlobalTeams(), db.getUsers()]).then(([t, u]) => {
      setTeams(t);
      setAllUsers(u);
    });
  }, []);

  const resetForm = () => {
    setName('');
    setGame(GameType.BGMI);
    setEmail('');
    setMembers([]);
    setEditingTeam(null);
    setShowForm(false);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const team: Team = {
      id: editingTeam?.id || `team-${Date.now()}`,
      name,
      game,
      captainName: members[0]?.email || 'Incomplete',
      contactEmail: email,
      ownerId: editingTeam?.ownerId || userId,
      members: members
    };

    const result = await db.saveGlobalTeam(team);
    if (!result.success) {
      setError(result.error || 'Failed to save team');
      return;
    }

    db.addLog(editingTeam ? 'Update Squad' : 'Create Squad', `${name} (${game}) with ${members.length} members`, role, email || 'Anonymous');
    const updatedTeams = await db.getGlobalTeams();
    setTeams(updatedTeams);
    resetForm();
  };

  const addMemberByUID = async () => {
    const targetUid = memberUidInput.trim().toUpperCase();
    if (!targetUid) return;

    if (members.length >= 10) {
      setError('Squad is full (Max 10 members).');
      return;
    }

    if (members.some(m => m.uid === targetUid)) {
      setError('Player already in this squad.');
      return;
    }

    const targetUser = allUsers.find(u => u.profile.uid === targetUid);
    if (!targetUser) {
      setError('Unique UID not found in registry.');
      return;
    }

    const check = await db.canJoinTeam(targetUser.id, game);
    if (!check.allowed) {
      setError(check.reason || 'Player cannot join.');
      return;
    }

    const newMember: TeamMember = {
      userId: targetUser.id,
      uid: targetUser.profile.uid,
      email: targetUser.email,
      joinedAt: Date.now()
    };

    setMembers([...members, newMember]);
    setMemberUidInput('');
    setError(null);
  };

  const removeMember = (userIdToRemove: string) => {
    setMembers(members.filter(m => m.userId !== userIdToRemove));
  };

  const filteredTeams = useMemo(() => {
    return teams.filter(t => {
      const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const hasPermission = role === UserRole.SUPER_ADMIN || role === UserRole.CREATOR || t.ownerId === userId || t.members.some(m => m.userId === userId);
      return matchSearch && hasPermission;
    });
  }, [teams, searchTerm, role, userId]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">Squad Registry</h1>
          <div className="flex items-center space-x-3 mt-2">
            <div className="w-8 h-px bg-primary"></div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Manage Regional Teams & Rosters</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Filter squads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-800/60 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="w-full md:w-auto flex items-center justify-center space-x-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all shadow-lg shadow-primary-glow"
          >
            <Plus size={18} />
            <span>Form New Squad</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTeams.length === 0 ? (
          <div className="col-span-full py-24 text-center border border-dashed border-slate-800 rounded-[2.5rem] bg-slate-900/20">
            <Users className="mx-auto text-slate-700 mb-4" size={48} />
            <p className="text-slate-500 font-gaming uppercase tracking-widest">No accessible squads found</p>
          </div>
        ) : (
          filteredTeams.map(team => (
            <div key={team.id} className="group relative bg-slate-900/40 border border-slate-800/60 backdrop-blur-md rounded-[2.5rem] p-8 hover:border-primary/40 transition-all duration-300">
              <div className="flex justify-between items-start mb-6">
                <div className={`px-3 py-1.5 rounded-xl border text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 ${team.game === GameType.BGMI ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                  }`}>
                  <Gamepad2 size={12} /> {team.game}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{team.members.length}/10</span>
                </div>
              </div>

              <h3 className="text-2xl font-gaming font-bold text-white uppercase tracking-tight mb-6 group-hover:text-primary transition-colors line-clamp-1">{team.name}</h3>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {team.members.slice(0, 3).map(m => (
                    <span key={m.userId} className="text-[8px] bg-slate-950/60 text-slate-400 px-2 py-1 rounded-lg font-bold border border-slate-800 uppercase">
                      {m.uid.split('-')[1]}
                    </span>
                  ))}
                  {team.members.length > 3 && (
                    <span className="text-[8px] text-slate-600 font-bold uppercase py-1">+{team.members.length - 3} More</span>
                  )}
                </div>

                <button
                  onClick={() => { setEditingTeam(team); setName(team.name); setGame(team.game); setEmail(team.contactEmail || ''); setMembers(team.members); setShowForm(true); }}
                  className="w-full py-2.5 bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border border-slate-700/50"
                >
                  Manage Roster
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0b1120]/95 backdrop-blur-xl p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 my-auto">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-gaming font-bold text-white uppercase tracking-widest">
                {editingTeam ? 'Reconfigure Squad' : 'New Squad Formation'}
              </h2>
              <button onClick={resetForm} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Team Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Lidoma Titans"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:border-primary outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Game Discipline</label>
                  <select
                    value={game}
                    onChange={(e) => setGame(e.target.value as GameType)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:border-primary outline-none"
                  >
                    {Object.values(GameType).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Squad Members ({members.length}/10)</label>
                  {error && <div className="text-[9px] text-red-500 font-bold uppercase tracking-widest flex items-center gap-1"><AlertCircle size={10} /> {error}</div>}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={memberUidInput}
                    onChange={(e) => setMemberUidInput(e.target.value)}
                    placeholder="Enter Player UID (e.g. LH-XXXX-X)"
                    className="flex-1 bg-slate-950/50 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:border-primary outline-none font-gaming"
                  />
                  <button
                    type="button"
                    onClick={addMemberByUID}
                    className="bg-primary hover:bg-primary-hover px-6 rounded-2xl text-white font-gaming font-bold uppercase text-xs transition-all"
                  >
                    Add
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto custom-scrollbar p-1">
                  {members.map(member => (
                    <div key={member.userId} className="flex items-center justify-between p-3 bg-slate-950/40 rounded-xl border border-slate-800 group">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-white font-bold tracking-tight">{member.email.split('@')[0]}</span>
                        <code className="text-[8px] text-primary font-gaming">{member.uid}</code>
                      </div>
                      <button type="button" onClick={() => removeMember(member.userId)} className="text-slate-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {members.length === 0 && (
                    <div className="col-span-full py-6 text-center text-[10px] text-slate-600 font-bold uppercase border border-dashed border-slate-800 rounded-xl">
                      Squad Roster Empty
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest shadow-xl shadow-primary-glow transition-all"
              >
                {editingTeam ? 'Verify & Commit Changes' : 'Initialize Squad Registry'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
