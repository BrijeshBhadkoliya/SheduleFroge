import { Authentication } from './component/Authentication/Authentication';
import { Dashboard } from './component/Master/DashBoard/dashboard';
import { UserDashboard } from './component/User/DashBoard/dashboard';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { ForGotPassWord } from './component/Authentication/ForgotPassword';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem('authToken');
  console.log("token",token)
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Authentication />} />
        <Route path="/auth/forgotpasword/login" element={<ForGotPassWord />} />
        <Route
          path="/master/dashborad"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/dashborad"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;