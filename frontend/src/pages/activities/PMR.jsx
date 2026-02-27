/**
 * PMR.jsx  – /relax/pmr
 * Progressive Muscle Relaxation: guided tense → hold → release steps.
 * +15 pts on completion.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Zap, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useRelax } from '../../context/RelaxContext.jsx';
import './activities.css';

const POINTS = 15;

const MUSCLE_GROUPS = [
    { id: 'hands', name: 'Hands & Forearms', emoji: '✊', instruction: 'Clench your fists tightly. Feel the tension in your hands and forearms.', colorHex: '#6c8fff' },
    { id: 'biceps', name: 'Biceps & Upper Arms', emoji: '💪', instruction: 'Bend your elbows and flex your biceps as hard as you can.', colorHex: '#b67cff' },
    { id: 'shoulders', name: 'Shoulders', emoji: '🤷', instruction: 'Raise your shoulders up to your ears and hold them there.', colorHex: '#4ecdc4' },
    { id: 'forehead', name: 'Forehead', emoji: '😬', instruction: 'Raise your eyebrows as high as possible and wrinkle your forehead.', colorHex: '#22d3ee' },
    { id: 'eyes', name: 'Eyes & Nose', emoji: '👀', instruction: 'Close your eyes tightly and scrunch your nose.', colorHex: '#f97316' },
    { id: 'jaw', name: 'Jaw & Cheeks', emoji: '😤', instruction: 'Clench your teeth firmly and press your lips together.', colorHex: '#facc15', textColor: '#111' },
    { id: 'neck', name: 'Neck', emoji: '🦒', instruction: 'Press your head back against a surface or chin forward to chest.', colorHex: '#4ade80', textColor: '#111' },
    { id: 'chest', name: 'Chest & Back', emoji: '🫁', instruction: 'Take a deep breath, hold it, and squeeze your shoulder blades together.', colorHex: '#6c8fff' },
    { id: 'abdomen', name: 'Abdomen', emoji: '🔲', instruction: 'Pull your stomach in as tightly as you can, like bracing for a punch.', colorHex: '#b67cff' },
    { id: 'thighs', name: 'Thighs', emoji: '🦵', instruction: 'Press your thighs together or push them down onto the chair/floor.', colorHex: '#4ecdc4' },
    { id: 'calves', name: 'Calves', emoji: '🦶', instruction: 'Push your feet down and point your toes away from your body.', colorHex: '#22d3ee' },
    { id: 'feet', name: 'Feet & Toes', emoji: '👣', instruction: 'Curl your toes downward and arch your feet inward.', colorHex: '#f97316' },
];

// Sub-phases within each muscle group
const SUB_PHASES = [
    { key: 'tense', label: 'TENSE', duration: 7, color: '#f87171', hint: 'Tense this muscle group as hard as you can' },
    { key: 'hold', label: 'HOLD', duration: 3, color: '#facc15', hint: 'Maintain the tension without straining' },
    { key: 'release', label: 'RELEASE', duration: 10, color: '#4ade80', hint: 'Let go completely — feel the wave of relaxation' },
    { key: 'rest', label: 'REST', duration: 5, color: '#6c8fff', hint: 'Notice the contrast between tension and release' },
];

export default function PMR() {
    const { completeActivity, cycles } = useRelax();

    const [started, setStarted] = useState(false);
    const [groupIdx, setGroupIdx] = useState(0);
    const [subIdx, setSubIdx] = useState(0);
    const [timer, setTimer] = useState(SUB_PHASES[0].duration);
    const [finished, setFinished] = useState(false);

    const group = MUSCLE_GROUPS[groupIdx];
    const subPhase = SUB_PHASES[subIdx];

    useEffect(() => {
        if (!started || finished) return;

        const id = setInterval(() => {
            setTimer((t) => {
                if (t <= 1) {
                    // advance sub-phase
                    const nextSub = (subIdx + 1) % SUB_PHASES.length;
                    if (nextSub === 0) {
                        // completed all sub-phases for this group
                        const nextGroup = groupIdx + 1;
                        if (nextGroup >= MUSCLE_GROUPS.length) {
                            // ALL DONE
                            setStarted(false);
                            setFinished(true);
                            completeActivity('pmr', POINTS);
                            toast.success(`💪 PMR complete! +${POINTS} pts earned`, { duration: 4000 });
                        } else {
                            setGroupIdx(nextGroup);
                        }
                    }
                    setSubIdx(nextSub);
                    return SUB_PHASES[nextSub].duration;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(id);
    }, [started, finished, subIdx, groupIdx, completeActivity]);

    const handleStart = () => {
        setGroupIdx(0);
        setSubIdx(0);
        setTimer(SUB_PHASES[0].duration);
        setFinished(false);
        setStarted(true);
    };

    const totalCompleted = cycles.pmr ?? 0;

    return (
        <div className="activity-page">
            <Link to="/relax" className="relax-back-btn">
                <ArrowLeft size={16} /> Back to Activities
            </Link>

            <div className="activity-hero">
                <div className="activity-title-row">
                    <div className="activity-icon-lg" style={{ background: 'rgba(249,115,22,0.15)' }}>
                        <Zap size={34} color="#f97316" />
                    </div>
                    <div>
                        <h1 className="activity-h1">Progressive Muscle Relaxation</h1>
                        <p className="activity-subtitle">
                            {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed · +{POINTS} pts per session
                        </p>
                    </div>
                </div>

                {/* Idle */}
                {!started && !finished && (
                    <motion.div className="pmr-intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <p className="pmr-desc">
                            Work through <strong>{MUSCLE_GROUPS.length} muscle groups</strong>. For each one you'll tense,
                            hold, then release — letting go of physical stress stored in the body.
                        </p>
                        <p className="pmr-desc" style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
                            Find a quiet, comfortable position. You can sit or lie down.
                        </p>

                        {/* Group list preview */}
                        <div className="pmr-group-grid">
                            {MUSCLE_GROUPS.map((g, i) => (
                                <div key={g.id} className="pmr-group-chip glass">
                                    <span>{g.emoji}</span> {g.name}
                                </div>
                            ))}
                        </div>

                        <button id="pmr-start-btn" className="btn-primary" onClick={handleStart}
                            style={{ fontSize: '1rem', padding: '0.85rem 2.5rem', marginTop: '1.5rem' }}>
                            <Zap size={18} /> Start Session
                        </button>
                    </motion.div>
                )}

                {/* Active */}
                {started && !finished && (
                    <div className="pmr-active">
                        {/* Overall progress */}
                        <div className="pmr-progress-bar">
                            <div
                                className="pmr-progress-fill"
                                style={{ width: `${(groupIdx / MUSCLE_GROUPS.length) * 100}%` }}
                            />
                        </div>
                        <p className="pmr-progress-label">
                            Group {groupIdx + 1} of {MUSCLE_GROUPS.length}: <strong>{group.name}</strong>
                        </p>

                        {/* Group card */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`${groupIdx}-${subIdx}`}
                                className="pmr-card glass"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                            >
                                <div className="pmr-card__emoji">{group.emoji}</div>
                                <h2 className="pmr-card__name">{group.name}</h2>
                                <p className="pmr-card__instruction">{group.instruction}</p>

                                {/* Sub-phase */}
                                <div
                                    className="pmr-phase-tag"
                                    style={{ background: subPhase.color + '22', color: subPhase.color }}
                                >
                                    {subPhase.label}
                                </div>
                                <p className="pmr-phase-hint">{subPhase.hint}</p>

                                {/* Timer ring */}
                                <div className="pmr-timer-wrap" aria-label={`${timer} seconds`}>
                                    <svg viewBox="0 0 100 100" className="pmr-timer-svg">
                                        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
                                        <circle
                                            cx="50" cy="50" r="42"
                                            fill="none"
                                            stroke={subPhase.color}
                                            strokeWidth="7"
                                            strokeLinecap="round"
                                            strokeDasharray={`${2 * Math.PI * 42}`}
                                            strokeDashoffset={`${2 * Math.PI * 42 * (timer / subPhase.duration)}`}
                                            transform="rotate(-90 50 50)"
                                            style={{ transition: 'stroke-dashoffset 1s linear' }}
                                        />
                                    </svg>
                                    <div className="pmr-timer-inner" style={{ color: subPhase.color }}>
                                        {timer}s
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        <button className="btn-ghost" onClick={() => { setStarted(false); setGroupIdx(0); setSubIdx(0); }}>
                            Stop Session
                        </button>
                    </div>
                )}

                {/* Done */}
                {finished && (
                    <motion.div className="activity-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <CheckCircle size={40} color="#4ade80" />
                        <h2>Full Body Relaxed!</h2>
                        <p>You scanned all {MUSCLE_GROUPS.length} muscle groups. <strong>+{POINTS} points</strong> earned!</p>
                        <div className="success-actions">
                            <button className="btn-primary" onClick={handleStart}>Do It Again</button>
                            <Link to="/relax" className="btn-ghost">Back to Dashboard</Link>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
