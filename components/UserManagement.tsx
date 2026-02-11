
import React, { useState, useEffect } from 'react';
import { db } from '../utils/database';
import { User, UserRole } from '../types';
import { Users, Shield, Trash2, UserCog, Mail, Calendar, Search, ShieldCheck, ShieldAlert, Plus, X, Lock } from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New User Form State
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  // Fix: UserRole.VIEWER -> UserRole.PLAYER
  const [newRole, setNewRole] = useState<UserRole>(UserRole.PLAYER);

  useEffect(() => {
    db.getUsers().then(setUsers);
  }, []);

  const handleToggleRole = async (user: User) => {
    // Fix: UserRole.ADMIN -> UserRole.SUPER_ADMIN, UserRole.VIEWER -> UserRole.PLAYER
    const newRoleValue = user.role === UserRole.SUPER_ADMIN ? UserRole.PLAYER : UserRole.SUPER_ADMIN;
    const updatedUser = { ...user, role: newRoleValue };
    await db.updateUser(updatedUser);
    // Fix: Added missing currentUser.email parameter
    db.addLog('Update User', `Role of ${user.email} changed to ${newRoleValue}`, currentUser.role, currentUser.email);
    const updatedUsers = await db.getUsers();
    setUsers(updatedUsers);
  };

  const handleDeleteUser = async (user: User) => {
    if (user.id === currentUser.id) {
      alert("You cannot delete your own account.");
      return;
    }
    if (confirm(`Are you sure you want to delete account: ${user.email}?`)) {
      await db.deleteUser(user.id);
      // Fix: Added missing currentUser.email parameter
      db.addLog('Delete User', `User account deleted: ${user.email}`, currentUser.role, currentUser.email);
      const updatedUsers = await db.getUsers();
      setUsers(updatedUsers);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.includes('@')) {
      alert("Invalid email");
      return;
    }

    // Fix: Corrected registration logic to use existing db methods
    const user = await db.registerUser(newEmail, newPassword);
    if (user) {
      // If a role other than PLAYER was selected, update it
      if (user.role !== newRole) {
        user.role = newRole;
        await db.updateUser(user);
      }
      // Fix: Added missing currentUser.email parameter
      db.addLog('Admin Create User', `New user added manually: ${newEmail}`, currentUser.role, currentUser.email);
      const updatedUsers = await db.getUsers();
      setUsers(updatedUsers);
      setShowAddModal(false);
      setNewEmail('');
      setNewPassword('');
    } else {
      alert("User already exists");
    }
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-gaming font-bold text-white tracking-tight uppercase">User Directory</h1>
          <div className="flex items-center space-x-3 mt-2">
            <div className="w-8 h-px bg-primary"></div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">Platform Account Management</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Filter users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/40 border border-slate-800/60 rounded-2xl py-3 pl-12 pr-4 text-sm text-white focus:border-primary outline-none transition-all placeholder:text-slate-700"
            />
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full md:w-auto flex items-center justify-center space-x-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl font-gaming font-bold uppercase tracking-widest transition-all shadow-lg shadow-primary-glow"
          >
            <Plus size={18} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800/60 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/30">
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">User Profile</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Access Level</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Joined Date</th>
                <th className="p-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-20 text-center text-slate-600 italic font-gaming uppercase tracking-widest">No matching users found</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 group-hover:border-primary/40 group-hover:text-primary transition-all">
                          <UserCog size={24} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white group-hover:text-primary transition-colors">{user.email}</span>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-500 mt-0.5">
                            <Mail size={10} />
                            <span>Verified Account</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      {/* Fix: UserRole.ADMIN -> UserRole.SUPER_ADMIN */}
                      <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl border ${user.role === UserRole.SUPER_ADMIN
                          ? 'bg-primary/10 text-primary border-primary/20'
                          : 'bg-slate-800/40 text-slate-400 border-slate-700/50'
                        }`}>
                        {user.role === UserRole.SUPER_ADMIN ? <ShieldCheck size={14} /> : <Users size={14} />}
                        <span className="text-[10px] font-bold uppercase tracking-wider">{user.role}</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center space-x-2 text-slate-400 text-xs">
                        <Calendar size={14} />
                        <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleToggleRole(user)}
                          title={`Change Role`}
                          className="p-3 bg-slate-800/80 hover:bg-primary/20 hover:text-primary rounded-xl text-slate-500 transition-all border border-slate-700/50 hover:border-primary/40"
                        >
                          <ShieldAlert size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          title="Delete Account"
                          disabled={user.id === currentUser.id}
                          className={`p-3 bg-slate-800/80 hover:bg-red-500/20 hover:text-red-500 rounded-xl text-slate-500 transition-all border border-slate-700/50 hover:border-red-500/40 ${user.id === currentUser.id ? 'cursor-not-allowed opacity-30' : ''}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0b1120]/90 backdrop-blur-xl p-4 animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-gaming font-bold text-white uppercase tracking-widest">New System User</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateUser} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <input
                      required
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="user@example.com"
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-white focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Temporary Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <input
                      required
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-white focus:border-primary outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Access Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:border-primary outline-none appearance-none"
                  >
                    {/* Fix: UserRole.VIEWER -> UserRole.PLAYER, UserRole.ADMIN -> UserRole.SUPER_ADMIN */}
                    <option value={UserRole.PLAYER}>Player</option>
                    <option value={UserRole.CREATOR}>Creator</option>
                    <option value={UserRole.SUPER_ADMIN}>Super Admin</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest shadow-xl shadow-primary-glow transition-all active:scale-95"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
