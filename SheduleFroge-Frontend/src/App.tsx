import { Authentication } from './component/Authentication/Authentication';
import { Dashboard } from './component/Master/DashBoard/dashboard';
import { UserDashboard } from './component/User/DashBoard/dashboard';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { ForGotPassWord } from './component/Authentication/ForgotPassword';
import { Projects } from './component/User/Project/project';
import { TaskMange } from './component/User/Task Mangement/taskmange';
import { AttendanceTaskBoard } from './component/User/Shedule/shedule';
import { ChatBoard } from './component/User/ChatColleabs/chatcollabs';
import { SUbUSer } from './component/User/SubUser/subusers';
import { RoleManage } from './component/User/Role/roles';
import { Reports } from './component/User/Report/Report';
import { SubUserDashboard } from './component/SubUser/DashBoard/dashboard';
import { SubProjects } from './component/SubUser/Project/project';
import { SubTaskMange } from './component/SubUser/Task Mangement/taskmange';
import { SubChatBoard } from './component/SubUser/ChatColleabs/chatcollabs';
import { SubReports } from './component/SubUser/Report/Report';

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
         <Route
          path="/user/projects"
          element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          }
        />
         <Route
          path="/user/tasksmangment"
          element={
            <ProtectedRoute>
              <TaskMange />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/sheduleshedule"
          element={
            <ProtectedRoute>
              <AttendanceTaskBoard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/chatboard"
          element={
            <ProtectedRoute>
              <ChatBoard />
            </ProtectedRoute>
          }
        />
          <Route
          path="/user/SubUser"
          element={
            <ProtectedRoute>
              <SUbUSer />
            </ProtectedRoute>
          }
        />
          <Route
          path="/user/rolemanage"
          element={
            <ProtectedRoute>
              <RoleManage />
            </ProtectedRoute>
          }
        />
          <Route
          path="/user/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />

          <Route
          path="/subuser/dashborad"
          element={
            <ProtectedRoute>
              <SubUserDashboard />
            </ProtectedRoute>
          }
        />
         <Route
          path="/user/projects"
          element={
            <ProtectedRoute>
              <SubProjects />
            </ProtectedRoute>
          }
        />
         <Route
          path="/subuser/tasksmangment"
          element={
            <ProtectedRoute>
              <SubTaskMange />
            </ProtectedRoute>
          }
        />

    
        <Route
          path="/subuser/chatboard"
          element={
            <ProtectedRoute>
              <SubChatBoard />
            </ProtectedRoute>
          }
        />
        
          <Route
          path="/subuser/reports"
          element={
            <ProtectedRoute>
              <SubReports />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;