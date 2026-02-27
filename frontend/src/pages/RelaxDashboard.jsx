import React from 'react';
import { Link } from 'react-router-dom';
import { useRelax } from '../context/RelaxContext';
import { Wind, Eye, Flower, Waves, Brain } from 'lucide-react';
import './activities/activities.css';

export default function RelaxDashboard() {
    const { points } = useRelax();

    const activities = [
        {
            id: 'breathing',
            title: '4-7-8 Breathing',
            desc: 'Animated circle guiding your breath to reduce stress.',
            path: '/relax/breathing',
            icon: <Wind size={24} color="#6c8fff" />,
            color: '#6c8fff',
        },
        {
            id: 'eye-exercises',
            title: '20-20-20 Eye Exercises',
            desc: 'Relieve digital eye strain with guided movements.',
            path: '/relax/eye-exercises',
            icon: <Eye size={24} color="#f59e0b" />,
            color: '#f59e0b',
        },
        {
            id: 'grounding',
            title: '5-4-3-2-1 Grounding',
            desc: 'Reconnect with your surroundings to calm anxiety.',
            path: '/relax/grounding',
            icon: <Flower size={24} color="#10b981" />,
            color: '#10b981',
        },
        {
            id: 'meditation',
            title: 'Guided Meditation',
            desc: 'Short focused mindfulness sessions.',
            path: '/relax/meditation',
            icon: <Waves size={24} color="#8b5cf6" />,
            color: '#8b5cf6',
        },
        {
            id: 'pmr',
            title: 'Progressive Muscle Relaxation',
            desc: 'Tense and release muscle groups for physical calm.',
            path: '/relax/pmr',
            icon: <Brain size={24} color="#ec4899" />,
            color: '#ec4899',
        },
    ];

    return (
        <div className="activity-page">
            <Link to="/" className="relax-back-btn" aria-label="Back to Home">
                &larr; Back to Home
            </Link>

            <div className="activity-hero">
                <h1 className="activity-h1">Relaxation Activities</h1>
                <p className="activity-subtitle">Total Wellness Points: <strong>{points}</strong></p>

                <div className="activities-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                    {activities.map((act) => (
                        <Link to={act.path} key={act.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div className="activity-card" style={{ padding: '1.5rem', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', transition: 'transform 0.2s', cursor: 'pointer' }}>
                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                    <div style={{ background: `${act.color}22`, padding: '0.75rem', borderRadius: '50%', marginRight: '1rem' }}>
                                        {act.icon}
                                    </div>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>{act.title}</h3>
                                </div>
                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem', lineHeight: '1.5' }}>{act.desc}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
