import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HealthForm from './HealthForm';
import HealthScoreCard from './HealthScoreCard';
import Alerts from './Alerts';
import ChatUI from './ChatUI';

/* ── Sparkline SVG ──────────────────────────────────────────── */
const Sparkline = ({ data, color, width = 70, height = 32 }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
      <circle
        cx={(data.length - 1) / (data.length - 1) * width}
        cy={height - ((data.at(-1) - min) / range) * (height - 4) - 2}
        r="3"
        fill={color}
      />
    </svg>
  );
};

/* ── Animated Bar Chart ─────────────────────────────────────── */
const BarChart = ({ data }) => {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(false);
    const t = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(t);
  }, [data]);

  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="bar-chart-wrap">
      {data.map((d, i) => (
        <div key={i} className="bci">
          <span className="bc-val">{d.value}</span>
          <div
            className="bc-bar"
            style={{
              height: animated ? `${(d.value / max) * 100}%` : '4px',
              background: d.color,
              transition: `height 0.9s cubic-bezier(0.4,0,0.2,1) ${i * 0.08}s`
            }}
          />
          <span className="bc-lbl">{d.label}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Stat Chip ─────────────────────────────────────────────── */
const StatChip = ({ icon, label, value, sub, color, cls, spark }) => (
  <div className={`stat-chip ${cls}`}>
    <div className="stat-ico">{icon}</div>
    <div className="stat-info">
      <div className="stat-lbl">{label}</div>
      <div className="stat-val">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
    {spark && <Sparkline data={spark} color={color} />}
  </div>
);

/* ── Dashboard ─────────────────────────────────────────────── */
const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('health');
  const [result, setResult] = useState(null);
  const [lastData, setLastData] = useState(null);
  const [chartTab, setChartTab] = useState('bar');

  /* Reset Data */
  const resetData = () => {
    setResult(null);
    setLastData(null);
  };

  /* Stats chips */
  const stats = [
    {
      icon: '💓',
      label: 'Health Score',
      value: result ? `${result.healthScore}` : '—',
      sub: result ? result.riskLevel : 'No data yet',
      color: 'var(--cyan)',
      cls: 'c-cyan',
      spark: [72, 75, 70, 78, 74, 80, 77, 82]
    },
    {
      icon: '💗',
      label: 'Heart Rate',
      value: lastData ? `${lastData.heartRate} bpm` : '—',
      sub: 'last entry',
      color: 'var(--red)',
      cls: 'c-red',
      spark: [68, 72, 70, 75, 71, 69, 74, 72]
    },
    {
      icon: '📊',
      label: 'BMI',
      value: lastData ? `${lastData.bmi}` : '—',
      sub: 'kg/m²',
      color: 'var(--violet)',
      cls: 'c-violet',
      spark: [22, 23, 22.5, 24, 23.8, 23, 22.8, 23.2]
    },
    {
      icon: '😴',
      label: 'Sleep',
      value: lastData ? `${lastData.sleepHours}h` : '—',
      sub: 'last night',
      color: 'var(--amber)',
      cls: 'c-amber',
      spark: [6, 7, 5, 8, 7, 6.5, 8, 7]
    }
  ];

  const activityPct = {
    sedentary: 15,
    light: 35,
    moderate: 60,
    active: 80,
    very_active: 100
  };

  const barData = lastData ? [
    { label: 'HR', value: lastData.heartRate || 0, color: 'var(--red)' },
    { label: 'BP Sys', value: lastData.bpSystolic || 0, color: 'var(--blue)' },
    {
      label: 'Temp',
      value: lastData.temperature
        ? Math.round((lastData.temperature - 35) * 20)
        : 0,
      color: 'var(--amber)'
    },
    { label: 'BMI', value: lastData.bmi ? Math.round(lastData.bmi * 2) : 0, color: 'var(--violet)' },
    { label: 'Sleep', value: (lastData.sleepHours || 0) * 8, color: 'var(--yellow)' },
    { label: 'Activity', value: activityPct[lastData.activityLevel] || 0, color: 'var(--green)' }
  ] : [
    { label: 'HR', value: 72, color: 'var(--red)' },
    { label: 'BP Sys', value: 120, color: 'var(--blue)' },
    { label: 'Temp', value: 32, color: 'var(--amber)' },
    { label: 'BMI', value: 46, color: 'var(--violet)' },
    { label: 'Sleep', value: 64, color: 'var(--yellow)' },
    { label: 'Activity', value: 60, color: 'var(--green)' }
  ];

  return (
    <div className="dashboard">
      <div className="scan-line" />

      <header className="dash-header">
        <div className="dash-logo">
          <div className="logo-icon">💓</div>
          HealthMonitor
        </div>

        <nav className="dash-nav">
          <button className={tab === 'health' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setTab('health')}>
            📊 Health
          </button>

          <button className={tab === 'analytics' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setTab('analytics')}>
            📈 Analytics
          </button>

          <button className={tab === 'chat' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setTab('chat')}>
            🤖 AI Chat
          </button>

          <button className="nav-btn"
            onClick={() => navigate('/relax')}>
            🧘 Relax
          </button>

          <button className="nav-btn"
            onClick={() => navigate('/wearables')}>
            ⌚ Wearables
          </button>
        </nav>

        <div className="dash-user" style={{ display: 'flex', gap: '0.6rem' }}>
          <button className="btn-outline" onClick={resetData}>
            🔄 Reset
          </button>
          <button className="btn-outline" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="dash-main">

        <div className="stats-bar">
          {stats.map((s, i) => <StatChip key={i} {...s} />)}
        </div>

        {/* Health Tab */}
        {tab === 'health' && (
          <div className="health-layout">
            <div className="health-left">
              <HealthForm
                onBeforeSubmit={setLastData}
                onResult={(data) => {
                  setResult(data);
                  setLastData(prev => prev || prev);
                }}
              />
            </div>

            <div className="health-right">
              {result ? (
                <>
                  <HealthScoreCard
                    score={result.healthScore}
                    riskLevel={result.riskLevel}
                    formData={lastData}
                  />
                  <Alerts
                    riskLevel={result.riskLevel}
                    score={result.healthScore}
                  />
                </>
              ) : (
                <div className="card placeholder-card">
                  <div className="ph-icon">📊</div>
                  <h3>Awaiting Your Data</h3>
                  <p>
                    Fill in the biometric form to receive your personalized health score.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {tab === 'analytics' && (
          <div className="health-layout">
            <div className="health-left">
              <div className="card">
                <h3>📊 Metrics Overview</h3>

                <div className="chart-tabs">
                  <button
                    className={chartTab === 'bar' ? 'ctab active' : 'ctab'}
                    onClick={() => setChartTab('bar')}
                  >
                    Bar
                  </button>


                </div>

                {chartTab === 'bar'
                  ? <BarChart data={barData} />
                  : <LineChart />
                }
              </div>
            </div>

            <div className="health-right">
              <div className="card">
                <h3>🎯 Health Targets</h3>

                {/* Targets list */}
                <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[
                    { name: 'Heart Rate', yours: lastData?.heartRate ? `${lastData.heartRate} bpm` : '—', target: '60–100 bpm', ok: lastData?.heartRate >= 60 && lastData?.heartRate <= 100 },
                    { name: 'BP Systolic', yours: lastData?.bpSystolic ? `${lastData.bpSystolic} mmHg` : '—', target: '< 120 mmHg', ok: lastData?.bpSystolic < 120 },
                    { name: 'Temperature', yours: lastData?.temperature ? `${lastData.temperature} °C` : '—', target: '36.1–37.2 °C', ok: lastData?.temperature >= 36.1 && lastData?.temperature <= 37.2 },
                    { name: 'BMI', yours: lastData?.bmi ? `${lastData.bmi}` : '—', target: '18.5–24.9', ok: lastData?.bmi >= 18.5 && lastData?.bmi < 25 },
                    { name: 'Sleep Hours', yours: lastData?.sleepHours ? `${lastData.sleepHours}h` : '—', target: '7–9 hours', ok: lastData?.sleepHours >= 7 && lastData?.sleepHours <= 9 }
                  ].map((row, i) => (
                    <div key={i} className="card">
                      <div>{row.name}</div>
                      <div>Target: {row.target}</div>
                      <div>{row.yours}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {tab === 'chat' && (
          <div className="chat-layout">
            <ChatUI />
          </div>
        )}

      </main>
    </div>
  );
};



export default Dashboard;