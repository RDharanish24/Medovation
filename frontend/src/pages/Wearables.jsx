import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Watch, Activity, Smartphone, HeartPulse, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import './activities/activities.css';

export default function Wearables() {
    const [connections, setConnections] = useState({
        apple: false,
        google: false,
        oura: false,
        garmin: false,
        fitbit: false,
    });

    const [syncing, setSyncing] = useState(null);

    const handleConnect = (brand) => {
        if (connections[brand]) {
            // Disconnect
            setConnections((prev) => ({ ...prev, [brand]: false }));
            toast(`${formatName(brand)} disconnected.`);
            return;
        }

        // Simulate connection flow
        setSyncing(brand);
        setTimeout(() => {
            setSyncing(null);
            toast.info(`${formatName(brand)} logic is coming soon!`);
        }, 1200);
    };

    const formatName = (key) => {
        const names = {
            apple: 'Apple Health',
            google: 'Google Fit',
            oura: 'Oura Ring',
            garmin: 'Garmin Connect',
            fitbit: 'Fitbit',
        };
        return names[key];
    };

    const getStatusDisplay = (brand) => {
        if (syncing === brand) {
            return (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#6366f1', fontSize: '0.9rem', fontWeight: '600' }}>
                    <RefreshCw size={14} className="spin-anim" /> Syncing...
                </span>
            );
        }
        if (connections[brand]) {
            return (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontSize: '0.9rem', fontWeight: '600' }}>
                    <CheckCircle2 size={16} /> Connected
                </span>
            );
        }
        return null;
    };

    const brands = [
        {
            id: 'apple',
            name: 'Apple Health',
            icon: <HeartPulse size={24} color="#ef4444" />,
            desc: 'Sync steps, heart rate, and workouts directly from your iPhone and Apple Watch.',
        },
        {
            id: 'google',
            name: 'Google Fit',
            icon: <Activity size={24} color="#3b82f6" />,
            desc: 'Import daily activity and health metrics from your Android devices and Wear OS.',
        },
        {
            id: 'oura',
            name: 'Oura Ring',
            icon: <span style={{ fontSize: '24px', lineHeight: 1 }}>💍</span>, // Fallback emoji for specific hardware
            desc: 'Connect for detailed sleep architecture, readiness score, and continuous temperature tracking.',
        },
        {
            id: 'garmin',
            name: 'Garmin Connect',
            icon: <Watch size={24} color="#1e293b" />,
            desc: 'Import rigorous workout data, Body Battery, and stress metrics from your Garmin devices.',
        },
        {
            id: 'fitbit',
            name: 'Fitbit',
            icon: <Smartphone size={24} color="#06b6d4" />,
            desc: 'Bring in steps, active zone minutes, and sleep stages from your Fitbit tracker or smartwatch.',
        },
    ];

    return (
        <div className="activity-page">
            <Link to="/" className="relax-back-btn" aria-label="Back to Home">
                &larr; Back to Dashboard
            </Link>

            <div className="activity-hero" style={{ textAlign: 'center', maxWidth: '850px', margin: '0 auto', paddingTop: '3rem' }}>

                <h1 className="activity-h1" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Device Integrations</h1>
                <p className="activity-subtitle" style={{ fontSize: '1.2rem', color: '#64748b', lineHeight: '1.6', marginBottom: '3rem' }}>
                    Connect your favorite wearables and health apps to automatically sync your vital data into HealthMonitor.
                </p>

                <div className="activities-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', textAlign: 'left' }}>

                    {brands.map((b) => (
                        <div key={b.id} className="activity-card" style={{ padding: '1.5rem', borderRadius: '16px', background: connections[b.id] ? '#f0fdf4' : '#f8fafc', border: `1px solid ${connections[b.id] ? '#bbf7d0' : '#e2e8f0'}`, transition: 'all 0.3s' }}>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{ background: '#fff', padding: '0.5rem', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                                        {b.icon}
                                    </div>
                                    <div>
                                        <h3 style={{ margin: '0 0 0.2rem 0', fontSize: '1.2rem', color: '#1e293b' }}>
                                            {b.name}
                                        </h3>
                                        <div style={{ minHeight: '20px' }}>
                                            {getStatusDisplay(b.id)}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    className={connections[b.id] ? "btn-ghost" : "btn-primary"}
                                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', minWidth: '100px' }}
                                    onClick={() => handleConnect(b.id)}
                                    disabled={syncing === b.id}
                                >
                                    {connections[b.id] ? 'Disconnect' : 'Connect'}
                                </button>
                            </div>

                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                {b.desc}
                            </p>

                            {connections[b.id] && (
                                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #dcfce7', fontSize: '0.85rem', color: '#166534', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Last synced: Just now</span>
                                    <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }} onClick={() => handleConnect(b.id)}>
                                        <RefreshCw size={12} /> Sync
                                    </span>
                                </div>
                            )}

                        </div>
                    ))}

                </div>

                <style>{`
          .spin-anim {
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            100% { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        </div>
    );
}
