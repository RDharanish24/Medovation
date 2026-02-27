/**
 * Breathing.jsx  – /relax/breathing
 * 4-7-8 Breathing: animated circle, 5 cycles, +10 pts on completion.
 */

import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Wind, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useRelax } from '../../context/RelaxContext.jsx';
import './activities.css';

// ── Phase definitions ───────────────────────────────────────────────────────
const PHASES = [
    { label: 'Inhale', duration: 4, scale: 1.55, color: '#6c8fff', hint: 'Breathe in slowly through your nose' },
    { label: 'Hold', duration: 7, scale: 1.55, color: '#b67cff', hint: 'Hold your breath gently' },
    { label: 'Exhale', duration: 8, scale: 1.00, color: '#4ecdc4', hint: 'Breathe out slowly through your mouth' },
];

const TOTAL_CYCLES = 5;
const POINTS = 10;

// ── Helper: format seconds as m:ss ─────────────────────────────────────────
function fmtTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
}

// ── Component ───────────────────────────────────────────────────────────────
export default function Breathing() {
    const navigate = useNavigate();
    const { completeActivity, cycles } = useRelax();

    const [running, setRunning] = useState(false);
    const [finished, setFinished] = useState(false);
    const [cycleCount, setCycleCount] = useState(0);   // 0-based complete cycles
    const [phaseIdx, setPhaseIdx] = useState(0);
    const [phaseTimer, setPhaseTimer] = useState(PHASES[0].duration);

    const phase = PHASES[phaseIdx];

    // ── Tick ────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!running || finished) return;

        const id = setInterval(() => {
            setPhaseTimer((t) => {
                if (t <= 1) {
                    // Advance phase
                    const nextPhase = (phaseIdx + 1) % PHASES.length;
                    // If we completed one full cycle (back to Inhale after Exhale)
                    if (nextPhase === 0) {
                        const newCount = cycleCount + 1;
                        setCycleCount(newCount);
                        if (newCount >= TOTAL_CYCLES) {
                            setRunning(false);
                            setFinished(true);
                            completeActivity('breathing', POINTS);
                            toast.success(`🌬 Breathing complete! +${POINTS} pts earned`, { duration: 4000 });
                        }
                    }
                    setPhaseIdx(nextPhase);
                    return PHASES[nextPhase].duration;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(id);
    }, [running, finished, phaseIdx, cycleCount, completeActivity]);

    // Keep phaseTimer in sync when phase changes while NOT running
    useEffect(() => {
        if (!running) setPhaseTimer(PHASES[phaseIdx].duration);
    }, [phaseIdx, running]);

    const handleStart = () => {
        setCycleCount(0);
        setPhaseIdx(0);
        setPhaseTimer(PHASES[0].duration);
        setFinished(false);
        setRunning(true);
    };

    const handleStop = () => {
        setRunning(false);
        setPhaseIdx(0);
        setPhaseTimer(PHASES[0].duration);
        setCycleCount(0);
    };

    const totalCompleted = (cycles.breathing ?? 0);

    return (
        <div className="activity-page">
            {/* Back */}
            <Link to="/relax" className="relax-back-btn" aria-label="Back to Relax Dashboard">
                <ArrowLeft size={16} /> Back to Activities
            </Link>

            <div className="activity-hero">
                <div className="activity-title-row">
                    <div className="activity-icon-lg" style={{ background: 'rgba(108,143,255,0.18)' }}>
                        <Wind size={34} color="#6c8fff" />
                    </div>
                    <div>
                        <h1 className="activity-h1">4-7-8 Breathing</h1>
                        <p className="activity-subtitle">
                            {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed · +{POINTS} pts per session
                        </p>
                    </div>
                </div>

                {/* Animated breathing circle */}
                <div className="breath-stage" aria-live="polite" aria-label={`${phase.label}: ${phaseTimer} seconds remaining`}>
                    {/* Outer glow ring */}
                    <motion.div
                        className="breath-ring breath-ring--outer"
                        animate={{
                            scale: running ? phase.scale * 1.15 : 1,
                            opacity: running ? 0.35 : 0.15,
                        }}
                        transition={{ duration: phase.duration, ease: 'easeInOut' }}
                        style={{ borderColor: phase.color }}
                    />
                    {/* Inner glow ring */}
                    <motion.div
                        className="breath-ring breath-ring--inner"
                        animate={{
                            scale: running ? phase.scale * 1.07 : 1,
                            opacity: running ? 0.55 : 0.25,
                        }}
                        transition={{ duration: phase.duration, ease: 'easeInOut' }}
                        style={{ borderColor: phase.color }}
                    />
                    {/* Main circle */}
                    <motion.div
                        className="breath-circle"
                        animate={{
                            scale: running ? phase.scale : 1,
                            background: `radial-gradient(circle at 35% 35%, ${phase.color}cc, ${phase.color}55)`,
                            boxShadow: `0 0 ${running ? 60 : 20}px ${phase.color}66`,
                        }}
                        transition={{ duration: phase.duration, ease: 'easeInOut' }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={phase.label}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.3 }}
                                className="breath-label"
                            >
                                <span className="breath-phase">{running ? phase.label : 'Ready'}</span>
                                {running && (
                                    <span className="breath-timer">{phaseTimer}s</span>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* Hint text */}
                <AnimatePresence mode="wait">
                    <motion.p
                        key={running ? phase.label : 'idle'}
                        className="breath-hint"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                    >
                        {running ? phase.hint : 'Press Start to begin your breathing session'}
                    </motion.p>
                </AnimatePresence>

                {/* Cycle progress */}
                {running && (
                    <div className="cycle-progress" aria-label={`Cycle ${cycleCount + 1} of ${TOTAL_CYCLES}`}>
                        {Array.from({ length: TOTAL_CYCLES }).map((_, i) => (
                            <div
                                key={i}
                                className={`cycle-dot ${i < cycleCount ? 'cycle-dot--done' : ''} ${i === cycleCount ? 'cycle-dot--active' : ''}`}
                            />
                        ))}
                        <span className="cycle-label">{cycleCount}/{TOTAL_CYCLES} cycles</span>
                    </div>
                )}

                {/* Finished state */}
                {finished && (
                    <motion.div
                        className="activity-success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <CheckCircle size={40} color="#4ade80" />
                        <h2>Session Complete!</h2>
                        <p>You earned <strong>+{POINTS} wellness points</strong>. Great work!</p>
                        <div className="success-actions">
                            <button className="btn-primary" onClick={handleStart}>Do Another Round</button>
                            <Link to="/relax" className="btn-ghost">Back to Dashboard</Link>
                        </div>
                    </motion.div>
                )}

                {/* Controls */}
                {!finished && (
                    <div className="activity-controls">
                        {!running ? (
                            <button
                                id="breathing-start-btn"
                                className="btn-primary"
                                onClick={handleStart}
                                style={{ fontSize: '1rem', padding: '0.85rem 2.5rem' }}
                            >
                                <Wind size={18} /> Start Session
                            </button>
                        ) : (
                            <button className="btn-ghost" onClick={handleStop}>Stop</button>
                        )}
                    </div>
                )}

                {/* Phase guide */}
                <div className="phase-guide">
                    {PHASES.map((p) => (
                        <div key={p.label} className={`phase-guide__item ${running && phase.label === p.label ? 'phase-guide__item--active' : ''}`}>
                            <div className="phase-guide__dot" style={{ background: p.color }} />
                            <span className="phase-guide__name">{p.label}</span>
                            <span className="phase-guide__dur">{p.duration}s</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
