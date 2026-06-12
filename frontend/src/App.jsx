import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, LayoutDashboard, History, LogOut, Heart, User } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  
  if (!token || !userId) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Sidebar Layout Wrapper
const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('age');
    localStorage.removeItem('healthConditions');
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/chat', name: 'Health Chatbot', icon: MessageSquare },
    { path: '/history', name: 'History & Trends', icon: History },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-200/50 shadow-sm z-10">
        {/* Brand Logo */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="p-2 bg-gradient-to-tr from-sky-500 to-blue-600 rounded-xl shadow-md text-white">
            <Heart className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-sky-600 to-blue-700 bg-clip-text text-transparent">
              HealthBot Pro
            </h1>
            <p className="text-xs text-slate-500 font-medium">Your Health Companion</p>
          </div>
        </div>

        {/* User Card */}
        <div className="mx-4 my-6 p-4 bg-gradient-to-br from-sky-500/10 to-blue-600/10 rounded-2xl border border-sky-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-semibold shadow-sm">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h2 className="text-sm font-semibold text-slate-800 truncate">{username}</h2>
            <div className="flex items-center gap-1.5 text-xs text-sky-600 font-medium mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Active Profile
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-blue-500/15 translate-x-1'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3.5 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 text-rose-500" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Navbar */}
        <header className="md:hidden flex items-center justify-between px-6 py-4 glass-panel border-b border-slate-200/50 shadow-sm z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gradient-to-tr from-sky-500 to-blue-600 rounded-lg text-white">
              <Heart className="w-5 h-5" />
            </div>
            <span className="font-bold bg-gradient-to-r from-sky-600 to-blue-700 bg-clip-text text-transparent">
              HealthBot Pro
            </span>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
          {children}
        </main>

        {/* Mobile Footer Tab Bar */}
        <nav className="md:hidden flex border-t border-slate-200/50 glass-panel py-2 shadow-lg">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 gap-1 text-center py-1 transition ${
                  isActive ? 'text-sky-600 font-bold' : 'text-slate-500 font-medium'
                }`}
              >
                <Icon className={`w-5.5 h-5.5 ${isActive ? 'text-sky-500' : 'text-slate-400'}`} />
                <span className="text-[10px]">{item.name.split(' ')[0]}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Application Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Layout>
                <ChatPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <Layout>
                <HistoryPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Default Redirects */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
