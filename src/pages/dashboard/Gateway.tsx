import React, { useState, useEffect } from 'react';
import { Smartphone, Wifi, ShieldCheck, Activity, Power, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const Gateway: React.FC = () => {
    const [gateways, setGateways] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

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
                await fetchGateways(session.user.id);
            }
            setLoading(false);
        };
        init();
    }, []);

    const fetchGateways = async (userId: string) => {
        const { data } = await supabase
            .from('gateways')
            .select('*')
            .eq('user_id', userId);
        setGateways(data || []);
    };

    const toggleGateway = async (gw: any) => {
        const newStatus = gw.status === 'Online' ? 'Offline' : 'Online';
        await supabase
            .from('gateways')
            .update({ status: newStatus })
            .eq('id', gw.id);
        await fetchGateways(user.id);
    };

    if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div className="gateway-view fade-in">
            <div className="view-header">
                <h1>Gateway Management</h1>
                <p>Manage your linked mobile devices</p>
            </div>

            <div className="gateway-grid">
                {gateways.length > 0 ? gateways.map(gw => (
                    <div key={gw.id} className="device-card glass-panel">
                        <div className="device-header">
                            <div className={`status-badge ${gw.status.toLowerCase()}`}>
                                {gw.status}
                            </div>
                            <Smartphone size={64} color="var(--primary)" />
                        </div>

                        <div className="device-info">
                            <h2>{gw.device_name || 'Generic Device'}</h2>
                            <p>Last seen: {new Date(gw.last_seen).toLocaleString()}</p>
                        </div>

                        <div className="device-metrics">
                            <div className="metric"><Wifi size={18} /><span>Live Connection</span></div>
                            <div className="metric"><Activity size={18} /><span>Active Session</span></div>
                        </div>

                        <button
                            className={`action-btn ${gw.status === 'Online' ? 'danger' : 'success'}`}
                            onClick={() => toggleGateway(gw)}
                        >
                            <Power size={18} />
                            {gw.status === 'Online' ? 'Disconnect Gateway' : 'Reconnect Gateway'}
                        </button>
                    </div>
                )) : (
                    <div className="device-card glass-panel empty">
                        <div className="device-header">
                            <Smartphone size={64} color="var(--text-dim)" opacity={0.3} />
                        </div>
                        <div className="device-info">
                            <div className="status-badge offline" style={{ marginBottom: '1rem' }}>None Linked</div>
                            <h2>No Devices Paired</h2>
                            <p>Pair your mobile device using the code below.</p>
                        </div>
                    </div>
                )}

                <div className="gateway-settings">
                    <div className="settings-card glass-panel">
                        <h3><ShieldCheck size={20} color="var(--primary)" /> Security & Pairing</h3>
                        <p>Your current active pairing code. Use this to link new devices.</p>
                        <div className="pairing-display">
                            <code>{user?.pairing_code || '--- ---'}</code>
                            <button className="secondary-btn">Regenerate</button>
                        </div>
                        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', border: '1px solid var(--primary)' }}>
                            <p style={{ color: 'var(--text-main)', marginBottom: '8px', fontSize: '0.875rem', fontWeight: 600 }}>Testing the SaaS flow?</p>
                            <a href="/gateway-simulator" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700 }}>Open Mobile Gateway Simulator &rarr;</a>
                        </div>
                    </div>

                    <div className="settings-card glass-panel warning">
                        <h3><AlertCircle size={20} color="var(--warning)" /> Gateway Health</h3>
                        <p>Keep the app running in the background for best performance.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Gateway;
