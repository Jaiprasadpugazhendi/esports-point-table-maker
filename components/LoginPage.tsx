
import React, { useState, useMemo } from 'react';
import { UserRole, User } from '../types';
import { Trophy, Mail, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { db } from '../utils/database';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onNavigateToRegister: () => void;
}

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import GoogleAuthModal from './GoogleAuthModal';

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigateToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailFormatValid = useMemo(() => {
    if (email === '') return true;
    return emailRegex.test(email);
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailRegex.test(email)) {
      setError('Please provide a valid email address');
      return;
    }

    const user = await db.authenticate(email, password);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid credentials or user not found');
    }
  };

  const handleGoogleLogin = () => {
    setShowGoogleModal(true);
  };

  const handleGoogleSuccess = async (googleEmail: string) => {
    setIsGoogleLoading(true);
    setShowGoogleModal(false);

    // Process the login with the email captured from the modal
    const user = await db.handleGoogleLogin(googleEmail);
    db.addLog('Social Login', `User authenticated via Google: ${googleEmail}`, user.role, user.email);
    onLogin(user);
    setIsGoogleLoading(false);
  };

  const handleRealGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (credentialResponse.credential) {
      try {
        setIsGoogleLoading(true);
        const decoded: any = jwtDecode(credentialResponse.credential);
        const googleEmail = decoded.email;

        const user = await db.handleGoogleLogin(googleEmail);
        db.addLog('Social Login', `User authenticated via Real Google: ${googleEmail}`, user.role, user.email);
        onLogin(user);
      } catch (err) {
        setError('Failed to process Google Login');
      } finally {
        setIsGoogleLoading(false);
      }
    }
  };

  const handleRealGoogleError = () => {
    setError('Google Login Failed');
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-6 relative overflow-hidden text-zinc-200">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full"></div>

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="space-y-8 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start space-x-4">
            <div className="p-4 bg-primary/20 rounded-2xl border border-primary/30">
              <Trophy className="text-primary" size={40} />
            </div>
            <div>
              <h1 className="text-4xl font-gaming font-bold text-white tracking-tighter leading-none">
                SCRIM HUB
              </h1>
              <p className="text-primary font-gaming font-bold tracking-[0.3em] uppercase text-xs mt-1">Management Suite</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-5xl font-gaming font-bold text-white leading-tight uppercase">
              The Professional <br /> <span className="text-primary">Point Table</span> Solution
            </h2>
            <p className="text-zinc-400 text-lg max-w-md mx-auto lg:mx-0 leading-relaxed">
              Track matches, manage squads, and automate point distribution with our high-performance esports dashboard.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900/60 border border-zinc-800/80 p-10 rounded-[2.5rem] backdrop-blur-2xl shadow-2xl">
            <h3 className="text-xl font-gaming font-bold text-white uppercase tracking-widest mb-8 text-center">Secure Authentication</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Email</label>
                <div className="relative">
                  <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${!isEmailFormatValid ? 'text-red-500' : 'text-zinc-600'}`} size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className={`w-full bg-zinc-950/50 border outline-none text-white rounded-2xl py-4 pl-12 pr-4 transition-all ${!isEmailFormatValid
                      ? 'border-red-500 ring-1 ring-red-500/20'
                      : 'border-zinc-800 focus:border-primary'
                      }`}
                  />
                  {!isEmailFormatValid && email !== '' && (
                    <p className="text-red-500 text-[10px] mt-1.5 ml-1 font-bold uppercase tracking-widest animate-in fade-in slide-in-from-top-1 duration-200">
                      Invalid email format
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Password</label>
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

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[10px] font-bold uppercase tracking-widest text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isGoogleLoading}
                className="group w-full flex items-center justify-center space-x-3 bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-gaming font-bold uppercase tracking-widest shadow-xl shadow-primary-glow transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGoogleLoading ? 'Authenticating...' : 'Enter the Arena'}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-700/50"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold">
                  <span className="bg-[#0b1120] px-4 text-slate-500">Or continue with</span>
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
                  text="signin_with"
                />
              </div>
            </form>

            <div className="mt-8 pt-8 border-t border-zinc-800 flex flex-col items-center">
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-4">New to Scrim Hub?</p>
              <button
                onClick={onNavigateToRegister}
                className="flex items-center space-x-2 text-primary hover:text-primary-hover font-gaming font-bold uppercase tracking-widest text-sm transition-colors"
              >
                <UserPlus size={18} />
                <span>Create New Account</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      {showGoogleModal && (
        <GoogleAuthModal
          mode="login"
          onSuccess={handleGoogleSuccess}
          onClose={() => setShowGoogleModal(false)}
        />
      )}
    </div>
  );
};

export default LoginPage;
