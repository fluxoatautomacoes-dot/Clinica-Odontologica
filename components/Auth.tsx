import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Lock, Mail, Loader2, UserPlus, LogIn, ChevronRight, CheckCircle2, Smile, ShieldAlert } from 'lucide-react';

const Auth = () => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const handleAuth = async (e?: React.FormEvent, guestCreds?: { email: string; pass: string }) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        const targetEmail = guestCreds ? guestCreds.email : email;
        const targetPassword = guestCreds ? guestCreds.pass : password;

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email: targetEmail,
                    password: targetPassword,
                    options: {
                        data: {
                            full_name: fullName,
                        }
                    }
                });
                if (error) throw error;
                setMessage('Check your email for the confirmation link!');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: targetEmail,
                    password: targetPassword,
                });
                if (error) throw error;
            }
        } catch (err: any) {
            setError(err.error_description || err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = () => {
        handleAuth(undefined, { email: 'rodrigojvc@gmail.com', pass: '131313' });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#020617] relative overflow-hidden font-inter">
            {/* Background Decorative Elements - More sophisticated orbits and glows */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/10 blur-[150px] rounded-full animate-pulse" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none" />

            <div className="w-full max-w-md p-8 z-10">
                <div className="text-center mb-12 animate-in fade-in slide-in-from-top-8 duration-1000">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-blue-500 p-[2px] mb-8 shadow-2xl shadow-emerald-500/30 group">
                        <div className="w-full h-full bg-[#020617] rounded-3xl flex items-center justify-center group-hover:bg-transparent transition-all duration-700">
                            <span className="text-3xl font-black bg-gradient-to-tr from-emerald-400 to-teal-300 bg-clip-text text-transparent group-hover:text-white transition-colors">SD</span>
                        </div>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter mb-3">
                        SorrisoDigital
                    </h1>
                    <div className="h-1 w-12 bg-emerald-500 mx-auto rounded-full mb-4" />
                    <p className="text-slate-400 text-sm font-medium tracking-wide uppercase">
                        {isSignUp ? 'Gestão Odontológica Profissional' : 'Acesse seu Consultório Inteligente'}
                    </p>
                </div>

                <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-500/5 opacity-50" />

                    <form onSubmit={handleAuth} className="space-y-6 relative">
                        {isSignUp && (
                            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Nome Completo</label>
                                <div className="relative group/input">
                                    <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-emerald-400 transition-colors" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Dra. Amanda Silva"
                                        className="w-full bg-slate-950/40 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/40 transition-all placeholder:text-slate-700 font-medium"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required={isSignUp}
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">E-mail Corporativo</label>
                            <div className="relative group/input">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-emerald-400 transition-colors" size={18} />
                                <input
                                    type="email"
                                    placeholder="seu@consultorio.com"
                                    className="w-full bg-slate-950/40 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/40 transition-all placeholder:text-slate-700 font-medium"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">Senha de Acesso</label>
                            <div className="relative group/input">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/input:text-emerald-400 transition-colors" size={18} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full bg-slate-950/40 border border-white/10 text-white pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/40 transition-all placeholder:text-slate-700 font-medium"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in shake duration-500">
                                <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <CheckCircle2 size={18} />
                                {message}
                            </div>
                        )}

                        <div className="pt-2 space-y-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group/btn relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000" />
                                {loading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        {isSignUp ? <UserPlus size={20} /> : <LogIn size={20} />}
                                        <span className="uppercase tracking-widest">{isSignUp ? 'Criar Minha Conta' : 'Entrar no Sistema'}</span>
                                        <ChevronRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>

                            {!isSignUp && (
                                <button
                                    type="button"
                                    onClick={handleDemoLogin}
                                    disabled={loading}
                                    className="w-full bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-3 text-sm group/demo"
                                >
                                    <Smile size={18} className="text-emerald-400 group-hover/demo:rotate-12 transition-transform" />
                                    <span>Acesso de Teste (Demo)</span>
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="mt-8 pt-8 border-t border-white/5 text-center">
                        <button
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-slate-500 hover:text-emerald-400 text-xs font-bold uppercase tracking-widest transition-colors"
                        >
                            {isSignUp ? 'Já possui licença? Entrar aqui' : 'Novo por aqui? Solicite sua licença'}
                        </button>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center gap-6 animate-in fade-in duration-1000 delay-500">
                    <p className="text-slate-600 text-[10px] uppercase tracking-[0.3em] font-black">
                        &copy; 2024 SorrisoDigital &bull; Inteligência Odontológica
                    </p>
                    <div className="flex gap-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Simulated Trust Badges */}
                        <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center">
                            <Lock size={12} className="text-slate-400" />
                        </div>
                        <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center">
                            <ShieldAlert size={12} className="text-slate-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;
