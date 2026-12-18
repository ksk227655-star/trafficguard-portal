import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import PublicLookup from './pages/PublicLookup';
import Dashboard from './pages/Dashboard';
import ReportViolation from './pages/ReportViolation';
import MyReports from './pages/MyReports';
import FinesPage from './pages/FinesPage';
import DisputesPage from './pages/DisputesPage';
import OfficerQueue from './pages/OfficerQueue';
import IssueDirectFine from './pages/IssueDirectFine';
import AdminRegions from './pages/AdminRegions';
import AdminUsers from './pages/AdminUsers';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/lookup" element={<PublicLookup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />

          {/* Shared Authenticated Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fines"
            element={
              <ProtectedRoute>
                <FinesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/disputes"
            element={
              <ProtectedRoute>
                <DisputesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Citizen Routes */}
          <Route
            path="/report-violation"
            element={
              <ProtectedRoute roles={['citizen', 'officer', 'admin']}>
                <ReportViolation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute roles={['citizen']}>
                <MyReports />
              </ProtectedRoute>
            }
          />

          {/* Officer / Supervisor / Admin Routes */}
          <Route
            path="/officer/queue"
            element={
              <ProtectedRoute roles={['officer', 'supervisor', 'admin']}>
                <OfficerQueue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/officer/issue-fine"
            element={
              <ProtectedRoute roles={['officer', 'admin']}>
                <IssueDirectFine />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/regions"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminRegions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
