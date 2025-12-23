import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import DashboardView from './pages/dashboard/Overview';
import DialerView from './pages/dashboard/Dialer';
import HistoryView from './pages/dashboard/History';
import AnalyticsView from './pages/dashboard/Analytics';
import GatewayView from './pages/dashboard/Gateway';
import SettingsView from './pages/dashboard/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import GatewayApp from './pages/GatewayApp';
import { Phone, History, BarChart3, LogOut, LayoutDashboard, Smartphone, Settings, User, Loader2 } from 'lucide-react';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isLoggedIn === null) return <div className="loading-screen"><Loader2 className="animate-spin" /></div>;

  return (
    <Router>
      <div className="mesh-bg"></div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login setIsLoggedIn={() => { }} />} />
        <Route path="/register" element={<Register setIsLoggedIn={() => { }} />} />
        <Route path="/gateway-simulator" element={<GatewayApp />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard/*"
          element={isLoggedIn ? <SidebarLayout /> : <Navigate to="/login" />}
        />
      </Routes>
    </Router>
  );
};

const SidebarLayout: React.FC = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        supabase.from('profiles').select('*').eq('id', session.user.id).single()
          .then(({ data }) => setUser(data));
      }
    });
  }, []);

  return (
    <div className="app-container">
      <nav className="sidebar glass-panel">
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Phone size={24} color="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
          </div>
          <span className="brand-name">CloudBridge</span>
        </div>

        <div className="sidebar-links">
          <NavLink icon={<LayoutDashboard size={20} />} label="Overview" to="/dashboard" />
          <NavLink icon={<Phone size={20} />} label="Dialer" to="/dashboard/dialer" />
          <NavLink icon={<History size={20} />} label="History" to="/dashboard/history" />
          <NavLink icon={<BarChart3 size={20} />} label="Analytics" to="/dashboard/analytics" />
          <NavLink icon={<Smartphone size={20} />} label="Gateway" to="/dashboard/gateway" />
        </div>

        <div className="sidebar-footer">
          <Link to="/dashboard/settings" className="user-profile-nav">
            <div className="user-avatar">
              <User size={18} />
            </div>
            <div className="user-mini-info">
              <span className="name">{user?.full_name || 'User'}</span>
              <span className="status">{user?.current_plan || 'Free Plan'}</span>
            </div>
            <Settings size={16} className="settings-gear" />
          </Link>
          <button className="logout-btn" onClick={() => supabase.auth.signOut()}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardView />} />
          <Route path="/dialer" element={<DialerView />} />
          <Route path="/history" element={<HistoryView />} />
          <Route path="/analytics" element={<AnalyticsView />} />
          <Route path="/gateway" element={<GatewayView />} />
          <Route path="/settings" element={<SettingsView />} />
        </Routes>
      </main>
    </div>
  );
};

const NavLink = ({ icon, label, to }: { icon: any, label: string, to: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} className={`nav-item ${isActive ? 'active' : ''}`}>
      {icon}
      <span>{label}</span>
    </Link>
  );
};

export default App;
