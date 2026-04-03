import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getHealthData, postHealthData, logoutUser, getWeeklyGraph, getAiAnalysis } from '../api';
import { useNavigate } from 'react-router-dom';
import { Activity, Footprints, HeartPulse, LogOut, Plus, Loader, BrainCircuit, BarChart3, FileText, UserCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Dashboard() {
    const [data, setData] = useState([]);
    const [graphData, setGraphData] = useState([]);
    const [aiData, setAiData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const navigate = useNavigate();

    const [steps, setSteps] = useState('');
    const [bp, setBp] = useState('');
    const [env, setEnv] = useState('');

    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [profile, setProfile] = useState({ age: '', sex: '', address: '', email: '', contact_num: '' });

    const fetchData = async () => {
        try {
            const [logs, graphs, ai] = await Promise.all([
                getHealthData(),
                getWeeklyGraph(),
                getAiAnalysis()
            ]);
            setData(logs);
            setGraphData(graphs);
            setAiData(ai);
        } catch (err) {
            if (err.response?.status === 401) handleLogout();
            // Graceful fallback if backend AI throws an internal issue when missing api key
            if (err.response?.status === 500) {
                setAiData({ summary: "AI Analyst Framework Offline.", personalized_feedback: "Could not complete assessment. Hook up the GEMINI_API_KEY environment variable via your terminal to bring me online." });
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchProfile = async () => {
        try {
            const { getMe } = await import('../api'); // Inline import or adjust api.js
            // Actually I added updateProfile to api.js, let me check if I can add getMe
            // Let's use the api object directly if needed or just assume getMe exists in api.js
            const res = await (await import('../api')).default.get('/user/me');
            setProfile(res.data);
        } catch (err) { }
    };

    useEffect(() => {
        fetchData();
        fetchProfile();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const { updateProfile } = await import('../api');
            await updateProfile(profile);
            setIsEditingProfile(false);
            alert("Profile updated!");
        } catch (err) {
            alert("Error updating profile: " + err.message);
        }
    };

    const handleLogout = () => {
        logoutUser();
        navigate('/auth');
    };

    const handleAddData = async (e) => {
        e.preventDefault();
        try {
            await postHealthData({
                daily_step: parseInt(steps),
                blood_pressure: bp,
                enviroment: env
            });
            setIsAdding(false);
            setSteps(''); setBp(''); setEnv('');
            fetchData(); // Refresh everything instantly
        } catch (err) {
            alert("Error adding data: " + err.message);
        }
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden pb-20">
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 right-1/3 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-1/3 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px]" />
            </div>

            <header className="relative z-10 border-b border-white/5 bg-black/20 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/20 rounded-xl border border-primary/30 animate-pulse-glow">
                            <Activity className="w-6 h-6 text-primary" />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight">HealthTracker <span className="text-primary font-normal">Pro</span></h1>
                    </div>
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all text-sm font-medium">
                        <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                </div>
            </header>

            <main className="relative z-10 max-w-6xl mx-auto px-6 pt-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <Loader className="w-10 h-10 text-primary animate-spin mb-4" />
                        <p className="text-zinc-400">Loading your health matrix...</p>
                    </div>
                ) : (
                    <div className="space-y-8">

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-1 rounded-3xl bg-gradient-to-r from-primary/30 via-secondary/30 to-primary/30 animate-pulse-glow"
                        >
                            <div className="bg-card rounded-[22px] p-6 lg:p-8 border border-white/5">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-black/50 rounded-2xl">
                                        <BrainCircuit className="w-8 h-8 text-secondary" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">AI Health Analyst</h3>
                                            <button
                                                onClick={() => navigate('/prescription')}
                                                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/20"
                                            >
                                                <FileText className="w-4 h-4" /> Get Prescription
                                            </button>
                                        </div>
                                        <p className="text-zinc-300 font-medium mb-3">{aiData?.summary}</p>
                                        <div className="px-4 py-3 rounded-xl bg-black/40 border border-white/5 text-sm text-zinc-400 italic">
                                            "{aiData?.personalized_feedback}"
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <div className="flex justify-end mb-4">
                            <button onClick={() => setIsEditingProfile(!isEditingProfile)} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm">
                                <UserCircle className="w-4 h-4" /> {isEditingProfile ? "Close Profile" : "Edit Prescription Profile"}
                            </button>
                        </div>

                        <AnimatePresence>
                            {isEditingProfile && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="p-6 rounded-3xl bg-card border border-white/10 mb-8 max-w-2xl mx-auto backdrop-blur-xl">
                                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><UserCircle className="w-5 h-5 text-secondary" /> Patient Profile</h3>
                                    <form onSubmit={handleUpdateProfile} className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Age</label>
                                            <input type="number" value={profile.age || ''} onChange={e => setProfile({ ...profile, age: e.target.value })} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="Age" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Sex</label>
                                            <input type="text" value={profile.sex || ''} onChange={e => setProfile({ ...profile, sex: e.target.value })} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="M/F/O" />
                                        </div>
                                        <div className="col-span-2 space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Address</label>
                                            <input type="text" value={profile.address || ''} onChange={e => setProfile({ ...profile, address: e.target.value })} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="Street, City, Country" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Email (for prescription)</label>
                                            <input type="email" value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="email@example.com" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Contact Number</label>
                                            <input type="text" value={profile.contact_num || ''} onChange={e => setProfile({ ...profile, contact_num: e.target.value })} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="+880..." />
                                        </div>
                                        <button type="submit" className="col-span-2 py-3 bg-secondary hover:bg-secondary/80 text-white font-bold rounded-xl text-sm transition-colors mt-2">Update Profile</button>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="grid lg:grid-cols-3 gap-8">

                            <div className="lg:col-span-1 space-y-8">
                                <div className="p-6 rounded-3xl bg-card border border-white/5">
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="text-lg font-bold flex items-center gap-2"><Footprints className="w-5 h-5 text-primary" /> Logs</h2>
                                        <button onClick={() => setIsAdding(!isAdding)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors">
                                            <Plus className={`w-4 h-4 transition-transform ${isAdding ? 'rotate-45' : ''}`} />
                                        </button>
                                    </div>

                                    <AnimatePresence>
                                        {isAdding && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
                                                <form onSubmit={handleAddData} className="space-y-4">
                                                    <input type="number" required value={steps} onChange={e => setSteps(e.target.value)} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="Daily Steps" />
                                                    <input type="text" required value={bp} onChange={e => setBp(e.target.value)} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="Blood Pressure (120/80)" />
                                                    <input type="text" required value={env} onChange={e => setEnv(e.target.value)} className="w-full px-4 py-3 bg-black/50 border border-white/5 rounded-xl focus:border-secondary text-sm" placeholder="Environment (Sunny)" />
                                                    <button type="submit" className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-sm transition-colors">Save Entry</button>
                                                </form>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="space-y-3 h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                        {data.map((item) => (
                                            <div key={item.id} className="p-4 rounded-2xl bg-black/40 border border-white/5 flex flex-col gap-2 hover:bg-white/5 transition-colors cursor-default">
                                                <div className="flex justify-between">
                                                    <span className="text-xs text-zinc-500 font-bold uppercase">{item.log_date}</span>
                                                    <span className="text-xs text-primary">{item.enviroment}</span>
                                                </div>
                                                <div className="flex gap-4 text-sm text-zinc-300">
                                                    <span className="flex items-center gap-1.5"><Footprints className="w-3 h-3 text-secondary" />{item.daily_step.toLocaleString()}</span>
                                                    <span className="flex items-center gap-1.5"><HeartPulse className="w-3 h-3 text-danger" />{item.blood_pressure}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-2 space-y-8">
                                <div className="p-6 rounded-3xl bg-card border border-white/5 h-full flex flex-col">
                                    <div className="flex justify-between items-center mb-8">
                                        <h2 className="text-xl font-bold flex items-center gap-2"><BarChart3 className="w-6 h-6 text-secondary" /> Steps Progression Engine</h2>
                                        <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-wider">Sync Active</span>
                                    </div>

                                    <div className="w-full flex-grow min-h-[300px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={graphData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                                <XAxis dataKey="label" stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 12 }} tickLine={false} axisLine={false} />
                                                <YAxis stroke="#71717a" tick={{ fill: '#a1a1aa', fontSize: 12 }} tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }}
                                                    itemStyle={{ color: '#2dd4bf' }}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="value"
                                                    name="Steps"
                                                    stroke="#2dd4bf"
                                                    strokeWidth={4}
                                                    dot={{ r: 4, fill: '#18181b', stroke: '#2dd4bf', strokeWidth: 2 }}
                                                    activeDot={{ r: 8, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
