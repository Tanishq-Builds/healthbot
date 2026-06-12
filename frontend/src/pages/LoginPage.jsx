import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { Heart, User, Mail, Lock, Calendar, ClipboardList, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [healthConditions, setHealthConditions] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Log in
        const response = await API.post('/api/auth/login', {
          username,
          password
        });
        
        const { token, user_id, age, health_conditions } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('userId', user_id);
        localStorage.setItem('username', username);
        localStorage.setItem('age', age || '');
        localStorage.setItem('healthConditions', health_conditions || '');
        
        navigate('/dashboard');
      } else {
        // Register
        if (!email) {
          setError('Email is required for registration');
          setLoading(false);
          return;
        }
        
        const response = await API.post('/api/auth/register', {
          username,
          email,
          password,
          age: age ? parseInt(age) : null,
          health_conditions: healthConditions
        });
        
        const { token, user_id } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('userId', user_id);
        localStorage.setItem('username', username);
        localStorage.setItem('age', age || '');
        localStorage.setItem('healthConditions', healthConditions);
        
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-tr from-sky-400 via-blue-500 to-indigo-600 p-4 relative overflow-hidden">
      {/* Background blur blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-75"></div>

      {/* Main card */}
      <div className="w-full max-w-lg glass-panel rounded-3xl shadow-2xl overflow-hidden relative z-10 p-8 md:p-10 border border-white/20">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3.5 bg-gradient-to-tr from-sky-500 to-blue-600 rounded-2xl shadow-lg text-white mb-4">
            <Heart className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {isLogin ? 'Welcome Back' : 'Join HealthBot Pro'}
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">
            {isLogin ? 'Manage your health and talk to our AI companion' : 'Create an account to start tracking symptoms'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User className="w-5 h-5" />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="johndoe"
                className="w-full pl-11 pr-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 text-sm font-medium"
              />
            </div>
          </div>

          {/* Email (Registration only) */}
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="w-full pl-11 pr-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 text-sm font-medium"
              />
            </div>
          </div>

          {/* Age & Conditions (Registration only) */}
          {!isLogin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Age */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Age</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Calendar className="w-5 h-5" />
                  </span>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    min="1"
                    max="120"
                    className="w-full pl-11 pr-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Health Conditions */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Conditions</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <ClipboardList className="w-5 h-5" />
                  </span>
                  <input
                    type="text"
                    value={healthConditions}
                    onChange={(e) => setHealthConditions(e.target.value)}
                    placeholder="Asthma, None, etc."
                    className="w-full pl-11 pr-4 py-3 bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all placeholder-slate-400 text-slate-800 text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:from-sky-400 disabled:to-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Toggle link */}
        <div className="text-center mt-6">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-sm text-sky-600 hover:text-blue-700 font-bold transition hover:underline"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Log In'}
          </button>
        </div>
      </div>
    </div>
  );
}
