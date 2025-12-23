import React, { useState, useEffect } from 'react';
import { Phone, Clock, CheckCircle, Smartphone, Copy, RefreshCw, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '../../lib/supabase';

const Overview: React.FC = () => {
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({
        totalCalls: 0,
        talkTime: '0h 0m',
        successRate: '0%',
        activeGateways: 0
    });
    const [chartData, setChartData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const init = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                setUser(profile);
                await fetchLiveStats(session.user.id);
            }
            setLoading(false);
        };
        init();
    }, []);

    const fetchLiveStats = async (userId: string) => {
        // Fetch Calls
        const { data: calls } = await supabase
            .from('call_logs')
            .select('*')
            .eq('user_id', userId);

        if (calls) {
            const total = calls.length;
            const totalSeconds = calls.reduce((acc, call) => acc + (call.duration_seconds || 0), 0);
            const successful = calls.filter(c => c.status === 'Connected').length;

            const hours = Math.floor(totalSeconds / 3600);
            const mins = Math.floor((totalSeconds % 3600) / 60);

            // Fetch Gateways
            const { data: gws } = await supabase
                .from('gateways')
                .select('*')
                .eq('user_id', userId)
                .eq('status', 'Online');

            setStats({
                totalCalls: total,
                talkTime: `${hours}h ${mins}m`,
                successRate: total > 0 ? `${((successful / total) * 100).toFixed(1)}%` : '0%',
                activeGateways: gws?.length || 0
            });

            // Mock chart data based on real records for the last 7 days
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return {
                    name: days[d.getDay()],
                    date: d.toISOString().split('T')[0],
                    calls: 0
                };
            }).reverse();

            calls.forEach(call => {
                const callDate = call.created_at.split('T')[0];
                const day = last7Days.find(d => d.date === callDate);
                if (day) day.calls++;
            });

            setChartData(last7Days);
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(user?.pairing_code || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="overview-loading" style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 className="animate-spin" size={48} color="var(--primary)" />
            </div>
        );
    }

    return (
        <div className="overview-view fade-in">
            <div className="view-header">
                <h1>Welcome, {user?.full_name || 'User'}</h1>
                <p>Your personal calling gateway is ready.</p>
            </div>

            <div className="stats-grid">
                <StatCard icon={<Phone color="#3b82f6" />} label="Total Calls" value={stats.totalCalls} trend="Live" />
                <StatCard icon={<Clock color="#8b5cf6" />} label="Talk Time" value={stats.talkTime} trend="Live" />
                <StatCard icon={<CheckCircle color="#10b981" />} label="Success Rate" value={stats.successRate} trend="Live" />
                <StatCard icon={<Smartphone color="#f59e0b" />} label="Gateways" value={`${stats.activeGateways} Active`} trend="Stable" />
            </div>

            <div className="overview-bottom">
                <div className="pairing-section glass-panel">
                    <div className="section-title-row">
                        <h3>Personal Gateway Pairing</h3>
                        <button className="refresh-btn" onClick={() => user && fetchLiveStats(user.id)}><RefreshCw size={16} /></button>
                    </div>
                    <p>Use this code in the CloudBridge Mobile App to link your device.</p>
                    <div className="pairing-code-box">
                        <span className="code">{user?.pairing_code || '--- ---'}</span>
                        <button className="copy-btn" onClick={copyCode}>
                            <Copy size={18} color={copied ? 'var(--success)' : 'white'} />
                        </button>
                    </div>
                    <div className="gateway-status-mini">
                        <div className={`status-dot ${stats.activeGateways > 0 ? 'online' : 'offline'}`}></div>
                        <span>{stats.activeGateways > 0 ? 'Device connected & ready' : 'No active gateways detected'}</span>
                    </div>
                </div>

                <div className="chart-section glass-panel">
                    <h3>Weekly Call Activity</h3>
                    <div style={{ width: '100%', height: 200, marginTop: '1rem' }}>
                        <ResponsiveContainer>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                    itemStyle={{ color: '#3b82f6' }}
                                />
                                <Line type="monotone" dataKey="calls" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, trend }: any) => (
    <div className="stat-card glass-panel">
        <div className="stat-icon">{icon}</div>
        <div className="stat-info">
            <span className="stat-label">{label}</span>
            <span className="stat-value">{value}</span>
            <span className={`stat-trend ${trend === 'Live' ? 'up' : ''}`}>{trend}</span>
        </div>
    </div>
);

export default Overview;
