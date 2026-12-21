import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import WardenDashboard from './pages/WardenDashboard';
import RegisterStudent from './pages/RegisterStudent';
import VerifyLeavePage from './pages/VerifyLeavePage';
import GateVerifyPage from './pages/GateVerifyPage';
import StudentRegisterPage from './pages/StudentRegisterPage';
import ConfirmParentPage from './pages/ConfirmParentPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<StudentRegisterPage />} />
          <Route path="/confirm-parent/:token" element={<ConfirmParentPage />} />
          <Route path="/verify-leave/:token" element={<VerifyLeavePage />} />
          <Route path="/verify-gate" element={<GateVerifyPage />} />
          <Route path="/verify-gate/:passId" element={<GateVerifyPage />} />

          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/warden"
            element={
              <ProtectedRoute role="warden">
                <WardenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/warden/register-student"
            element={
              <ProtectedRoute role="warden">
                <RegisterStudent />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}