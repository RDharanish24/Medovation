import { useEffect, useRef, useState } from 'react';

const RISK_CONFIG = {
  low:      { color: '#00ff9d', label: 'Low Risk',      icon: '✅', glow: 'rgba(0,255,157,0.4)' },
  moderate: { color: '#ffb300', label: 'Moderate Risk', icon: '⚠️', glow: 'rgba(255,179,0,0.4)' },
  high:     { color: '#ff3d5a', label: 'High Risk',     icon: '🚨', glow: 'rgba(255,61,90,0.4)'  },
  critical: { color: '#bf5af2', label: 'Critical',      icon: '💀', glow: 'rgba(191,90,242,0.4)' },
};

/* Animated counter */
const AnimatedNumber = ({ target }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const dur   = 1400;
    const step  = (ts) => {
      const progress = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(ease * target));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <>{val}</>;
};

/* Sparkline for a metric */
const MiniBar = ({ label, value, max, color, unit }) => {
  const [width, setWidth] = useState('0%');
  useEffect(() => {
    const t = setTimeout(() => setWidth(`${Math.min(100, (value / max) * 100)}%`), 300);
    return () => clearTimeout(t);
  }, [value, max]);

  return (
    <div className="mbar">
      <div className="mbar-header">
        <span className="mbar-name">{label}</span>
        <span className="mbar-value">{value} <span style={{ opacity: 0.5, fontSize: '0.65rem' }}>{unit}</span></span>
      </div>
      <div className="mbar-track">
        <div className="mbar-fill" style={{ width, background: color }} />
      </div>
    </div>
  );
};

const HealthScoreCard = ({ score, riskLevel, formData }) => {
  const cfg = RISK_CONFIG[riskLevel] || RISK_CONFIG.low;

  /* SVG ring math */
  const SIZE = 180;
  const R    = 72;
  const cx   = SIZE / 2;
  const cy   = SIZE / 2;
  const circ = 2 * Math.PI * R;
  const [offset, setOffset] = useState(circ);

  useEffect(() => {
    const t = setTimeout(() => {
      setOffset(circ - (score / 100) * circ);
    }, 200);
    return () => clearTimeout(t);
  }, [score, circ]);

  const activityScore = { sedentary: 15, light: 40, moderate: 65, active: 85, very_active: 100 };
  const metricBars = formData ? [
    { label: 'Heart Rate',    value: formData.heartRate,    max: 150, unit: 'bpm',  color: '#ff3d5a' },
    { label: 'BP Systolic',   value: formData.bpSystolic,   max: 180, unit: 'mmHg', color: '#00e5ff' },
    { label: 'Temperature',   value: formData.temperature,  max: 42,  unit: '°C',   color: '#ffb300' },
    { label: 'BMI',           value: formData.bmi,          max: 40,  unit: '',     color: '#bf5af2' },
    { label: 'Sleep Hours',   value: formData.sleepHours,   max: 12,  unit: 'h',    color: '#7ec8e3' },
    { label: 'Activity',      value: activityScore[formData.activityLevel] || 0, max: 100, unit: '%', color: '#00ff9d' },
  ] : [];

  return (
    <div className="card score-card" style={{ animationDelay: '0.15s' }}>
      <div className="score-card-header">
        <h3>🧬 Health Score</h3>
        <span
          className="risk-badge"
          style={{
            background: `${cfg.color}18`,
            color: cfg.color,
            border: `1px solid ${cfg.color}40`,
          }}
        >
          {cfg.icon} {cfg.label}
        </span>
      </div>

      {/* Animated Ring */}
      <div className="score-ring-wrap">
        <svg
          className="score-svg"
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{ filter: `drop-shadow(0 0 16px ${cfg.glow})` }}
        >
          {/* Track */}
          <circle className="ring-track" cx={cx} cy={cy} r={R} strokeWidth="12" />

          {/* Glow ring (blurred duplicate) */}
          <circle
            className="ring-glow"
            cx={cx} cy={cy} r={R}
            stroke={cfg.color}
            strokeWidth="12"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />

          {/* Main fill ring */}
          <circle
            className="ring-fill"
            cx={cx} cy={cy} r={R}
            stroke={cfg.color}
            strokeWidth="10"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />

          {/* Tick marks */}
          {Array.from({ length: 10 }).map((_, i) => {
            const angle = (i / 10) * 360 - 90;
            const rad   = (angle * Math.PI) / 180;
            const x1 = cx + (R + 12) * Math.cos(rad);
            const y1 = cy + (R + 12) * Math.sin(rad);
            const x2 = cx + (R + 18) * Math.cos(rad);
            const y2 = cy + (R + 18) * Math.sin(rad);
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>

        {/* Center text */}
        <div className="score-text-wrap">
          <span className="score-num" style={{ color: cfg.color }}>
            <AnimatedNumber target={score} />
          </span>
          <span className="score-denom">/ 100</span>
        </div>
      </div>

      {/* Metric breakdown bars */}
      {metricBars.length > 0 && (
        <div className="metric-bars">
          {metricBars.map((mb) => (
            <MiniBar key={mb.label} {...mb} />
          ))}
        </div>
      )}

      <p className="score-note">
        {riskLevel === 'low'      && '🟢 Excellent! Your biometrics are within optimal ranges.'}
        {riskLevel === 'moderate' && '🟡 A few metrics warrant attention. Consider lifestyle adjustments.'}
        {riskLevel === 'high'     && '🔴 Multiple risk factors detected. Please consult a physician.'}
        {riskLevel === 'critical' && '🟣 Critical readings. Seek immediate medical attention.'}
      </p>
    </div>
  );
};

export default HealthScoreCard;