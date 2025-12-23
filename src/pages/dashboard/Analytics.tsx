import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase } from '../../lib/supabase';
import { Loader2 } from 'lucide-react';

const Analytics: React.FC = () => {
    const [outcomeData, setOutcomeData] = useState<any[]>([]);
    const [talkTimeData, setTalkTimeData] = useState<any[]>([]);
    const [topContacts, setTopContacts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data: calls } = await supabase
                .from('call_logs')
                .select('*')
                .eq('user_id', session.user.id);

            if (calls) {
                // Outcomes
                const outcomes = [
                    { name: 'Connected', value: calls.filter(c => c.status === 'Connected').length, color: '#10b981' },
                    { name: 'No Answer', value: calls.filter(c => c.status === 'No Answer').length, color: '#f59e0b' },
                    { name: 'Busy', value: calls.filter(c => c.status === 'Busy' || c.status === 'Failed').length, color: '#ef4444' },
                ];
                setOutcomeData(outcomes.filter(o => o.value > 0));

                // Talk Time (last 7 days)
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const last7 = Array.from({ length: 7 }, (_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    return { day: days[d.getDay()], date: d.toISOString().split('T')[0], mins: 0 };
                }).reverse();

                calls.forEach(c => {
                    const cDate = c.created_at.split('T')[0];
                    const d = last7.find(l => l.date === cDate);
                    if (d) d.mins += Math.floor((c.duration_seconds || 0) / 60);
                });
                setTalkTimeData(last7);

                // Top Contacts
                const groups: any = {};
                calls.forEach(c => {
                    groups[c.phone_number] = (groups[c.phone_number] || 0) + 1;
                });
                const top = Object.entries(groups)
                    .map(([number, count]: any) => ({ number, count }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 4);
                setTopContacts(top);
            }
            setLoading(false);
        };
        fetchAnalytics();
    }, []);

    if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div className="analytics-view fade-in">
            <div className="view-header">
                <h1>Detailed Analytics</h1>
                <p>Analyze your calling performance and patterns</p>
            </div>

            {talkTimeData.some(d => d.mins > 0) || outcomeData.length > 0 ? (
                <div className="analytics-grid">
                    <div className="analytics-card glass-panel wide">
                        <h3>Talk Time Distribution (Minutes)</h3>
                        <div style={{ width: '100%', height: 300, marginTop: '2rem' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={talkTimeData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="day" stroke="#94a3b8" />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip
                                        contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                    />
                                    <Bar dataKey="mins" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="analytics-card glass-panel">
                        <h3>Call Outcomes</h3>
                        <div style={{ width: '100%', height: 300, marginTop: '2rem' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={outcomeData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {outcomeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="pie-legend">
                                {outcomeData.map(item => (
                                    <div key={item.name} className="legend-item">
                                        <span className="dot" style={{ background: item.color }}></span>
                                        <span className="name">{item.name}</span>
                                        <span className="val">{item.value} calls</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="analytics-card glass-panel">
                        <h3>Top Contacts</h3>
                        <div className="top-contacts-list">
                            {topContacts.length > 0 ? topContacts.map(contact => (
                                <ContactItem key={contact.number} name={contact.number} calls={contact.count} />
                            )) : <p className="text-dim">No records yet</p>}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-dim)' }}>No live analytics available yet. Start making calls to see your data!</p>
                </div>
            )}
        </div>
    );
};

const ContactItem = ({ name, calls }: any) => (
    <div className="contact-item">
        <div className="contact-info">
            <span className="contact-name">{name}</span>
            <span className="contact-stats">{calls} total calls</span>
        </div>
        <div className="contact-bar-bg">
            <div className="contact-bar-fill" style={{ width: `${Math.min((calls / 10) * 100, 100)}%` }}></div>
        </div>
    </div>
);

export default Analytics;
