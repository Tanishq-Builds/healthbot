import React, { useState, useEffect } from 'react';
import API from '../api';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Calendar, ChevronDown, ChevronUp, Sparkles, Activity, ShieldAlert, AlertCircle, Loader2 } from 'lucide-react';

export default function HistoryPage() {
  const userId = localStorage.getItem('userId');
  const [trends, setTrends] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const fetchHistoryData = async () => {
    try {
      const response = await API.get(`/api/health/dashboard/${userId}`);
      if (response.data.success) {
        const { trends, recent_symptoms } = response.data.data;
        setTrends(trends || []);
        setHistory(recent_symptoms || []);
      }
    } catch (error) {
      console.error("Error fetching history data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchHistoryData();
    }
  }, [userId]);

  const toggleExpand = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const parseAnalysis = (jsonStr) => {
    try {
      return JSON.parse(jsonStr);
    } catch (error) {
      return null;
    }
  };

  const getTriageStyles = (triage) => {
    if (triage === 'High') return 'bg-rose-50 border-rose-100 text-rose-800';
    if (triage === 'Medium') return 'bg-amber-50 border-amber-100 text-amber-800';
    return 'bg-emerald-50 border-emerald-100 text-emerald-800';
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
          <p className="text-slate-500 text-sm font-semibold">Loading health trends and logs...</p>
        </div>
      </div>
    );
  }

  // Filter trends data where count > 0 (to make graph cleaner, or show all dates)
  const chartData = trends.map(t => ({
    date: new Date(t.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    Severity: t.severity
  }));

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Health History & Trends
        </h1>
        <p className="text-slate-500 text-sm mt-1 font-medium">
          Visualize your symptom severity tracking over time and inspect past AI reports.
        </p>
      </div>

      {/* Chart Panel */}
      <div className="glass-panel p-6 rounded-3xl shadow-sm border border-slate-100/50">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-5 h-5 text-sky-500" />
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Symptom Severity Chart (14 Days)</h2>
        </div>

        <div className="w-full h-[300px]">
          {chartData.every(d => d.Severity === 0) ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <AlertCircle className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-sm font-semibold">Log symptoms in the Dashboard to populate chart</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  stroke="#cbd5e1"
                />
                <YAxis 
                  domain={[0, 5]} 
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  stroke="#cbd5e1"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    borderRadius: '16px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    fontSize: '12px',
                    fontWeight: 600
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Severity" 
                  stroke="url(#colorSeverity)" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <defs>
                  <linearGradient id="colorSeverity" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Expandable History Feed */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-5 h-5 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Detailed Log Feed</h2>
        </div>

        {history.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl border border-slate-100/50 text-slate-400">
            <p className="text-sm font-semibold">No symptom records found. Use the dashboard to log symptoms.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => {
              const analysis = parseAnalysis(entry.ai_analysis);
              const isExpanded = expandedId === entry.id;

              return (
                <div 
                  key={entry.id} 
                  className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden transition-all duration-300"
                >
                  {/* Card Header (Clickable) */}
                  <div 
                    onClick={() => toggleExpand(entry.id)}
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition duration-150"
                  >
                    <div className="space-y-1.5 flex-1 pr-4">
                      {/* Symptoms Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {entry.symptoms.map(s => (
                          <span key={s} className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-lg border border-slate-200/30">
                            {s}
                          </span>
                        ))}
                      </div>
                      
                      {/* Timestamp & Basic Metadata */}
                      <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold mt-1">
                        <span>Logged on {new Date(entry.timestamp).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <span>•</span>
                        <span>{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    {/* Right side: Severity and Expand icon */}
                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-lg ${
                        entry.severity >= 4 
                          ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                          : entry.severity >= 3 
                          ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                        Severity: {entry.severity}/5
                      </span>
                      {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>

                  {/* Expanded AI Report */}
                  {isExpanded && analysis && (
                    <div className="px-5 pb-6 pt-2 border-t border-slate-100 bg-slate-50/30 space-y-5 text-sm text-slate-600 animate-slide-down">
                      
                      {/* Triage Alert Banner */}
                      <div className={`p-4 rounded-xl border flex items-start gap-3 mt-3 ${getTriageStyles(analysis.triage)}`}>
                        <ShieldAlert className={`w-5 h-5 shrink-0 ${
                          analysis.triage === 'High' ? 'text-rose-500' : analysis.triage === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                        }`} />
                        <div>
                          <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wide">
                            Triage Assessment: {analysis.triage}
                          </h4>
                          <p className="text-xs mt-1 leading-relaxed font-semibold">
                            {analysis.doctor_visit_recommendation}
                          </p>
                        </div>
                      </div>

                      {/* Main assessment details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* Causes & Self Care */}
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Possible Causes</h4>
                            <div className="flex flex-wrap gap-1.5">
                              {analysis.possible_causes?.map((cause, i) => (
                                <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                                  {cause}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Self-Care Steps</h4>
                            <ul className="space-y-1 pl-4 list-disc list-none relative">
                              {analysis.self_care_steps?.map((step, i) => (
                                <li key={i} className="pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-sky-500 before:font-bold text-xs font-medium text-slate-600">
                                  {step}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Questions for doctor */}
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Questions for your doctor</h4>
                          <ul className="space-y-1.5 pl-4 list-disc list-none relative">
                            {analysis.doctor_questions?.map((q, i) => (
                              <li key={i} className="pl-4 relative before:content-['?'] before:absolute before:left-0 before:text-sky-500 before:font-bold text-xs font-medium text-slate-600">
                                {q}
                              </li>
                            ))}
                          </ul>
                        </div>

                      </div>

                      <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                        <span>Analysis generated by HealthBot Pro AI engine. Always cross-verify with your physician.</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
