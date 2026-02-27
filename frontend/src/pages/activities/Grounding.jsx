/**
 * Grounding.jsx  – /relax/grounding
 * 5-4-3-2-1 sensory grounding technique with input fields for user notes.
 * +10 pts on completion.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Hand, CheckCircle, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useRelax } from '../../context/RelaxContext.jsx';
import './activities.css';

const POINTS = 10;

const SENSES = [
    {
        id: 'see',
        count: 5,
        sense: 'See',
        emoji: '👁️',
        color: '#22d3ee',
        prompt: 'Name 5 things you can see right now',
        example: 'e.g. my desk, a plant, window…',
    },
    {
        id: 'touch',
        count: 4,
        sense: 'Touch',
        emoji: '✋',
        color: '#6c8fff',
        prompt: 'Name 4 things you can physically feel',
        example: 'e.g. chair beneath me, cool air…',
    },
    {
        id: 'hear',
        count: 3,
        sense: 'Hear',
        emoji: '👂',
        color: '#b67cff',
        prompt: 'Name 3 things you can hear',
        example: 'e.g. birds, keyboard typing, fan…',
    },
    {
        id: 'smell',
        count: 2,
        sense: 'Smell',
        emoji: '👃',
        color: '#4ecdc4',
        prompt: 'Name 2 things you can smell',
        example: 'e.g. coffee, fresh air…',
    },
    {
        id: 'taste',
        count: 1,
        sense: 'Taste',
        emoji: '👅',
        color: '#f97316',
        prompt: 'Name 1 thing you can taste',
        example: 'e.g. toothpaste, a snack…',
    },
];

export default function Grounding() {
    const { completeActivity, cycles } = useRelax();

    // notes[senseId][index] = string
    const [notes, setNotes] = useState({});
    const [step, setStep] = useState(0);
    const [finished, setFinished] = useState(false);

    const currentSense = SENSES[step];

    // Check if all fields for current sense are filled
    const currentNotes = notes[currentSense?.id] ?? Array(currentSense?.count).fill('');
    const allFilled = currentNotes.every((n) => n.trim().length > 0);

    const updateNote = (senseId, idx, value) => {
        setNotes((prev) => {
            const existing = prev[senseId] ?? Array(SENSES.find(s => s.id === senseId).count).fill('');
            const updated = [...existing];
            updated[idx] = value;
            return { ...prev, [senseId]: updated };
        });
    };

    const handleNext = () => {
        if (step < SENSES.length - 1) {
            setStep((s) => s + 1);
        } else {
            setFinished(true);
            completeActivity('grounding', POINTS);
            toast.success(`🌿 Grounding complete! +${POINTS} pts earned`, { duration: 4000 });
        }
    };

    const totalCompleted = cycles.grounding ?? 0;

    return (
        <div className="activity-page">
            <Link to="/relax" className="relax-back-btn">
                <ArrowLeft size={16} /> Back to Activities
            </Link>

            <div className="activity-hero">
                <div className="activity-title-row">
                    <div className="activity-icon-lg" style={{ background: 'rgba(34,211,238,0.15)' }}>
                        <Hand size={34} color="#22d3ee" />
                    </div>
                    <div>
                        <h1 className="activity-h1">5-4-3-2-1 Grounding</h1>
                        <p className="activity-subtitle">
                            {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed · +{POINTS} pts per session
                        </p>
                    </div>
                </div>

                {/* Step progress */}
                {!finished && (
                    <>
                        <div className="step-progress" role="progressbar" aria-valuenow={step + 1} aria-valuemax={SENSES.length}>
                            {SENSES.map((s, i) => (
                                <div
                                    key={s.id}
                                    className={`step-progress__dot ${i < step ? 'step-progress__dot--done' : ''} ${i === step ? 'step-progress__dot--active' : ''}`}
                                    style={{ '--dot-color': s.color }}
                                    aria-label={`${s.sense} step`}
                                />
                            ))}
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={step}
                                className="grounding-card glass"
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -40 }}
                                transition={{ duration: 0.3 }}
                            >
                                {/* Sense header */}
                                <div className="ground-header">
                                    <div className="ground-count" style={{ background: currentSense.color + '22', color: currentSense.color }}>
                                        {currentSense.count}
                                    </div>
                                    <span className="ground-emoji">{currentSense.emoji}</span>
                                    <div>
                                        <h2 className="ground-title" style={{ color: currentSense.color }}>
                                            Things You Can <span style={{ textTransform: 'uppercase' }}>{currentSense.sense}</span>
                                        </h2>
                                        <p className="ground-prompt">{currentSense.prompt}</p>
                                    </div>
                                </div>

                                {/* Input fields */}
                                <div className="ground-inputs">
                                    {Array.from({ length: currentSense.count }).map((_, idx) => (
                                        <div key={idx} className="ground-input-wrap">
                                            <label
                                                htmlFor={`ground-${currentSense.id}-${idx}`}
                                                className="ground-input-label"
                                                style={{ color: currentSense.color }}
                                            >
                                                {idx + 1}.
                                            </label>
                                            <input
                                                id={`ground-${currentSense.id}-${idx}`}
                                                type="text"
                                                className="ground-input"
                                                placeholder={idx === 0 ? currentSense.example : 'Write something…'}
                                                value={currentNotes[idx] ?? ''}
                                                onChange={(e) => updateNote(currentSense.id, idx, e.target.value)}
                                                aria-label={`${currentSense.sense} item ${idx + 1}`}
                                                style={{ '--focus-color': currentSense.color }}
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Next / Finish */}
                                <button
                                    className="btn-primary"
                                    onClick={handleNext}
                                    disabled={!allFilled}
                                    style={{
                                        background: allFilled
                                            ? `linear-gradient(135deg, ${currentSense.color}, ${currentSense.color}aa)`
                                            : undefined,
                                        opacity: allFilled ? 1 : 0.45,
                                        marginTop: '1.25rem',
                                    }}
                                    aria-disabled={!allFilled}
                                >
                                    {step < SENSES.length - 1 ? <>Next Sense <ChevronRight size={16} /></> : <>Complete <CheckCircle size={16} /></>}
                                </button>

                                {!allFilled && (
                                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', marginTop: '0.5rem' }}>
                                        Fill in all {currentSense.count} field{currentSense.count !== 1 ? 's' : ''} to continue.
                                    </p>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </>
                )}

                {/* Done */}
                {finished && (
                    <motion.div className="activity-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                        <CheckCircle size={40} color="#4ade80" />
                        <h2>Grounded &amp; Present!</h2>
                        <p>You've anchored yourself in the moment. <strong>+{POINTS} pts</strong> earned!</p>

                        {/* Summary of user's notes */}
                        <div className="ground-summary glass">
                            {SENSES.map((s) => {
                                const sns = notes[s.id] ?? [];
                                return (
                                    <div key={s.id} className="ground-summary__row">
                                        <span className="ground-summary__emoji">{s.emoji}</span>
                                        <span className="ground-summary__items" style={{ color: s.color }}>
                                            {sns.filter(Boolean).join(' · ') || '—'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="success-actions">
                            <button className="btn-primary" onClick={() => { setStep(0); setNotes({}); setFinished(false); }}>
                                Start Again
                            </button>
                            <Link to="/relax" className="btn-ghost">Back to Dashboard</Link>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
