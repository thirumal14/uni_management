import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import LecturerDashboard from './pages/lecturer/LecturerDashboard';
import Courses from './pages/common/Courses';
import CourseDetails from './pages/common/CourseDetails';
import UserManagement from './pages/admin/UserManagement';
import AdminCourses from './pages/admin/AdminCourses';
import LecturerCourses from './pages/lecturer/LecturerCourses';
import Grading from './pages/lecturer/Grading';
import Assignments from './pages/common/Assignments';
import Messages from './pages/common/Messages';
import AssignmentArrangement from './pages/lecturer/AssignmentArrangement';
import AdminClassrooms from './pages/admin/AdminClassrooms';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

import ErrorBoundary from './components/common/ErrorBoundary';

/**
 * ProtectedRoute: Logic-based router guard.
 * Concept: Ensures ONLY authenticated users with matching roles can enter specific portals.
 * Rationale: Prevents unauthorized account traversal (e.g., student attempting to access admin hub).
 */
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  // Handling the "Stale State" - If system is initializing, show a graceful loader.
  if (loading) return (
    <div className="min-h-screen bg-[#080b14] flex items-center justify-center">
       <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">Decrypting Kernel...</p>
       </div>
    </div>
  );
  
  // Handling the "Null User" - If no session found, kick to landing for re-auth.
  if (!user) return <Navigate to="/" />;

  // Handling the "Authorization Breach" - If role doesn't match requirement, revert to home.
  if (role && user.role !== role) {
    console.error(`Security Incident: Unauthorized access attempt to ${role} workspace by ${user.role}`);
    return <Navigate to="/" />;
  }

  return <ErrorBoundary>{children}</ErrorBoundary>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login/:role" element={<Login />} />
          <Route path="/login" element={<Navigate to="/login/student" />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<DashboardRedirect />} />
            
            {/* Admin Routes */}
            <Route path="admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="admin/users" element={<ProtectedRoute role="admin"><UserManagement /></ProtectedRoute>} />
            <Route path="admin/courses" element={<ProtectedRoute role="admin"><AdminCourses /></ProtectedRoute>} />
            <Route path="admin/classrooms" element={<ProtectedRoute role="admin"><AdminClassrooms /></ProtectedRoute>} />
            
            {/* Student Routes */}
            <Route path="student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
            
            {/* Lecturer Routes */}
            <Route path="lecturer" element={<ProtectedRoute role="lecturer"><LecturerDashboard /></ProtectedRoute>} />
            <Route path="lecturer/courses" element={<ProtectedRoute role="lecturer"><LecturerCourses /></ProtectedRoute>} />
            <Route path="lecturer/arrangement" element={<ProtectedRoute role="lecturer"><AssignmentArrangement /></ProtectedRoute>} />
            <Route path="lecturer/grading" element={<ProtectedRoute role="lecturer"><Grading /></ProtectedRoute>} />
            
            {/* Common Protected Routes */}
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:id" element={<CourseDetails />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="messages" element={<Messages />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (user?.role === 'admin') return <Navigate to="admin" />;
  if (user?.role === 'lecturer') return <Navigate to="lecturer" />;
  if (user?.role === 'student') return <Navigate to="student" />;
  return <Navigate to="/" />;
};

export default App;
