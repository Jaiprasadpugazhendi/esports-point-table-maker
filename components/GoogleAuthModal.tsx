
import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface GoogleAuthModalProps {
    onSuccess: (email: string) => void;
    onClose: () => void;
    mode: 'login' | 'register';
}

const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({ onSuccess, onClose, mode }) => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [step, setStep] = useState<'email' | 'password'>('email'); // Mocking the 2-step process
    const [isLoading, setIsLoading] = useState(false);

    // Mock Password stage for visual realism
    const [password, setPassword] = useState('');

    const validateEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (step === 'email') {
            if (!validateEmail(email)) {
                setError('Enter a valid email address');
                return;
            }
            setIsLoading(true);
            // Simulate checking email
            setTimeout(() => {
                setIsLoading(false);
                setStep('password');
            }, 800);
        } else {
            if (!password) {
                setError('Enter your password');
                return;
            }
            setIsLoading(true);
            // Simulate auth
            setTimeout(() => {
                setIsLoading(false);
                onSuccess(email);
            }, 1000);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-[450px] rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">

                {/* Header with Google Logo */}
                <div className="p-8 pb-4 flex flex-col items-center">
                    <svg className="w-10 h-10 mb-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <h2 className="text-2xl font-medium text-slate-800">
                        {mode === 'login' ? 'Sign in' : 'Create Account'}
                    </h2>
                    <p className="text-slate-600 mt-2 text-base">
                        {step === 'email' ? 'to continue to Scrim Hub' : `Welcome, ${email}`}
                    </p>
                </div>

                {/* Content */}
                <div className="px-10 pb-12">
                    <form onSubmit={handleNext} className="space-y-6">
                        {step === 'email' ? (
                            <div className="space-y-1">
                                <div className={`relative border rounded px-3 py-2 transition-colors ${error ? 'border-red-600' : 'border-slate-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500'}`}>
                                    <label className={`text-xs ml-0.5 ${error ? 'text-red-600' : 'text-slate-500'}`}>
                                        Email or phone
                                    </label>
                                    <input
                                        autoFocus
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full outline-none text-slate-900 text-base"
                                    />
                                </div>
                                {error && (
                                    <div className="flex items-center gap-1 text-xs text-red-600 mt-1">
                                        <AlertCircle size={12} /> {error}
                                    </div>
                                )}
                                <a href="#" className="text-sm text-blue-600 font-medium hover:text-blue-700 block mt-2">
                                    Forgot email?
                                </a>
                            </div>
                        ) : (
                            <div className="space-y-1 animate-in slide-in-from-right-8 duration-300">
                                <div className={`relative border rounded px-3 py-2 transition-colors ${error ? 'border-red-600' : 'border-slate-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500'}`}>
                                    <label className="text-xs text-slate-500 ml-0.5">Enter your password</label>
                                    <input
                                        autoFocus
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full outline-none text-slate-900 text-base"
                                    />
                                </div>
                                {error && (
                                    <div className="flex items-center gap-1 text-xs text-red-600 mt-1">
                                        <AlertCircle size={12} /> {error}
                                    </div>
                                )}
                                <div className="flex items-center mt-2">
                                    <input type="checkbox" className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                                    <label className="ml-2 text-sm text-slate-600">Show password</label>
                                </div>
                            </div>
                        )}

                        <div className="pt-4 flex items-center justify-between">
                            <button
                                type="button"
                                onClick={step === 'email' ? onClose : () => setStep('email')}
                                className="text-blue-600 font-medium text-sm hover:bg-blue-50 px-4 py-2 rounded transition-colors"
                            >
                                {step === 'email' ? 'Create account' : 'Back'}
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="bg-[#0b57d0] hover:bg-[#0b57d0]/90 text-white px-6 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-2"
                            >
                                {isLoading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                                <span>Next</span>
                            </button>
                        </div>
                    </form>
                </div>

                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:bg-slate-100 p-2 rounded-full transition-colors">
                    <X size={20} />
                </button>
            </div>
        </div>
    );
};

export default GoogleAuthModal;
