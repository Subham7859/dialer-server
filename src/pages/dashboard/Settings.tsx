import React, { useState, useEffect } from 'react';
import { User, Shield, CreditCard, Bell, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const Settings: React.FC = () => {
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
                setUser({ ...profile, email: session.user.email });
            }
            setLoading(false);
        };
        init();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div className="settings-view fade-in">
            <div className="view-header">
                <h1>Account Settings</h1>
                <p>Manage your profile, subscription, and preferences</p>
            </div>

            <div className="settings-grid">
                <div className="settings-card glass-panel">
                    <h3><User size={20} color="var(--primary)" /> Profile Information</h3>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Full Name</span>
                            <small>{user?.full_name || 'N/A'}</small>
                        </div>
                        <button className="secondary-btn">Edit</button>
                    </div>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Email Address</span>
                            <small>{user?.email || 'N/A'}</small>
                        </div>
                        <button className="secondary-btn">Change</button>
                    </div>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Account ID</span>
                            <small>{user?.id || 'N/A'}</small>
                        </div>
                    </div>
                </div>

                <div className="settings-card glass-panel">
                    <h3><CreditCard size={20} color="var(--secondary)" /> Subscription Plan</h3>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Current Plan</span>
                            <small>{user?.current_plan || 'Free'} ({user?.minutes_remaining || 0} mins left)</small>
                        </div>
                        <button className="primary-cta" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>Upgrade to Pro</button>
                    </div>
                </div>

                <div className="settings-card glass-panel">
                    <h3><Bell size={20} color="var(--warning)" /> Notifications</h3>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Email Notifications</span>
                            <small>Get alerts for gateway disconnection</small>
                        </div>
                        <div className="toggle-placeholder">ENABLED</div>
                    </div>
                </div>

                <div className="settings-card glass-panel" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
                    <h3 style={{ color: 'var(--error)' }}><Shield size={20} /> Security</h3>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span>Two-Factor Authentication</span>
                            <small>Add an extra layer of security to your account</small>
                        </div>
                        <button className="secondary-btn">Enable</button>
                    </div>
                    <div className="settings-row">
                        <div className="settings-label">
                            <span style={{ color: 'var(--error)' }}>Delete Account</span>
                            <small>Permanently remove your account and all data</small>
                        </div>
                        <button className="logout-btn" style={{ width: 'auto', border: '1px solid var(--error)' }}>Terminate</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
