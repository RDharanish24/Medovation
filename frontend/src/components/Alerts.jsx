import { useEffect, useRef } from 'react';

const ALERT_MAP = {
  critical: {
    color: '#bf5af2',
    bg: 'rgba(191,90,242,0.08)',
    border: 'rgba(191,90,242,0.28)',
    items: [
      { icon: '🚨', title: 'Immediate Attention Required', msg: 'Your health score signals critical risk. Please seek emergency medical care now.' },
      { icon: '💊', title: 'Medication Review', msg: 'Review all current medications with a physician immediately.' },
      { icon: '📞', title: 'Contact Emergency Services', msg: 'If experiencing symptoms, call your local emergency number.' },
    ],
  },
  high: {
    color: '#ff3d5a',
    bg: 'rgba(255,61,90,0.07)',
    border: 'rgba(255,61,90,0.25)',
    items: [
      { icon: '⚕️', title: 'Medical Consultation Advised', msg: 'Your metrics indicate elevated risk. Schedule a physician visit within the next few days.' },
      { icon: '🏃', title: 'Lifestyle Intervention', msg: 'Significant changes to diet, exercise, and sleep may help reduce risk factors.' },
    ],
  },
  moderate: {
    color: '#ffb300',
    bg: 'rgba(255,179,0,0.07)',
    border: 'rgba(255,179,0,0.25)',
    items: [
      { icon: '📋', title: 'Monitor Your Metrics', msg: 'Some readings are outside optimal ranges. Keep tracking and consider a check-up.' },
      { icon: '🥗', title: 'Diet & Activity', msg: 'Improving nutrition and increasing daily movement can significantly improve your score.' },
    ],
  },
  low: { items: [] },
};

/* Radar chart for health dimensions */
const RadarChart = ({ score, riskLevel }) => {
  const colors = { low: '#00ff9d', moderate: '#ffb300', high: '#ff3d5a', critical: '#bf5af2' };
  const color  = colors[riskLevel] || '#00ff9d';

  const SIZE   = 160;
  const CX     = SIZE / 2;
  const CY     = SIZE / 2;
  const R      = 60;
  const labels = ['Heart', 'Sugar', 'BP', 'Weight', 'Age'];
  const vals   = [score * 0.9, score * 0.85, score * 0.95, score * 0.8, score * 0.88].map(v => Math.max(20, Math.min(100, v)));

  const toXY = (i, pct) => {
    const angle = (i / labels.length) * 2 * Math.PI - Math.PI / 2;
    const r = (pct / 100) * R;
    return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
  };

  const toLabel = (i) => {
    const angle = (i / labels.length) * 2 * Math.PI - Math.PI / 2;
    const r = R + 18;
    return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
  };

  const polyPoints = vals.map((v, i) => {
    const p = toXY(i, v);
    return `${p.x},${p.y}`;
  }).join(' ');

  // Grid rings
  const gridLevels = [25, 50, 75, 100];

  return (
    <div className="radar-wrap">
      <svg width={SIZE + 40} height={SIZE + 30} viewBox={`-20 -15 ${SIZE + 40} ${SIZE + 30}`}>
        {/* Grid */}
        {gridLevels.map(lvl => {
          const pts = labels.map((_, i) => {
            const p = toXY(i, lvl);
            return `${p.x},${p.y}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {labels.map((_, i) => {
          const p = toXY(i, 100);
          return (
            <line
              key={i}
              x1={CX} y1={CY}
              x2={p.x} y2={p.y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon - glow */}
        <polygon
          points={polyPoints}
          fill={`${color}15`}
          stroke={`${color}50`}
          strokeWidth="3"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />

        {/* Data polygon - fill */}
        <polygon
          points={polyPoints}
          fill={`${color}12`}
          stroke={color}
          strokeWidth="1.5"
        />

        {/* Data points */}
        {vals.map((v, i) => {
          const p = toXY(i, v);
          return (
            <circle
              key={i}
              cx={p.x} cy={p.y} r="3.5"
              fill={color}
              style={{ filter: `drop-shadow(0 0 4px ${color})` }}
            />
          );
        })}

        {/* Labels */}
        {labels.map((lbl, i) => {
          const lp = toLabel(i);
          return (
            <text
              key={i}
              x={lp.x} y={lp.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.45)"
              fontSize="8"
              fontFamily="'IBM Plex Mono', monospace"
            >
              {lbl}
            </text>
          );
        })}

        {/* Center dot */}
        <circle cx={CX} cy={CY} r="3" fill={color} opacity="0.5" />
      </svg>
    </div>
  );
};

const Alerts = ({ riskLevel, score }) => {
  const cfg    = ALERT_MAP[riskLevel] || ALERT_MAP.low;
  const alerts = cfg.items || [];

  if (alerts.length === 0) {
    return (
      <div className="card" style={{ animationDelay: '0.25s' }}>
        <h3>📡 Risk Analysis</h3>
        <RadarChart score={score || 85} riskLevel="low" />
        <div className="alert-success-row">
          <div className="alert-success-icon">✅</div>
          <div>
            <strong>All Systems Normal</strong>
            <p>Your biometrics are within healthy ranges. Keep up your current regimen.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ animationDelay: '0.25s' }}>
      <h3>📡 Risk Analysis</h3>
      <RadarChart score={score || 50} riskLevel={riskLevel} />

      <div className="alerts-list">
        {alerts.map((a, i) => (
          <div
            key={i}
            className="alert-item"
            style={{
              background: cfg.bg,
              borderColor: cfg.border,
              color: cfg.color,
              animationDelay: `${0.1 + i * 0.12}s`,
            }}
          >
            <div
              className="ai-icon"
              style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.color}28` }}
            >
              {a.icon}
            </div>
            <div>
              <strong>{a.title}</strong>
              <p style={{ color: 'rgba(255,255,255,0.65)' }}>{a.msg}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="disclaimer">
        ⚕️ Always consult a qualified healthcare professional for medical advice. This tool does not replace clinical diagnosis.
      </p>
    </div>
  );
};

export default Alerts;