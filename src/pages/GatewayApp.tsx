import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Smartphone, Wifi, Battery, Phone, PhoneOff, ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const SOCKET_SERVER = import.meta.env.VITE_SOCKET_SERVER || 'http://localhost:3001';

const GatewayApp: React.FC = () => {
    const [pairingCode, setPairingCode] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [incomingCall, setIncomingCall] = useState<string | null>(null);
    const [isCalling, setIsCalling] = useState(false);
    const [socket, setSocket] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const s = io(SOCKET_SERVER);
        setSocket(s);

        s.on('connect', () => console.log('Connected to signaling server'));

        s.on('incoming-call-request', ({ phoneNumber }: { phoneNumber: string }) => {
            setIncomingCall(phoneNumber);
        });

        return () => {
            s.disconnect();
        };
    }, []);

    const handleRegister = async () => {
        if (!pairingCode || !socket) return;
        setLoading(true);

        try {
            // Check if pairing code exists in profiles
            const { data: profile, error } = await supabase
                .from('profiles')
                .select('id')
                .eq('pairing_code', pairingCode)
                .single();

            if (error || !profile) {
                alert('Invalid pairing code. Please check your dashboard.');
                return;
            }

            // Register/Update Gateway in DB
            const { error: gwError } = await supabase
                .from('gateways')
                .upsert({
                    user_id: profile.id,
                    pairing_code: pairingCode,
                    device_name: 'iPhone Simulator',
                    status: 'Online',
                    last_seen: new Date().toISOString()
                }, { onConflict: 'user_id,pairing_code' });

            if (gwError) throw gwError;

            socket.emit('register-gateway', pairingCode);
            setIsConnected(true);
            localStorage.setItem('gw_code', pairingCode);
        } catch (err) {
            console.error('Pairing error:', err);
            alert('Failed to pair. Database connection error.');
        } finally {
            setLoading(false);
        }
    };

    const acceptCall = () => {
        setIsCalling(true);
        setIncomingCall(null);
    };

    const rejectCall = () => {
        setIncomingCall(null);
        setIsCalling(false);
    };

    return (
        <div className="mobile-emulator-bg">
            <Link to="/" className="back-btn"><ArrowLeft /> Exit Simulator</Link>

            <div className="iphone-frame">
                <div className="iphone-screen">
                    <div className="status-bar">
                        <span className="time">9:41</span>
                        <div className="icons">
                            <Wifi size={14} />
                            <Battery size={14} />
                        </div>
                    </div>

                    {!isConnected ? (
                        <div className="app-home fade-in">
                            <div className="app-logo">
                                <Phone fill="white" size={48} />
                            </div>
                            <h2>CloudBridge Gateway</h2>
                            <p>Enter pairing code from web dashboard</p>
                            <input
                                type="text"
                                placeholder="PAIR-ABC-XYZ"
                                value={pairingCode}
                                onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
                                disabled={loading}
                            />
                            <button className="connect-btn" onClick={handleRegister} disabled={loading}>
                                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Pair Device'}
                            </button>
                        </div>
                    ) : incomingCall ? (
                        <div className="incoming-screen pulse">
                            <div className="caller-avatar">
                                <Phone size={64} color="white" />
                            </div>
                            <div className="caller-info">
                                <h3>CloudBridge Dialer</h3>
                                <span>Calling: {incomingCall}</span>
                            </div>
                            <div className="call-actions">
                                <button className="decline" onClick={rejectCall}><PhoneOff fill="white" /></button>
                                <button className="accept" onClick={acceptCall}><Phone fill="white" /></button>
                            </div>
                        </div>
                    ) : isCalling ? (
                        <div className="active-call-screen">
                            <div className="caller-info">
                                <h3>In Call</h3>
                                <span>{incomingCall || 'Ongoing Call'}</span>
                                <div className="timer">00:12</div>
                            </div>
                            <button className="end-call" onClick={() => setIsCalling(false)}>
                                <PhoneOff fill="white" />
                            </button>
                        </div>
                    ) : (
                        <div className="gateway-dashboard">
                            <div className="active-glow"></div>
                            <Smartphone size={80} color="var(--primary)" />
                            <h2>Gateway Online</h2>
                            <p>Ready to bridge calls</p>
                            <div className="device-stats">
                                <span>Pairing: {pairingCode}</span>
                                <span>Signal: Strong</span>
                            </div>
                            <button className="disconnect-btn" onClick={() => setIsConnected(false)}>Unpair</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GatewayApp;
