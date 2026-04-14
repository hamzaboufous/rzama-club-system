import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

// Public Pages
import Home from './pages/public/Home';
import Matches from './pages/public/Matches';
import Players from './pages/public/Players';
import Academy from './pages/public/Academy';
import Contact from './pages/public/Contact';
import Profile from './pages/public/Profile';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPlayers from './pages/admin/AdminPlayers';
import AdminMatches from './pages/admin/AdminMatches';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMessages from './pages/admin/AdminMessages';
import AdminAcademy from './pages/admin/AdminAcademy';
import AdminSettings from './pages/admin/AdminSettings';
import AdminProtectedRoute from './components/admin/AdminRoute';

// Legacy Dashboard (for existing protected routes)
import Dashboard from './pages/admin/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <div className="min-h-screen bg-dark flex flex-col">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={
                <>
                  <Navbar />
                  <Home />
                  <Footer />
                </>
              } />
              
              <Route path="/matches" element={
                <>
                  <Navbar />
                  <Matches />
                  <Footer />
                </>
              } />
              
              <Route path="/players" element={
                <>
                  <Navbar />
                  <Players />
                  <Footer />
                </>
              } />
              
              <Route path="/academy" element={
                <>
                  <Navbar />
                  <Academy />
                  <Footer />
                </>
              } />
              
              <Route path="/contact" element={
                <>
                  <Navbar />
                  <Contact />
                  <Footer />
                </>
              } />
              
              <Route path="/profile" element={
                <>
                  <Navbar />
                  <Profile />
                  <Footer />
                </>
              } />

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={
                  <>
                    <Navbar />
                    <Dashboard />
                    <Footer />
                  </>
                } />
              </Route>

              {/* Admin Routes - Separate from public site */}
              <Route path="/admin" element={<AdminProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="players" element={<AdminPlayers />} />
                  <Route path="matches" element={<AdminMatches />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="messages" element={<AdminMessages />} />
                  <Route path="academy" element={<AdminAcademy />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>
            </Routes>
          </div>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
