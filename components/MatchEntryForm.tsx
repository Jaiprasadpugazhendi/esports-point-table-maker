
import React, { useState } from 'react';
import { Tournament, MatchScore } from '../types';
import { X, Save, Trophy, Sword, Target, LayoutGrid } from 'lucide-react';

interface MatchEntryFormProps {
  tournament: Tournament;
  onSubmit: (matchScores: MatchScore[]) => void;
  onCancel: () => void;
  matchNumber: number;
  initialScores?: MatchScore[];
}

const MatchEntryForm: React.FC<MatchEntryFormProps> = ({ tournament, onSubmit, onCancel, matchNumber, initialScores }) => {
  const [scores, setScores] = useState<MatchScore[]>(() => {
    if (initialScores && initialScores.length > 0) {
      // Map tournament teams to scores, using existing score if present, otherwise default
      // This ensures if the team list changed, we still have a slot for every team
      return tournament.teams.map((t, idx) => {
        const existing = initialScores.find(s => s.teamId === t.id);
        return existing || { teamId: t.id, rank: idx + 1, kills: 0 };
      });
    }
    return tournament.teams.map((t, idx) => ({ teamId: t.id, rank: idx + 1, kills: 0 }));
  });

  const handleUpdate = (teamId: string, field: 'rank' | 'kills', value: number) => {
    setScores(scores.map(s => s.teamId === teamId ? { ...s, [field]: value } : s));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(scores);
  };

  const isEditMode = !!initialScores;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1120]/90 backdrop-blur-xl p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900/40 border border-slate-800/80 w-full max-w-5xl max-h-[90vh] rounded-[2.5rem] flex flex-col overflow-hidden shadow-[0_0_100px_var(--color-primary-glow)] animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-800/60 flex items-center justify-between bg-slate-900/20">
          <div className="flex items-center space-x-5">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary-glow">
              <Sword size={28} className="text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{isEditMode ? 'Modify Entry' : 'Record Results'}</span>
                <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Match #{matchNumber}</span>
              </div>
              <h2 className="text-2xl font-gaming font-bold text-white tracking-tight uppercase leading-none">
                Post-Match Scoring Hub
              </h2>
            </div>
          </div>
          <button onClick={onCancel} className="p-3 bg-slate-800/50 hover:bg-slate-800 rounded-2xl text-slate-400 transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournament.teams.map((team, idx) => {
              const currentScore = scores.find(s => s.teamId === team.id) || { teamId: team.id, rank: 1, kills: 0 };
              return (
                <div key={team.id} className="group relative bg-slate-950/40 p-6 rounded-[2rem] border border-slate-800/80 hover:border-primary/30 transition-all duration-300 shadow-inner">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-1">Squad #{idx + 1}</span>
                      <span className="text-base font-gaming font-bold text-white group-hover:text-primary transition-colors uppercase leading-none">{team.name}</span>
                    </div>
                    <Target size={18} className="text-slate-800 group-hover:text-primary/20 transition-colors" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] text-slate-500 uppercase font-bold tracking-widest ml-1">Finish Rank</label>
                      <div className="relative">
                        <Trophy className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={12} />
                        <input
                          type="number"
                          min="1"
                          max={tournament.teams.length}
                          value={currentScore.rank}
                          onChange={(e) => handleUpdate(team.id, 'rank', parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-2.5 pl-8 pr-3 text-sm font-bold focus:border-primary outline-none text-white transition-all text-center"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] text-slate-500 uppercase font-bold tracking-widest ml-1">Total Kills</label>
                      <div className="relative">
                        <Sword className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={12} />
                        <input
                          type="number"
                          min="0"
                          value={currentScore.kills}
                          onChange={(e) => handleUpdate(team.id, 'kills', parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-2.5 pl-8 pr-3 text-sm font-bold focus:border-primary outline-none text-white transition-all text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-8 border-t border-slate-800/60 bg-slate-900/20 flex items-center justify-between">
          <div className="hidden md:flex items-center space-x-3 text-slate-500">
            <LayoutGrid size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Verify all fields before submission</span>
          </div>
          <div className="flex flex-col-reverse sm:flex-row items-center space-y-4 space-y-reverse sm:space-y-0 sm:space-x-4 ml-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto px-6 py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-all text-center"
            >
              Discard
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              className="w-full sm:w-auto flex items-center justify-center space-x-3 px-10 py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all shadow-xl shadow-primary-glow active:scale-95"
            >
              <Save size={18} />
              <span>{isEditMode ? 'Update Records' : 'Publish Results'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchEntryForm;
