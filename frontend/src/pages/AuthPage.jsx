import { useState } from 'react';
import Login from '../components/Login';
import Register from '../components/Register';

const HeartbeatSVG = () => (
  <svg className="hb-svg" viewBox="0 0 300 60" fill="none" height="48">
    <path
      className="hb-path"
      d="M0,30 L40,30 L55,10 L70,50 L85,20 L100,42 L115,30 L160,30 L175,8 L190,52 L205,22 L220,38 L235,30 L300,30"
      stroke="#00ff9d"
      strokeWidth="2"
      fill="none"
    />
    {/* Animated glow dot */}
    <circle r="4" fill="#00ff9d" opacity="0.9">
      <animateMotion
        dur="3s"
        repeatCount="indefinite"
        path="M0,30 L40,30 L55,10 L70,50 L85,20 L100,42 L115,30 L160,30 L175,8 L190,52 L205,22 L220,38 L235,30 L300,30"
      />
    </circle>
  </svg>
);

const AuthPage = () => {
  const [view, setView] = useState('login');

  return (
    <div className="auth-page">
      {/* Left brand panel */}
      <div className="auth-brand">
        {/* Animated rings */}
        <div className="auth-rings">
          <div className="auth-ring" />
          <div className="auth-ring" />
          <div className="auth-ring" />
        </div>
        {/* Floating orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />

        <div className="auth-brand-content">
          <div className="brand-logo">
            <div className="brand-logo-icon">💓</div>
            <span className="brand-logo-name">HealthMonitor</span>
          </div>

          <h1>
            Your Health,<br />
            <span className="text-gradient">Intelligently</span><br />
            Monitored
          </h1>

          <p className="auth-brand-desc">
            AI-powered biometric analysis, real-time risk assessment,
            and personalized health intelligence — all in one dashboard.
          </p>

          <ul className="brand-features">
            {[
              { icon: '📊', text: 'Instant health risk scoring with ML analysis' },
              { icon: '🤖', text: 'AI health assistant, available 24/7' },
              { icon: '📈', text: 'Track biometric trends over time' },
              { icon: '🔒', text: 'End-to-end encrypted health data' },
            ].map((f, i) => (
              <li key={i} style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="feat-dot" />
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>{f.icon}</span>
                {f.text}
              </li>
            ))}
          </ul>

          <div className="heartbeat-wrap">
            <div className="hb-label">
              <div className="hb-dot" />
              Live biometric monitoring
            </div>
            <HeartbeatSVG />
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-form-wrapper">
        {view === 'login'
          ? <Login onSwitch={() => setView('register')} />
          : <Register onSwitch={() => setView('login')} />
        }
      </div>
    </div>
  );
};

export default AuthPage;