
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../utils/database';
import { User, UserRole, AuditEntry } from '../types';
import {
  ShieldCheck,
  Search,
  History,
  Trash2,
  ChevronUp,
  ChevronDown,
  UserCog,
  Database,
  Lock,
  Filter,
  Clock,
  User as UserIcon,
  Shield
} from 'lucide-react';

const SuperAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All'>('All');

  useEffect(() => {
    Promise.all([db.getUsers(), db.getLogs()]).then(([u, l]) => {
      setUsers(u);
      setLogs(l);
    });
  }, []);

  const handleRoleChange = async (user: User, newRole: UserRole) => {
    const updated = { ...user, role: newRole };
    await db.updateUser(updated);
    db.addLog('Role Escalation', `Changed ${user.email} to ${newRole}`, UserRole.SUPER_ADMIN, 'SYSTEM');
    const updatedUsers = await db.getUsers();
    setUsers(updatedUsers);
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchSearch = u.email.toLowerCase().includes(searchTerm.toLowerCase()) || u.profile.uid.includes(searchTerm.toUpperCase());
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, searchTerm, roleFilter]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">Control Center</h1>
          <div className="flex items-center space-x-3 mt-2">
            <div className="w-8 h-px bg-rose-500"></div>
            <p className="text-rose-400 text-xs font-bold uppercase tracking-[0.2em] animate-pulse flex items-center gap-2">
              <Lock size={12} /> Secure Admin Privileges
            </p>
          </div>
        </div>
      </div>

      <div className="flex bg-slate-900/40 p-1 rounded-2xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-gaming font-bold uppercase text-xs tracking-widest transition-all ${activeTab === 'users' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}
        >
          <UserCog size={16} /> User Registry
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-gaming font-bold uppercase text-xs tracking-widest transition-all ${activeTab === 'audit' ? 'bg-primary text-white' : 'text-slate-500 hover:text-white'}`}
        >
          <History size={16} /> Audit Master
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-4 bg-slate-900/40 p-4 rounded-3xl border border-slate-800">
            <div className="relative flex-1 min-w-[300px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="text"
                placeholder="Search by Email or Unique UID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-white focus:border-primary outline-none transition-all"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="bg-slate-950/50 border border-slate-800 rounded-2xl py-3 px-6 text-white text-xs font-bold uppercase tracking-widest outline-none focus:border-primary"
            >
              <option value="All">All Roles</option>
              <option value={UserRole.PLAYER}>Players Only</option>
              <option value={UserRole.CREATOR}>Creators Only</option>
              <option value={UserRole.SUPER_ADMIN}>Super Admins</option>
            </select>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-950/30">
                  <tr>
                    <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Player Profile</th>
                    <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Global UID</th>
                    <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Role</th>
                    <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Escalation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-slate-800/20 transition-all group">
                      <td className="p-6">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-500 group-hover:text-primary transition-colors">
                            <UserIcon size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{user.email}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Rep: {user.profile.rating}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <code className="text-xs font-gaming bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-400 group-hover:text-primary transition-colors">
                          {user.profile.uid}
                        </code>
                      </td>
                      <td className="p-6">
                        <span className={`text-[9px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 rounded-full border ${user.role === UserRole.SUPER_ADMIN ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                            user.role === UserRole.CREATOR ? 'bg-primary/10 text-primary border-primary/20' :
                              'bg-slate-800/40 text-slate-400 border-slate-700/50'
                          }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          {Object.values(UserRole).map(role => (
                            role !== user.role && (
                              <button
                                key={role}
                                onClick={() => handleRoleChange(user, role)}
                                className="px-3 py-1.5 bg-slate-800 hover:bg-primary text-white rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all"
                              >
                                Set {role.split(' ')[0]}
                              </button>
                            )
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] overflow-hidden">
          <div className="p-8 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-gaming font-bold text-white uppercase tracking-widest">Master Audit History</h3>
            <span className="text-[10px] font-bold text-slate-500 uppercase">System Logs Only</span>
          </div>
          <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-950/30">
                  <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Stamp</th>
                  <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Actor</th>
                  <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Action</th>
                  <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {logs.map(log => (
                  <tr key={log.id} className="text-xs">
                    <td className="p-6 text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-6">
                      <p className="font-bold text-slate-300">{log.userEmail}</p>
                      <p className="text-[9px] text-slate-600 uppercase font-bold">{log.role}</p>
                    </td>
                    <td className="p-6">
                      <span className="text-primary font-gaming font-bold uppercase">{log.action}</span>
                    </td>
                    <td className="p-6 text-slate-400 font-medium italic">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdmin;
