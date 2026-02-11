
import React, { useState, useMemo } from 'react';
import { UserRole } from '../types';
import { Trophy, Mail, Lock, ArrowRight, ChevronLeft, ShieldCheck } from 'lucide-react';
import { db } from '../utils/database';

interface RegisterPageProps {
  onSuccess: () => void;
  onBack: () => void;
}

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import GoogleAuthModal from './GoogleAuthModal';

// ... interface ...

const RegisterPage: React.FC<RegisterPageProps> = ({ onSuccess, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailFormatValid = useMemo(() => email === '' || emailRegex.test(email), [email]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const newUser = await db.registerUser(email, password);
    if (newUser) {
      db.addLog('Registration', `New player account created: ${email}`, newUser.role, email);
      onSuccess();
    } else {
      setError('An account with this email already exists.');
    }
  };

  const handleGoogleSuccess = async (googleEmail: string) => {
    setIsGoogleLoading(true);
    setShowGoogleModal(false);

    const user = await db.handleGoogleLogin(googleEmail);
    db.addLog('Social Registration', `Account created via Google: ${googleEmail}`, user.role, user.email);
    onSuccess();
    setIsGoogleLoading(false);
  };

  const handleRealGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (credentialResponse.credential) {
      try {
        setIsGoogleLoading(true);
        const decoded: any = jwtDecode(credentialResponse.credential);
        const googleEmail = decoded.email;

        const user = await db.handleGoogleLogin(googleEmail);
        db.addLog('Social Registration', `Account created via Real Google: ${googleEmail}`, user.role, user.email);
        onSuccess();
      } catch (err) {
        setError('Failed to process Google Registration');
      } finally {
        setIsGoogleLoading(false);
      }
    }
  };

  const handleRealGoogleError = () => {
    setError('Google Registration Failed');
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-6 relative overflow-hidden text-zinc-200">
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full animate-pulse"></div>

      <div className="max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-zinc-500 hover:text-white mb-8 transition-all group font-gaming uppercase tracking-widest text-xs"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Login</span>
        </button>

        <div className="bg-zinc-900/60 border border-zinc-800/80 p-10 rounded-[2.5rem] backdrop-blur-2xl shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20 border border-white/10">
              <Trophy className="text-white" size={32} />
            </div>
          </div>

          <div className="text-center mt-6 mb-10">
            <h2 className="text-3xl font-gaming font-bold text-white uppercase tracking-tight">Join Scrim Hub</h2>
            <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] font-bold mt-2">Create Player Identity</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${!isEmailFormatValid ? 'text-red-500' : 'text-zinc-600'}`} size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@pro.com"
                    className={`w-full bg-zinc-950/50 border outline-none text-white rounded-2xl py-4 pl-12 pr-4 transition-all ${!isEmailFormatValid ? 'border-red-500 ring-1 ring-red-500/20' : 'border-zinc-800 focus:border-primary'
                      }`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Secure Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-950/50 border border-zinc-800 focus:border-primary outline-none text-white rounded-2xl py-4 pl-12 pr-4 transition-all"
                  />
                </div>
              </div>

              <div className="p-4 bg-zinc-950/40 border border-zinc-800 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                  <ShieldCheck size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Automatic Role</p>
                  <p className="text-xs font-gaming font-bold text-emerald-400 uppercase">Registered Player (Tier 1)</p>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[10px] font-bold uppercase tracking-widest text-center animate-in shake-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isGoogleLoading}
              className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest shadow-xl shadow-primary-glow transition-all active:scale-95 disabled:opacity-70"
            >
              {isGoogleLoading ? 'Creating Account...' : 'Initialize Profile'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700/50"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest">
              <span className="bg-[#0b1120] px-4 text-slate-500 font-bold">Or register with</span>
            </div>
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleRealGoogleSuccess}
              onError={handleRealGoogleError}
              theme="filled_black"
              shape="pill"
              size="large"
              width="100%"
              text="signup_with"
            />
          </div>

          <p className="text-[9px] text-center text-zinc-600 font-bold uppercase tracking-widest mt-8">
            By registering, you agree to our fair play anti-cheat policy.
          </p>
        </div>
      </div>
      {showGoogleModal && (
        <GoogleAuthModal
          mode="register"
          onSuccess={handleGoogleSuccess}
          onClose={() => setShowGoogleModal(false)}
        />
      )}
    </div>
  );
};

export default RegisterPage;
