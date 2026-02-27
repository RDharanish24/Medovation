import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RelaxProvider } from './context/RelaxContext';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import RelaxDashboard from './pages/RelaxDashboard';
import Wearables from './pages/Wearables';
import Breathing from './pages/activities/Breathing';
import EyeExercises from './pages/activities/EyeExercises';
import Grounding from './pages/activities/Grounding';
import Meditation from './pages/activities/Meditation';
import PMR from './pages/activities/PMR';
import './styles.css';
const AuthGuard = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

const PrivateGuard = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RelaxProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />

            {/* New Relaxation Routes */}
            <Route path="/relax" element={<PrivateGuard><RelaxDashboard /></PrivateGuard>} />
            <Route path="/relax/breathing" element={<PrivateGuard><Breathing /></PrivateGuard>} />
            <Route path="/relax/eye-exercises" element={<PrivateGuard><EyeExercises /></PrivateGuard>} />
            <Route path="/relax/grounding" element={<PrivateGuard><Grounding /></PrivateGuard>} />
            <Route path="/relax/meditation" element={<PrivateGuard><Meditation /></PrivateGuard>} />
            <Route path="/relax/pmr" element={<PrivateGuard><PMR /></PrivateGuard>} />

            {/* Wearables Route */}
            <Route path="/wearables" element={<PrivateGuard><Wearables /></PrivateGuard>} />

            <Route
              path="/auth"
              element={
                <AuthGuard>
                  <AuthPage />
                </AuthGuard>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RelaxProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;