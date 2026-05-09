import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './lib/i18n';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import RegisterComplaint from './pages/RegisterComplaint';
import TrackComplaint from './pages/TrackComplaint';
import PublicDashboard from './pages/PublicDashboard';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminComplaints from './pages/admin/Complaints';
import AdminReports from './pages/admin/Reports';
import AdminUsers from './pages/admin/Users';
import ComplaintDetails from './pages/admin/ComplaintDetails';

import AdminLayout from './components/AdminLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50 text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">Authenticating...</div>;
  if (!user) return <Navigate to="/admin/login" />;
  return <AdminLayout>{children}</AdminLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-blue-100 selection:text-blue-900">
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            {/* Admin Portal handles its own layout/sidebar */}
            <Route 
              path="/admin/*" 
              element={
                <ProtectedRoute>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="complaints" element={<AdminComplaints />} />
                    <Route path="complaints/:id" element={<ComplaintDetails />} />
                    <Route path="reports" element={<AdminReports />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="*" element={<Navigate to="dashboard" />} />
                  </Routes>
                </ProtectedRoute>
              } 
            />

            {/* Public Layout */}
            <Route path="*" element={
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/register" element={<RegisterComplaint />} />
                    <Route path="/track" element={<TrackComplaint />} />
                    <Route path="/dashboard" element={<PublicDashboard />} />
                    <Route path="/about" element={<div className="py-20 text-center text-slate-400 font-bold uppercase tracking-tighter">About Digital Grievance Portal</div>} />
                    <Route path="/faq" element={<div className="py-20 text-center text-slate-400 font-bold uppercase tracking-tighter text-3xl">Frequently Asked Questions</div>} />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
