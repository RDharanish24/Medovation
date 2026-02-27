/**
 * EyeExercises.jsx  – /relax/eyes
 * Step-by-step interactive eye relaxation: blink, roll, 20-20-20, focus shift.
 * +15 pts on completion.
 */

import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Eye, CheckCircle, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { useRelax } from '../../context/RelaxContext.jsx';
import './activities.css';

const POINTS = 15;

const STEPS = [
    {
        id: 'blink',
        title: 'Conscious Blinking',
        emoji: '👁️',
        color: '#4ecdc4',
        duration: '30 seconds',
        instruction: 'Blink slowly and deliberately 20 times. Let your eyes fully close each time, then open gently.',
        tip: 'Most people blink only 5–7 times/min while on screens. This step rehydrates your cornea.',
        interactive: {
            type: 'counter',
            label: 'Blinks',
            target: 20,
        },
    },
    {
        id: 'rolls',
        title: 'Eye Rolls',
        emoji: '🔄',
        color: '#6c8fff',
        duration: '1 minute',
        instruction: 'Slowly roll your eyes clockwise 5 times, then counter-clockwise 5 times. Keep movements smooth.',
        tip: 'Gentle rolling lubricates the eye and relaxes the external ocular muscles.',
        interactive: {
            type: 'counter',
            label: 'Rolls',
            target: 10,
        },
    },
    {
        id: '20-20-20',
        title: '20-20-20 Rule',
        emoji: '🌿',
        color: '#22d3ee',
        duration: '20 seconds',
        instruction: 'Look at something at least 20 feet (6 meters) away for 20 seconds. Let your focus soften naturally.',
        tip: 'The 20-20-20 rule was developed by optometrist Jeffrey Anshel to reduce digital eye strain.',
        interactive: {
            type: 'timer',
            label: 'seconds remaining',
            target: 20,
        },
    },
    {
        id: 'focus',
        title: 'Near-Far Focus Shift',
        emoji: '🎯',
        color: '#b67cff',
        duration: '1 minute',
        instruction: 'Hold your thumb 15cm from your face. Alternate focusing on your thumb (2s) then something far (2s). Repeat 10 times.',
        tip: 'This exercises the ciliary muscles inside your eye that control the lens shape for focusing.',
        interactive: {
            type: 'counter',
            label: 'Shifts',
            target: 10,
        },
    },
];

// ─── Step Card ────────────────────────────────────────────────────────────

function StepCard({ step, stepIndex, total, onComplete }) {
    const [count, setCount] = useState(0);
    const [timerVal, setTimerVal] = useState(step.interactive.target);
    const [timerRunning, setTimerRunning] = useState(false);
    const done = step.interactive.type === 'counter'
        ? count >= step.interactive.target
        : timerVal <= 0;

    // Timer tick for 20-20-20 step
    useEffect(() => {
        if (step.interactive.type !== 'timer') return;
        if (!timerRunning || timerVal <= 0) return;
        const id = setInterval(() => {
            setTimerVal((v) => {
                if (v <= 1) { clearInterval(id); return 0; }
                return v - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [timerRunning, step.interactive.type]);

    return (
        <div className="eye-step" role="region" aria-label={step.title}>
            {/* Header */}
            <div className="eye-step__header" style={{ borderColor: step.color + '44' }}>
                <span className="eye-step__emoji">{step.emoji}</span>
                <div>
                    <div className="eye-step__badge" style={{ color: step.color, background: step.color + '18' }}>
                        Step {stepIndex + 1} of {total}
                    </div>
                    <h2 className="eye-step__title">{step.title}</h2>
                    <span className="eye-step__duration">⏱ {step.duration}</span>
                </div>
            </div>

            <p className="eye-step__instruction">{step.instruction}</p>
            <p className="eye-step__tip">💡 {step.tip}</p>

            {/* Interactive widget */}
            <div className="eye-step__widget">
                {step.interactive.type === 'counter' && (
                    <div className="eye-counter">
                        <div
                            className="eye-counter__ring"
                            style={{
                                background: `conic-gradient(${step.color} ${(count / step.interactive.target) * 360}deg, rgba(255,255,255,0.06) 0deg)`,
                            }}
                        >
                            <div className="eye-counter__inner">
                                <span className="eye-counter__num" style={{ color: step.color }}>{count}</span>
                                <span className="eye-counter__label">/ {step.interactive.target}</span>
                            </div>
                        </div>
                        <button
                            className="btn-primary"
                            onClick={() => setCount((c) => Math.min(c + 1, step.interactive.target))}
                            disabled={done}
                            aria-label={`Record ${step.interactive.label}`}
                            style={{ marginTop: '1rem' }}
                        >
                            + {step.interactive.label}
                        </button>
                    </div>
                )}

                {step.interactive.type === 'timer' && (
                    <div className="eye-timer">
                        <div
                            className="eye-counter__ring"
                            style={{
                                background: `conic-gradient(${step.color} ${((step.interactive.target - timerVal) / step.interactive.target) * 360}deg, rgba(255,255,255,0.06) 0deg)`,
                            }}
                        >
                            <div className="eye-counter__inner">
                                <span className="eye-counter__num" style={{ color: step.color }}>{timerVal}</span>
                                <span className="eye-counter__label">sec</span>
                            </div>
                        </div>
                        <button
                            className="btn-primary"
                            style={{ marginTop: '1rem' }}
                            disabled={timerRunning || done}
                            onClick={() => {
                                setTimerRunning(true);
                                let v = timerVal;
                                const id = setInterval(() => {
                                    v--;
                                    setTimerVal(v);
                                    if (v <= 0) clearInterval(id);
                                }, 1000);
                            }}
                        >
                            {done ? 'Done!' : timerRunning ? 'Looking away…' : 'Start Timer'}
                        </button>
                    </div>
                )}
            </div>

            {/* Next / Complete */}
            {done && (
                <motion.button
                    className="btn-primary eye-step__next"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={onComplete}
                    style={{ background: `linear-gradient(135deg, ${step.color}, ${step.color}aa)` }}
                >
                    {stepIndex < total - 1 ? <>Next Step <ChevronRight size={16} /></> : <>Finish Session <CheckCircle size={16} /></>}
                </motion.button>
            )}
        </div>
    );
}

// ─── Main ─────────────────────────────────────────────────────────────────

export default function EyeExercises() {
    const { completeActivity, cycles } = useRelax();
    const [currentStep, setCurrentStep] = useState(0);
    const [finished, setFinished] = useState(false);

    const handleStepComplete = () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep((s) => s + 1);
        } else {
            setFinished(true);
            completeActivity('eyes', POINTS);
            toast.success(`👁 Eye exercises complete! +${POINTS} pts earned`, { duration: 4000 });
        }
    };

    const totalCompleted = cycles.eyes ?? 0;

    return (
        <div className="activity-page">
            <Link to="/relax" className="relax-back-btn">
                <ArrowLeft size={16} /> Back to Activities
            </Link>

            <div className="activity-hero">
                <div className="activity-title-row">
                    <div className="activity-icon-lg" style={{ background: 'rgba(78,205,196,0.18)' }}>
                        <Eye size={34} color="#4ecdc4" />
                    </div>
                    <div>
                        <h1 className="activity-h1">Eye Exercises</h1>
                        <p className="activity-subtitle">
                            {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed · +{POINTS} pts per session
                        </p>
                    </div>
                </div>

                {/* Step progress bar */}
                {!finished && (
                    <div className="step-progress" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemax={STEPS.length}>
                        {STEPS.map((s, i) => (
                            <div
                                key={s.id}
                                className={`step-progress__dot ${i <= currentStep ? 'step-progress__dot--done' : ''}`}
                                aria-label={`Step ${i + 1}: ${s.title}`}
                            />
                        ))}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {!finished ? (
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -30 }}
                            transition={{ duration: 0.3 }}
                        >
                            <StepCard
                                step={STEPS[currentStep]}
                                stepIndex={currentStep}
                                total={STEPS.length}
                                onComplete={handleStepComplete}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="done"
                            className="activity-success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            <CheckCircle size={40} color="#4ade80" />
                            <h2>All Steps Complete!</h2>
                            <p>Your eyes will thank you! You earned <strong>+{POINTS} wellness points</strong>.</p>
                            <div className="success-actions">
                                <button className="btn-primary" onClick={() => { setCurrentStep(0); setFinished(false); }}>
                                    Repeat Exercises
                                </button>
                                <Link to="/relax" className="btn-ghost">Back to Dashboard</Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
