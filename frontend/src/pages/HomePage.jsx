import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Shield, Zap, TrendingUp, Users } from 'lucide-react';

export default function HomePage() {
    const stats = [
        { label: "Active Users", value: "10K+", icon: Users },
        { label: "Data Points Logged", value: "1.2M", icon: Activity },
        { label: "Server Uptime", value: "99.9%", icon: Zap },
        { label: "Health Improved", value: "85%", icon: TrendingUp },
    ];

    return (
        <div className="min-h-screen bg-background relative overflow-hidden text-foreground">
            {/* Background gradients */}
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[150px]" />

            <nav className="relative z-10 border-b border-white/5 bg-black/20 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Activity className="w-8 h-8 text-primary" />
                        <h1 className="text-xl font-bold tracking-tight">HealthTracker <span className="text-primary font-normal">Pro</span></h1>
                    </div>
                    <div className="flex gap-4">
                        <Link to="/auth" className="px-5 py-2.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors">Sign In</Link>
                        <Link to="/auth" className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-xl transition-all shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5">Get Started</Link>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-32">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Hero Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium mb-6">
                            <Zap className="w-4 h-4" /> V2.0 Now Live
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
                            Track Your <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Vital Stats</span> Like A Pro
                        </h1>
                        <p className="text-xl text-zinc-400 mb-10 leading-relaxed">
                            Unlock the power of your health data. Monitor daily steps, blood pressure, and external environments all inside a highly secure, brutally fast dashboard.
                        </p>
                        <Link to="/auth" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all group">
                            Start Tracking Free
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </motion.div>

                    {/* Infographic Dashboard Preview (Mockup) */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="relative z-10 p-2 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 backdrop-blur-3xl shadow-2xl">
                            <div className="bg-card rounded-2xl overflow-hidden border border-white/5">
                                {/* Mockup Header */}
                                <div className="h-12 bg-black/40 flex items-center px-4 gap-2 border-b border-white/5">
                                    <div className="w-3 h-3 rounded-full bg-danger"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <div className="w-3 h-3 rounded-full bg-secondary"></div>
                                </div>
                                {/* Mockup Body Content */}
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-semibold">Activity Overview</h3>
                                        <div className="px-3 py-1 bg-primary/20 text-primary text-xs rounded-full">+14% This Week</div>
                                    </div>
                                    {/* Fake Chart bars */}
                                    <div className="flex items-end gap-3 h-32 mb-6">
                                        {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${h}%` }}
                                                transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                                                key={i}
                                                className={`w-full rounded-t-md ${i === 6 ? 'bg-secondary' : 'bg-primary/40'}`}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-medium text-zinc-400">
                                        <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-400" /> AES-256 Encrypted</div>
                                        <div>Powered by FastAPI</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Decorative elements behind the mockup */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/20 rounded-full blur-[50px] animate-pulse-glow" />
                    </motion.div>
                </div>

                {/* Global Statistics / Infographics */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-32"
                >
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold tracking-tight mb-4">By the numbers</h2>
                        <p className="text-zinc-400">Our platform scales effortlessly with our userbase.</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((stat, i) => (
                            <div key={i} className="p-6 rounded-3xl bg-card/50 border border-white/5 text-center hover:bg-card transition-colors">
                                <div className="flex justify-center mb-4">
                                    <div className="p-3 bg-black rounded-2xl"><stat.icon className="w-6 h-6 text-primary" /></div>
                                </div>
                                <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent mb-1">{stat.value}</h3>
                                <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </motion.div>

            </main>

            <footer className="border-t border-white/5 py-8 text-center text-zinc-600 text-sm">
                <p>© 2026 HealthTracker Pro. Maximum Effort Edition.</p>
            </footer>
        </div>
    );
}
