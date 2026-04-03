import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loginUser, registerUser } from '../api';
import { useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, UserPlus, ArrowRight, Loader } from 'lucide-react';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLogin) {
                await loginUser(username, password);
                navigate('/dashboard');
            } else {
                await registerUser(username, password);
                // Login immediately after register
                await loginUser(username, password);
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.detail || "Something went wrong. Username taken or invalid credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
            {/* Background Anime Orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse-glow" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '1s' }} />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-md p-8 bg-card/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl"
            >
                <div className="flex justify-center mb-8">
                    <div className="p-4 bg-primary/20 rounded-2xl border border-primary/30">
                        <Activity className="w-10 h-10 text-primary" />
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        {isLogin ? 'Welcome Back' : 'Join the Club'}
                    </h1>
                    <p className="text-zinc-400 mt-2">
                        {isLogin ? 'Enter your credentials to access your health data.' : 'Create an account to track your progress.'}
                    </p>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6 p-4 bg-danger/10 border border-danger/30 rounded-xl text-danger text-sm text-center"
                        >
                            {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">Username</label>
                        <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 bg-black/30 border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all duration-300"
                            placeholder="e.g. WadeWilson"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-black/30 border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all duration-300"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {loading ? <Loader className="w-5 h-5 animate-spin" /> : (isLogin ? <ShieldCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />)}
                        {isLogin ? 'Sign In' : 'Create Account'}
                        {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <button
                        type="button"
                        onClick={() => { setIsLogin(!isLogin); setError(''); }}
                        className="text-sm text-zinc-400 hover:text-white transition-colors"
                    >
                        {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
