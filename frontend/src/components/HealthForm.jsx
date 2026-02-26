import { useState, useEffect } from 'react';
import { submitHealth } from '../services/healthService';

const INIT = {
  heartRate:     '',
  age:           '',
  height:        '',
  weight:        '',
  bpSystolic:    '',
  bpDiastolic:   '',
  temperature:   '',
  sleepHours:    7,
  activityLevel: '',
  mood:          0,
};

const ACTIVITY_OPTIONS = [
  { value: 'sedentary',  label: 'Sedentary',   icon: '🛋️', desc: 'Little or no exercise'         },
  { value: 'light',      label: 'Light',        icon: '🚶', desc: 'Light exercise 1–3 days/week'   },
  { value: 'moderate',   label: 'Moderate',     icon: '🏃', desc: 'Moderate exercise 3–5 days/wk'  },
  { value: 'active',     label: 'Active',       icon: '🏋️', desc: 'Hard exercise 6–7 days/week'    },
  { value: 'very_active',label: 'Very Active',  icon: '⚡', desc: 'Intense training or physical job'},
];

const MOOD_FACES  = ['😔','😕','😐','🙂','😄'];
const MOOD_LABELS = ['Very Low','Low','Neutral','Good','Excellent'];
const MOOD_COLORS = ['#ff3d5a','#ff7a45','#ffb300','#7ec8e3','#00ff9d'];

const calcBMI = (h, w) => {
  const hm = Number(h) / 100;
  const wk = Number(w);
  if (!hm || !wk || hm <= 0) return null;
  return (wk / (hm * hm)).toFixed(1);
};

const bmiCategory = (bmi) => {
  if (!bmi) return null;
  const b = Number(bmi);
  if (b < 18.5) return { label: 'Underweight', color: '#7ec8e3' };
  if (b < 25)   return { label: 'Normal',       color: '#00ff9d' };
  if (b < 30)   return { label: 'Overweight',   color: '#ffb300' };
  return              { label: 'Obese',          color: '#ff3d5a' };
};

const sleepColor = (h) => {
  const n = Number(h);
  if (n < 5)       return '#ff3d5a';
  if (n < 7)       return '#ffb300';
  if (n <= 9)      return '#00ff9d';
  return '#ffb300';
};
const sleepTag = (h) => {
  const n = Number(h);
  if (n < 5)  return '⚠ Too little';
  if (n < 7)  return 'Below optimal';
  if (n <= 9) return '✓ Optimal';
  return '⚠ Oversleeping';
};

const SpinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83">
      <animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur="0.75s" repeatCount="indefinite"/>
    </path>
  </svg>
);

const HealthForm = ({ onResult, onBeforeSubmit }) => {
  const [form, setForm]       = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [bmi, setBmi]         = useState(null);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  // Auto-calculate BMI whenever height or weight changes
  useEffect(() => {
    setBmi(calcBMI(form.height, form.weight));
  }, [form.height, form.weight]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.activityLevel) return setError('Please select your activity level.');
    if (!form.mood)          return setError('Please rate your mood.');

    setLoading(true);
    const computedBmi = calcBMI(form.height, form.weight);

    const payload = {
      heartRate:     Number(form.heartRate),
      age:           Number(form.age),
      bmi:           Number(computedBmi),
      height:        Number(form.height),
      weight:        Number(form.weight),
      bpSystolic:    Number(form.bpSystolic),
      bpDiastolic:   Number(form.bpDiastolic),
      temperature:   Number(form.temperature),
      sleepHours:    Number(form.sleepHours),
      activityLevel: form.activityLevel,
      mood:          Number(form.mood),
    };

    if (onBeforeSubmit) onBeforeSubmit(payload);

    try {
      const data = await submitHealth(payload);
      onResult(data.data);
      setForm(INIT);
      setBmi(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const moodColor = form.mood > 0 ? MOOD_COLORS[form.mood - 1] : 'var(--text-3)';
  const bmiCat    = bmiCategory(bmi);

  return (
    <div className="card hform-card" style={{ animationDelay: '0.08s' }}>
      <h3>⚕ Health Assessment</h3>
      <p className="card-subtitle">Enter your biometric readings for AI-powered analysis</p>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      <form onSubmit={handleSubmit}>

        {/* ── Section: Vitals ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#ff3d5a' }} />
          Vitals
        </div>
        <div className="metric-grid">
          <div className="metric-box">
            <div className="metric-lbl"><span>💗</span> Heart Rate</div>
            <input type="number" value={form.heartRate} placeholder="72"
              onChange={e => set('heartRate', e.target.value)} min="30" max="250" required />
            <span className="metric-unit">bpm</span>
          </div>
          <div className="metric-box">
            <div className="metric-lbl"><span>🌡️</span> Temperature</div>
            <input type="number" value={form.temperature} placeholder="36.6"
              onChange={e => set('temperature', e.target.value)} min="30" max="45" step="0.1" required />
            <span className="metric-unit">°C</span>
          </div>
        </div>

        {/* ── Section: Blood Pressure ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#00e5ff' }} />
          Blood Pressure
        </div>
        <div className="bp-row">
          <div className="bp-label-row">
            <span style={{ fontFamily: 'var(--ff-mono)', fontSize: '0.68rem', color: 'var(--text-3)' }}>
              🩺 Live reading
            </span>
            <span className="bp-preview">
              {form.bpSystolic || '—'}<span style={{ opacity: 0.4 }}>/</span>{form.bpDiastolic || '—'}
              <span style={{ fontSize: '0.65rem', opacity: 0.5, marginLeft: 4 }}>mmHg</span>
            </span>
          </div>
          <div className="bp-inputs">
            <div className="metric-box bp-half">
              <div className="metric-lbl">Systolic (upper)</div>
              <input type="number" value={form.bpSystolic} placeholder="120"
                onChange={e => set('bpSystolic', e.target.value)} min="60" max="260" required />
              <span className="metric-unit">mmHg</span>
            </div>
            <div className="bp-slash">/</div>
            <div className="metric-box bp-half">
              <div className="metric-lbl">Diastolic (lower)</div>
              <input type="number" value={form.bpDiastolic} placeholder="80"
                onChange={e => set('bpDiastolic', e.target.value)} min="40" max="160" required />
              <span className="metric-unit">mmHg</span>
            </div>
          </div>
        </div>

        {/* ── Section: Body Metrics ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#bf5af2' }} />
          Body Metrics
        </div>
        <div className="metric-grid">
          <div className="metric-box">
            <div className="metric-lbl"><span>🎂</span> Age</div>
            <input type="number" value={form.age} placeholder="30"
              onChange={e => set('age', e.target.value)} min="1" max="120" required />
            <span className="metric-unit">yrs</span>
          </div>
          <div className="metric-box">
            <div className="metric-lbl"><span>📏</span> Height</div>
            <input type="number" value={form.height} placeholder="170"
              onChange={e => set('height', e.target.value)} min="50" max="250" required />
            <span className="metric-unit">cm</span>
          </div>
          <div className="metric-box">
            <div className="metric-lbl"><span>⚖️</span> Weight</div>
            <input type="number" value={form.weight} placeholder="70"
              onChange={e => set('weight', e.target.value)} min="20" max="300" required />
            <span className="metric-unit">kg</span>
          </div>

          {/* BMI — auto-calculated, read-only */}
          <div className="metric-box bmi-box" style={bmiCat ? { borderColor: `${bmiCat.color}55` } : {}}>
            <div className="metric-lbl"><span>📊</span> BMI <span className="auto-tag">auto</span></div>
            <div className="bmi-display">
              <span className="bmi-value" style={{ color: bmiCat?.color || 'var(--text-3)' }}>
                {bmi ?? '—'}
              </span>
              {bmiCat && (
                <span className="bmi-cat" style={{ color: bmiCat.color }}>{bmiCat.label}</span>
              )}
            </div>
          </div>
        </div>

        {/* ── Section: Sleep ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#bf5af2' }} />
          Sleep
        </div>
        <div className="sleep-row">
          <div className="sleep-label-row">
            <span className="metric-lbl" style={{ marginBottom: 0 }}><span>😴</span> Sleep Hours</span>
            <span className="sleep-val-display" style={{ color: sleepColor(form.sleepHours) }}>
              {form.sleepHours}h
              <span style={{ fontSize: '0.65rem', opacity: 0.7, marginLeft: 5 }}>
                {sleepTag(form.sleepHours)}
              </span>
            </span>
          </div>
          <div className="sleep-slider-wrap">
            <span className="sleep-tick">0</span>
            <input type="range" className="sleep-slider" min="0" max="12" step="0.5"
              value={form.sleepHours}
              onChange={e => set('sleepHours', e.target.value)}
              style={{ '--thumb-color': sleepColor(form.sleepHours) }}
            />
            <span className="sleep-tick">12h</span>
          </div>
          <div className="sleep-ticks">
            {[0,2,4,6,8,10,12].map(v => (
              <span key={v} style={{ color: Number(form.sleepHours) === v ? sleepColor(v) : undefined }}>{v}</span>
            ))}
          </div>
        </div>

        {/* ── Section: Activity Level ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#00ff9d' }} />
          Activity Level
        </div>
        <div className="activity-options">
          {ACTIVITY_OPTIONS.map(opt => (
            <button key={opt.value} type="button"
              className={`activity-card ${form.activityLevel === opt.value ? 'selected' : ''}`}
              onClick={() => set('activityLevel', opt.value)}
            >
              <span className="act-icon">{opt.icon}</span>
              <span className="act-name">{opt.label}</span>
              <span className="act-desc">{opt.desc}</span>
            </button>
          ))}
        </div>

        {/* ── Section: Mood ── */}
        <div className="hform-section-label">
          <span className="section-dot" style={{ background: '#7ec8e3' }} />
          Mood Today
        </div>
        <div className="mood-wrap">
          <div className="mood-label-row">
            <span className="metric-lbl" style={{ marginBottom: 0 }}>Rate how you feel (1 = worst, 5 = best)</span>
            {form.mood > 0 && (
              <span className="mood-current" style={{ color: moodColor }}>
                {MOOD_FACES[form.mood - 1]} {MOOD_LABELS[form.mood - 1]}
              </span>
            )}
          </div>
          <div className="mood-buttons">
            {[1,2,3,4,5].map(n => (
              <button key={n} type="button"
                className={`mood-btn ${form.mood === n ? 'active' : ''}`}
                onClick={() => set('mood', n)}
                style={form.mood === n ? {
                  borderColor: MOOD_COLORS[n-1],
                  color: MOOD_COLORS[n-1],
                  background: `${MOOD_COLORS[n-1]}15`,
                  boxShadow: `0 0 14px ${MOOD_COLORS[n-1]}40`,
                } : {}}
              >
                <span className="mood-num">{n}</span>
                <span className="mood-face">{MOOD_FACES[n-1]}</span>
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1.5rem' }}>
          {loading
            ? <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem' }}>
                <SpinIcon /> Analyzing…
              </span>
            : '→  Run Health Analysis'}
        </button>
      </form>
    </div>
  );
};

export default HealthForm;