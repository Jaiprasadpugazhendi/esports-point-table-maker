
import React from 'react';
import { db } from '../utils/database';
import { History, Activity, Clock, User, ShieldCheck } from 'lucide-react';
import { UserRole } from '../types';

const AuditTrail: React.FC = () => {
  const [logs, setLogs] = React.useState<any[]>([]);

  React.useEffect(() => {
    db.getLogs().then(setLogs);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-gaming font-bold text-white tracking-tight">AUDIT TRAIL</h1>
        <div className="flex items-center space-x-3 mt-2">
          <div className="w-8 h-px bg-primary"></div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">System Activity & Log History</p>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800/60 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Activity size={20} />
            </div>
            <span className="text-sm font-gaming font-bold text-white uppercase tracking-widest">Recent Events</span>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Last 100 actions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/30">
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Timestamp</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">User Role</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Action</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center text-slate-600 italic">No activity recorded yet.</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center space-x-2 text-slate-400 group-hover:text-white transition-colors">
                        <Clock size={14} className="text-primary" />
                        <span className="text-xs font-medium font-gaming">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center space-x-2">
                        {/* Fix: Changed 'Admin' string literal comparison to UserRole.SUPER_ADMIN */}
                        <div className={`w-2 h-2 rounded-full ${log.role === UserRole.SUPER_ADMIN ? 'bg-primary' : 'bg-slate-600'}`}></div>
                        <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wide">{log.role}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${log.action.includes('Create') ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                          log.action.includes('Delete') ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                            'bg-primary/10 text-primary border-primary/20'
                        }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-6">
                      <p className="text-sm text-slate-400 max-w-md truncate group-hover:text-slate-200 transition-colors">
                        {log.details}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditTrail;
