import React, { useState, useEffect } from 'react';
import { Search, Download, Filter, MoreVertical, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const History: React.FC = () => {
    const [search, setSearch] = useState('');
    const [calls, setCalls] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCalls();
    }, []);

    const fetchCalls = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('call_logs')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCalls(data || []);
        } catch (err) {
            console.error('Error fetching call history:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleString();
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const filteredCalls = calls.filter(c => c.phone_number.includes(search));

    return (
        <div className="history-view fade-in">
            <div className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1>Call History</h1>
                    <p>Review and manage your past conversations</p>
                </div>
                <button className="export-btn">
                    <Download size={18} /> Export CSV
                </button>
            </div>

            <div className="history-toolbar glass-panel">
                <div className="search-box">
                    <Search size={18} color="var(--text-dim)" />
                    <input
                        type="text"
                        placeholder="Search by number..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="filter-btn">
                    <Filter size={18} /> Filter
                </button>
            </div>

            <div className="history-table-container glass-panel">
                {loading ? (
                    <div className="loading-state" style={{ padding: '4rem', textAlign: 'center' }}>
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                        <p style={{ marginTop: '1rem', color: 'var(--text-dim)' }}>Loading history...</p>
                    </div>
                ) : (
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Phone Number</th>
                                <th>Date & Time</th>
                                <th>Duration</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCalls.length > 0 ? filteredCalls.map(call => (
                                <tr key={call.id}>
                                    <td className="font-bold">{call.phone_number}</td>
                                    <td className="text-dim">{formatDate(call.created_at)}</td>
                                    <td className="text-dim">{formatDuration(call.duration_seconds)}</td>
                                    <td>
                                        <span className={`status-pill ${call.status.toLowerCase().replace(' ', '-')}`}>
                                            {call.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-btns">
                                            <button className="icon-btn"><MoreVertical size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-dim)' }}>
                                        No calling history found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default History;
