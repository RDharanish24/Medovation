/**
 * Meditation.jsx  – /relax/meditation
 * 5-minute guided timer + optional webcam feed (client-side only).
 * Shows privacy consent modal before enabling camera. +20 pts on completion.
 */

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Brain, CheckCircle, Camera, CameraOff, ShieldCheck } from 'lucide-react';
import Webcam from 'react-webcam';
import { toast } from 'sonner';
import { useRelax } from '../../context/RelaxContext.jsx';
import './activities.css';

const POINTS = 20;
const SESSION_SECS = 5 * 60; // 5 minutes

// Guided cues shown at intervals through the session
const CUES = [
    { at: 0, text: 'Find a comfortable position and gently close your eyes.' },
    { at: 60, text: 'Focus on your breath. In through the nose, out through the mouth.' },
    { at: 120, text: 'Let any thoughts pass like clouds. Return to your breath.' },
    { at: 180, text: 'Scan your body from head to toe — release any tension you notice.' },
    { at: 240, text: 'Almost there. Enjoy the silence. You are safe and at peace.' },
    { at: 290, text: 'Gently bring your awareness back to the room. Well done.' },
];

function fmtTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ── Privacy Consent Modal ─────────────────────────────────────────────────

function ConsentModal({ onAccept, onDecline }) {
    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-title"
        >
            <motion.div
                className="modal-box glass"
                initial={{ scale: 0.9, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 30 }}
            >
                <ShieldCheck size={40} color="#4ecdc4" style={{ marginBottom: '0.75rem' }} />
                <h2 id="consent-title">Camera Privacy Notice</h2>
                <ul className="consent-list">
                    <li>📷 Your camera feed is processed <strong>entirely in your browser</strong>.</li>
                    <li>🔒 No video data is uploaded, stored, or shared with anyone.</li>
                    <li>✅ The webcam view is only displayed for your own self-awareness.</li>
                    <li>❌ You can decline and meditate without the camera.</li>
                </ul>
                <div className="consent-actions">
                    <button id="consent-accept" className="btn-primary" onClick={onAccept}>
                        <Camera size={16} /> Enable Camera
                    </button>
                    <button className="btn-ghost" onClick={onDecline}>
                        <CameraOff size={16} /> Meditate Without Camera
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ── Main Component ────────────────────────────────────────────────────────

export default function Meditation() {
    const { completeActivity, cycles } = useRelax();

    const [phase, setPhase] = useState('idle');   // 'idle' | 'consent' | 'session' | 'done'
    const [cameraAllowed, setCameraAllowed] = useState(false);
    const [timeLeft, setTimeLeft] = useState(SESSION_SECS);
    const [currentCue, setCurrentCue] = useState(CUES[0].text);
    const intervalRef = useRef(null);

    const elapsed = SESSION_SECS - timeLeft;
    const progress = (elapsed / SESSION_SECS) * 100;

    // ── Timer / cue engine ──────────────────────────────────────────────────
    useEffect(() => {
        if (phase !== 'session') return;

        intervalRef.current = setInterval(() => {
            setTimeLeft((t) => {
                const newElapsed = SESSION_SECS - t + 1;

                // Fire relevant cue
                const cue = [...CUES].reverse().find((c) => c.at <= newElapsed);
                if (cue) setCurrentCue(cue.text);

                if (t <= 1) {
                    clearInterval(intervalRef.current);
                    setPhase('done');
                    completeActivity('meditation', POINTS);
                    toast.success(`🧘 Meditation complete! +${POINTS} pts earned`, { duration: 4000 });
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(intervalRef.current);
    }, [phase, completeActivity]);

    const handleStart = () => setPhase('consent');

    const handleConsentAccept = () => {
        setCameraAllowed(true);
        setPhase('session');
        setTimeLeft(SESSION_SECS);
    };

    const handleConsentDecline = () => {
        setCameraAllowed(false);
        setPhase('session');
        setTimeLeft(SESSION_SECS);
    };

    const handleStop = () => {
        clearInterval(intervalRef.current);
        setPhase('idle');
        setTimeLeft(SESSION_SECS);
        setCameraAllowed(false);
    };

    const totalCompleted = cycles.meditation ?? 0;

    return (
        <div className="activity-page">
            <Link to="/relax" className="relax-back-btn">
                <ArrowLeft size={16} /> Back to Activities
            </Link>

            <div className="activity-hero">
                <div className="activity-title-row">
                    <div className="activity-icon-lg" style={{ background: 'rgba(182,124,255,0.18)' }}>
                        <Brain size={34} color="#b67cff" />
                    </div>
                    <div>
                        <h1 className="activity-h1">Guided Meditation</h1>
                        <p className="activity-subtitle">
                            {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed · +{POINTS} pts per session
                        </p>
                    </div>
                </div>

                {/* Consent modal */}
                <AnimatePresence>
                    {phase === 'consent' && (
                        <ConsentModal onAccept={handleConsentAccept} onDecline={handleConsentDecline} />
                    )}
                </AnimatePresence>

                {/* Idle */}
                {phase === 'idle' && (
                    <motion.div className="meditation-idle" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="meditation-orb animate-float" />
                        <p className="meditation-tagline">
                            A 5-minute guided session to clear your mind and ground yourself.
                        </p>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
                            Optionally enable your webcam for visual feedback (all client-side &amp; private).
                        </p>
                        <button id="meditation-start-btn" className="btn-primary" onClick={handleStart}
                            style={{ fontSize: '1rem', padding: '0.85rem 2.5rem' }}>
                            <Brain size={18} /> Begin Meditation
                        </button>
                    </motion.div>
                )}

                {/* Active session */}
                {phase === 'session' && (
                    <div className="meditation-session">
                        {/* Circular timer */}
                        <div className="med-timer-wrap" aria-label={`${fmtTime(timeLeft)} remaining`}>
                            <svg className="med-timer-svg" viewBox="0 0 120 120">
                                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                                <circle
                                    cx="60" cy="60" r="52"
                                    fill="none"
                                    stroke="#b67cff"
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 52}`}
                                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
                                    transform="rotate(-90 60 60)"
                                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                                />
                            </svg>
                            <div className="med-timer-text">
                                <span className="med-timer-time">{fmtTime(timeLeft)}</span>
                                <span className="med-timer-label">remaining</span>
                            </div>
                        </div>

                        {/* Guided cue */}
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={currentCue}
                                className="med-cue"
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -12 }}
                            >
                                {currentCue}
                            </motion.p>
                        </AnimatePresence>

                        {/* Webcam feed */}
                        {cameraAllowed && (
                            <div className="med-webcam-wrap" aria-label="Your webcam feed (private, not uploaded)">
                                <div className="med-webcam-badge">
                                    <Camera size={12} /> Live Preview — Private
                                </div>
                                <Webcam
                                    className="med-webcam"
                                    mirrored
                                    audio={false}
                                    videoConstraints={{ facingMode: 'user', width: 320, height: 240 }}
                                />
                            </div>
                        )}

                        <button className="btn-ghost" onClick={handleStop} style={{ marginTop: '1.5rem' }}>
                            End Session Early
                        </button>
                    </div>
                )}

                {/* Done */}
                {phase === 'done' && (
                    <motion.div
                        className="activity-success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <CheckCircle size={40} color="#4ade80" />
                        <h2>Session Complete!</h2>
                        <p>Your mind deserves this rest. You earned <strong>+{POINTS} wellness points</strong>!</p>
                        <div className="success-actions">
                            <button className="btn-primary" onClick={() => { setPhase('idle'); setTimeLeft(SESSION_SECS); }}>
                                Meditate Again
                            </button>
                            <Link to="/relax" className="btn-ghost">Back to Dashboard</Link>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
