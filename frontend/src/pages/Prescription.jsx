import { useEffect, useState } from 'react';
import { getPrescription } from '../api';
import { Loader, Printer, ArrowLeft, HeartPulse, Footprints, Thermometer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Prescription() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getPrescription();
                setData(res);
            } catch (err) {
                setError(err.response?.data?.detail || "Failed to load prescription.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center">
            <Loader className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-zinc-400">Generating your automated prescription...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-2xl font-bold text-danger mb-2">Error</h2>
            <p className="text-zinc-400 mb-6">{error}</p>
            <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-colors">Go Back to Dashboard</button>
        </div>
    );

    const { user, latest_data, suggestions } = data;

    return (
        <div className="min-h-screen bg-zinc-900 text-zinc-100 p-4 md:p-8 print:p-0 print:bg-white print:text-black">
            {/* Header / Controls */}
            <div className="max-w-4xl mx-auto mb-8 flex justify-between items-center print:hidden">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </button>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold transition-all shadow-lg shadow-primary/20"
                >
                    <Printer className="w-5 h-5" /> Print Prescription
                </button>
            </div>

            {/* Prescription Paper */}
            <div className="max-w-4xl mx-auto bg-white text-zinc-900 shadow-2xl rounded-[40px] overflow-hidden border border-zinc-200 print:shadow-none print:border-none print:rounded-none min-h-[1100px] flex flex-col">

                {/* Top Banner Color */}
                <div className="h-6 bg-gradient-to-r from-primary via-secondary to-primary" />

                {/* Header Section */}
                <div className="p-8 md:p-12 flex flex-col md:flex-row justify-between items-start gap-8 border-b-2 border-zinc-100">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-black text-primary tracking-tight">HealthTracker Pro</h1>
                        <p className="text-zinc-500 font-medium">Digital Medical Assistant</p>
                        <div className="pt-4 text-sm text-zinc-400 space-y-1">
                            <p>Bangladesh Medical District</p>
                            <p>Dhaka, Bangladesh</p>
                            <p>+880 123 456 789</p>
                        </div>
                    </div>

                    <div className="text-right space-y-2 self-end md:self-auto">
                        <h2 className="text-xl font-bold">{user.username}</h2>
                        <p className="text-zinc-500 text-sm">{user.address || "Address: Not Provided"}</p>
                        <p className="text-zinc-500 text-sm">{user.email || "Email: Not Provided"}</p>
                        <p className="text-zinc-500 text-sm">{user.contact_num || "Phone: Not Provided"}</p>
                    </div>
                </div>

                {/* Patient Info Bar */}
                <div className="px-8 py-6 bg-zinc-50 flex flex-wrap gap-8 text-sm font-bold border-b border-zinc-100">
                    <div className="flex gap-2"><span className="text-zinc-400 uppercase">Age:</span> {user.age || "N/A"}</div>
                    <div className="flex gap-2"><span className="text-zinc-400 uppercase">Sex:</span> {user.sex || "N/A"}</div>
                    <div className="flex gap-2 ml-auto"><span className="text-zinc-400 uppercase">Date:</span> {new Date(latest_data.log_date).toLocaleDateString()}</div>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-8 md:p-12 flex relative">

                    {/* RX Symbol Watermark/Icon */}
                    <div className="absolute top-12 left-12 opacity-5 pointer-events-none">
                        <h1 className="text-[200px] font-black italic">Rx</h1>
                    </div>

                    <div className="relative z-10 w-full space-y-12">
                        <div className="text-6xl font-serif text-primary italic mb-8">Rx</div>

                        {/* Health Matrix Grid */}
                        <div className="grid md:grid-cols-3 gap-8 mb-12">
                            <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-100">
                                <div className="flex items-center gap-3 mb-4 text-primary">
                                    <HeartPulse className="w-6 h-6" />
                                    <span className="font-bold text-sm uppercase tracking-widest text-zinc-400">Blood Pressure</span>
                                </div>
                                <div className="text-3xl font-black text-zinc-800">{latest_data.blood_pressure}</div>
                                <p className="text-sm mt-2 text-zinc-500">{suggestions.bp_suggestion}</p>
                            </div>

                            <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-100">
                                <div className="flex items-center gap-3 mb-4 text-secondary">
                                    <Footprints className="w-6 h-6" />
                                    <span className="font-bold text-sm uppercase tracking-widest text-zinc-400">Daily Steps</span>
                                </div>
                                <div className="text-3xl font-black text-zinc-800">{latest_data.daily_step.toLocaleString()}</div>
                                <p className="text-sm mt-2 text-zinc-500">{suggestions.steps_suggestion}</p>
                            </div>

                            <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-100">
                                <div className="flex items-center gap-3 mb-4 text-warning">
                                    <Thermometer className="w-6 h-6" />
                                    <span className="font-bold text-sm uppercase tracking-widest text-zinc-400">Environment</span>
                                </div>
                                <div className="text-3xl font-black text-zinc-800">{latest_data.enviroment}</div>
                                <p className="text-sm mt-2 text-zinc-500">{suggestions.misc_suggestion}</p>
                            </div>
                        </div>

                        {/* Suggestions Section */}
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold border-b pb-2 border-zinc-100">Medical Suggestions & Report</h3>
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                                    <p className="text-zinc-600 leading-relaxed font-medium">
                                        Your Blood Pressure reading of <span className="text-zinc-900 font-bold">{latest_data.blood_pressure}</span> indicates that you are currently in a <span className="text-primary font-bold italic">{suggestions.bp_suggestion}</span> state.
                                        Continue monitoring daily for optimal cardiovascular health.
                                    </p>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-2 h-2 rounded-full bg-secondary mt-2 shrink-0" />
                                    <p className="text-zinc-600 leading-relaxed font-medium">
                                        Step Analysis: <span className="text-zinc-900 font-bold">{latest_data.daily_step.toLocaleString()}</span> recorded.
                                        {suggestions.steps_suggestion}. Regular physical activity is essential for long-term health.
                                    </p>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-2 h-2 rounded-full bg-zinc-300 mt-2 shrink-0" />
                                    <p className="text-zinc-600 leading-relaxed font-medium capitalize">
                                        Environmental context: {latest_data.enviroment}. Ensure proper hydration if the temperature or conditions are harsh.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Section */}
                <div className="p-8 md:p-12 border-t border-zinc-100 flex justify-between items-end">
                    <div className="space-y-1">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-tighter">Generated by HealthTracker Pro AI</p>
                        <p className="text-[10px] text-zinc-300">Auth Signature: {user.username.toUpperCase()}-HEALTH-V1</p>
                    </div>
                    <div className="text-right">
                        <div className="w-48 h-[1px] bg-zinc-200 mb-2 ml-auto" />
                        <p className="text-sm font-bold text-zinc-400">Doctor/System Signature</p>
                    </div>
                </div>

                {/* Bottom Accent */}
                <div className="h-4 bg-zinc-100 mt-auto" />
                <div className="h-6 bg-gradient-to-r from-secondary via-primary to-secondary" />
            </div>

            {/* Extra Footer for screen only */}
            <div className="max-w-4xl mx-auto py-8 text-center text-zinc-500 text-sm print:hidden">
                <p>© 2026 HealthTracker Pro. All rights reserved.</p>
            </div>

            <style>{`
                @media print {
                    @page {
                        margin: 0;
                        size: auto;
                    }
                    body {
                        background-color: white !important;
                        -webkit-print-color-adjust: exact;
                    }
                    .print-m-0 {
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                }
            `}</style>
        </div>
    );
}
