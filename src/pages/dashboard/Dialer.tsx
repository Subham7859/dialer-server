import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, Mic, User, Loader2 } from 'lucide-react';
import { socket, initializeSocket, disconnectSocket, getSocketUrl } from '../../lib/socket';
import { supabase } from '../../lib/supabase';

const Dialer: React.FC = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isCalling, setIsCalling] = useState(false);
    const [callStatus, setCallStatus] = useState('Idle');
    const [timer, setTimer] = useState(0);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [socketConnected, setSocketConnected] = useState(false);

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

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

                // Initialize socket connection
                initializeSocket(session.user.id);
            }
            setLoading(false);
        };
        init();

        // Socket event listeners
        socket.on('connect', () => {
            console.log('Connected to server:', getSocketUrl());
            setSocketConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('Disconnected from server');
            setSocketConnected(false);
        });

        socket.on('call-error', ({ message }: { message: string }) => {
            setCallStatus(message);
            setTimeout(() => {
                setIsCalling(false);
                setCallStatus('Idle');
            }, 3000);
        });

        socket.on('call-initiated', () => {
            console.log('Call initiated successfully');
        });

        return () => {
            disconnectSocket();
        };
    }, []);

    const handleKeyPress = (key: string) => {
        if (phoneNumber.length < 15) {
            setPhoneNumber(prev => prev + key);
        }
    };

    const startCall = async () => {
        if (!phoneNumber || !user || !socketConnected) {
            setCallStatus('Gateway offline');
            return;
        }

        setIsCalling(true);
        setCallStatus('Connecting via Gateway...');

        // LOG TO SUPABASE
        await supabase
            .from('call_logs')
            .insert([{
                user_id: user.id,
                phone_number: phoneNumber,
                status: 'Connecting',
                direction: 'Outbound'
            }]);

        // REAL-TIME SIGNALING
        socket.emit('initiate-call', {
            pairingCode: user.pairing_code,
            phoneNumber: phoneNumber
        });

        setTimeout(() => setCallStatus('Ringing...'), 1500);
        setTimeout(() => {
            setCallStatus('In Call');
            setTimer(0);
        }, 3500);
    };

    const endCall = async () => {
        // Update log with final duration
        if (user && phoneNumber) {
            await supabase
                .from('call_logs')
                .update({
                    duration_seconds: timer,
                    status: 'Connected'
                })
                .eq('user_id', user.id)
                .is('duration_seconds', 0) // Target the most recent active call
                .order('created_at', { ascending: false })
                .limit(1);
        }

        setIsCalling(false);
        setCallStatus('Idle');
        setPhoneNumber('');
        setTimer(0);
    };

    useEffect(() => {
        let interval: any;
        if (callStatus === 'In Call') {
            interval = setInterval(() => {
                setTimer(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [callStatus]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) return <div style={{ padding: '2rem' }}><Loader2 className="animate-spin" /></div>;

    return (
        <div className="dialer-view fade-in">
            <div className="view-header">
                <h1>Web Dialer</h1>
                <p>Make a call through your mobile gateway</p>
            </div>

            <div className="dialer-layout">
                <div className="dialer-main glass-panel">
                    <div className="phone-display">
                        <input
                            type="text"
                            value={phoneNumber}
                            readOnly
                            placeholder="Enter number..."
                            className="number-input"
                        />
                        {phoneNumber && (
                            <button className="clear-btn" onClick={() => setPhoneNumber(phoneNumber.slice(0, -1))}>
                                &lback;
                            </button>
                        )}
                    </div>

                    <div className="keypad">
                        {keys.map(key => (
                            <button
                                key={key}
                                className="key-btn"
                                onClick={() => handleKeyPress(key)}
                                disabled={isCalling}
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    <div className="dialer-actions">
                        {!isCalling ? (
                            <button className="call-btn" onClick={startCall} disabled={!phoneNumber}>
                                <Phone fill="white" />
                            </button>
                        ) : (
                            <button className="hangup-btn" onClick={endCall}>
                                <PhoneOff fill="white" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="dialer-status glass-panel">
                    <div className="active-call-info">
                        <div className={`status-indicator ${callStatus.toLowerCase().replace(' ', '-')}`}>
                            {callStatus}
                        </div>
                        {isCalling && (
                            <div className="call-details">
                                <div className="participant">
                                    <div className="avatar">
                                        <User size={32} />
                                    </div>
                                    <h3>{phoneNumber}</h3>
                                    <span>Calling via Personal Gateway</span>
                                </div>

                                {callStatus === 'In Call' && (
                                    <div className="call-timer">{formatTime(timer)}</div>
                                )}

                                <div className="call-controls">
                                    <button className="control-btn"><Mic size={20} /></button>
                                </div>
                            </div>
                        )}
                        {!isCalling && (
                            <div className="idle-state">
                                <Phone size={48} color="var(--text-dim)" opacity={0.2} />
                                <p>Ready to connect</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dialer;
