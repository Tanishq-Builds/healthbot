import React, { useState, useEffect } from 'react';
import API from '../api';
import { Heart, Plus, Pill, ShieldAlert, Sparkles, Activity, PlusCircle, CheckCircle2, ChevronRight, X, Loader2, Thermometer } from 'lucide-react';

export default function DashboardPage() {
  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username') || 'User';

  const [healthScore, setHealthScore] = useState(85);
  const [medications, setMeds] = useState([]);
  const [recentSymptoms, setRecentSymptoms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [severity, setSeverity] = useState(3);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [symptomResult, setSymptomResult] = useState(null); // stores analysis result

  // Medication form states
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medSchedule, setMedSchedule] = useState('');
  const [medLoading, setMedLoading] = useState(false);

  const symptomOptions = [
    "Headache", "Fever", "Cough", "Sore Throat", "Fatigue", 
    "Nausea", "Stomach Ache", "Chest Pain", "Shortness of Breath", "Dizziness"
  ];

  const fetchDashboardData = async () => {
    try {
      const response = await API.get(`/api/health/dashboard/${userId}`);
      if (response.data.success) {
        const { health_score, recent_symptoms, medications } = response.data.data;
        setHealthScore(health_score);
        setRecentSymptoms(recent_symptoms || []);
        setMeds(medications || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchDashboardData();
    }
  }, [userId]);

  const handleSymptomSelect = (symptom) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const submitSymptoms = async (e) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) return;

    setTrackingLoading(true);
    try {
      const response = await API.post('/api/symptoms/track', {
        user_id: userId,
        symptoms: selectedSymptoms,
        severity: parseInt(severity)
      });
      
      if (response.data.success) {
        const parsedAnalysis = JSON.parse(response.data.analysis);
        setSymptomResult(parsedAnalysis);
        setSelectedSymptoms([]);
        setSeverity(3);
        // Refresh score and history
        fetchDashboardData();
      }
    } catch (error) {
      console.error("Error tracking symptoms", error);
    } finally {
      setTrackingLoading(false);
    }
  };

  const addMedication = async (e) => {
    e.preventDefault();
    if (!medName.trim()) return;

    setMedLoading(true);
    try {
      const response = await API.post('/api/medications', {
        user_id: userId,
        name: medName,
        dosage: medDosage,
        schedule: medSchedule
      });

      if (response.data.success) {
        setMedName('');
        setMedDosage('');
        setMedSchedule('');
        fetchDashboardData();
      }
    } catch (error) {
      console.error("Error adding medication", error);
    } finally {
      setMedLoading(false);
    }
  };

  const toggleMedStatus = async (medId, currentStatus) => {
    try {
      const response = await API.put(`/api/medications/${medId}`, {
        is_active: !currentStatus
      });
      if (response.data.success) {
        fetchDashboardData();
      }
    } catch (error) {
      console.error("Error toggling medication status", error);
    }
  };

  // SVG parameters for score circle
  const radius = 60;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  const getScoreColor = (score) => {
    if (score >= 80) return 'stroke-emerald-500 text-emerald-600 bg-emerald-50';
    if (score >= 50) return 'stroke-amber-500 text-amber-600 bg-amber-50';
    return 'stroke-rose-500 text-rose-600 bg-rose-50';
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
          <p className="text-slate-500 text-sm font-semibold">Loading your health dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 relative">
      
      {/* Welcome Message */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
          Hello, {username}
        </h1>
        <p className="text-slate-500 text-sm mt-1 font-medium">
          Here is your health overview and recent recommendations.
        </p>
      </div>

      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Circular Health Score Ring */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm border border-slate-100/50 flex flex-col items-center justify-center text-center">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Wellness Score</h2>
          
          <div className="relative flex items-center justify-center">
            <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
              <circle
                stroke="#e2e8f0"
                fill="transparent"
                strokeWidth={strokeWidth}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                className={`transition-all duration-500 ease-out ${getScoreColor(healthScore).split(' ')[0]}`}
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className={`text-3xl font-extrabold ${getScoreColor(healthScore).split(' ')[1]}`}>{healthScore}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Health index</span>
            </div>
          </div>

          <div className="mt-4 px-4 py-1.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
            <Activity className="w-4 h-4 text-sky-500" />
            <span>Updates dynamically based on logs</span>
          </div>
        </div>

        {/* Card 2: Symptom Tracker Form */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl shadow-sm border border-slate-100/50">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Quick Symptom Tracker</h2>
          
          <form onSubmit={submitSymptoms} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {symptomOptions.map(sym => {
                  const isSelected = selectedSymptoms.includes(sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => handleSymptomSelect(sym)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                        isSelected 
                          ? 'bg-sky-500 text-white border-sky-400 shadow-sm' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Severity Level</span>
                <span className="text-sky-600 font-extrabold">Level {severity} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full accent-sky-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
                <span>Urgent</span>
                <span>Emergency</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={trackingLoading || selectedSymptoms.length === 0}
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:from-slate-200 disabled:to-slate-300 disabled:text-slate-400 text-white rounded-xl font-bold shadow-md shadow-blue-500/10 transition flex items-center justify-center gap-2"
            >
              {trackingLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  <Thermometer className="w-5 h-5" />
                  Analyze & Log Symptoms
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Medications & History Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Medication List */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm border border-slate-100/50 flex flex-col h-[420px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Medications Manager</h2>
            <span className="px-2.5 py-1 bg-sky-50 text-sky-600 text-xs font-bold rounded-lg flex items-center gap-1">
              <Pill className="w-3.5 h-3.5" />
              {medications.filter(m => m.is_active).length} Active
            </span>
          </div>

          {/* Medications Scroll List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {medications.length === 0 ? (
              <div className="text-center text-slate-400 py-12">
                <Pill className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium">No medications added yet.</p>
              </div>
            ) : (
              medications.map(med => (
                <div 
                  key={med.id} 
                  className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all duration-200 ${
                    med.is_active 
                      ? 'bg-white border-slate-100 shadow-sm' 
                      : 'bg-slate-50 border-slate-100 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => toggleMedStatus(med.id, med.is_active)}
                      className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center transition-all ${
                        med.is_active 
                          ? 'border-sky-500 bg-sky-500 text-white shadow-sm' 
                          : 'border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {med.is_active && <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />}
                    </button>
                    <div>
                      <h3 className={`text-sm font-bold ${med.is_active ? 'text-slate-800' : 'text-slate-500 line-through'}`}>
                        {med.name}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        {med.dosage ? med.dosage : 'No Dosage'} • {med.schedule ? med.schedule : 'PRN'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Medication Form */}
          <form onSubmit={addMedication} className="mt-4 pt-4 border-t border-slate-100 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medication Name"
                className="col-span-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
              />
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="Dosage (e.g. 500mg)"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
              />
              <input
                type="text"
                value={medSchedule}
                onChange={(e) => setMedSchedule(e.target.value)}
                placeholder="Time (8:00 AM)"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              disabled={medLoading || !medName.trim()}
              className="w-full py-2 bg-sky-50 hover:bg-sky-100 disabled:bg-slate-50 disabled:text-slate-300 text-sky-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border border-sky-100/30"
            >
              {medLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add Medication
            </button>
          </form>
        </div>

        {/* Recent Symptom History Feed */}
        <div className="glass-panel p-6 rounded-3xl shadow-sm border border-slate-100/50 flex flex-col h-[420px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Recent Logs</h2>
            <span className="text-xs text-slate-400 font-bold">Past 30 Days</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {recentSymptoms.length === 0 ? (
              <div className="text-center text-slate-400 py-12">
                <Activity className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-medium">No symptoms logged recently.</p>
              </div>
            ) : (
              recentSymptoms.map((entry, idx) => (
                <div key={entry.id || idx} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-wrap gap-1.5 max-w-[70%]">
                      {entry.symptoms.map(s => (
                        <span key={s} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-600">
                          {s}
                        </span>
                      ))}
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      entry.severity >= 4 
                        ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                        : entry.severity >= 3 
                        ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    }`}>
                      Severity: {entry.severity}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mt-1">
                    <span>{new Date(entry.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    <button 
                      onClick={() => setSymptomResult(JSON.parse(entry.ai_analysis))}
                      className="text-sky-600 hover:text-blue-700 hover:underline flex items-center font-bold"
                    >
                      View Report
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Analysis Result Modal */}
      {symptomResult && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-100 shadow-2xl p-6 md:p-8 flex flex-col max-h-[90vh] relative">
            
            {/* Close Button */}
            <button 
              onClick={() => setSymptomResult(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="p-2.5 bg-gradient-to-tr from-sky-400 to-blue-500 rounded-2xl text-white">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-800">Symptom Assessment Report</h3>
                <p className="text-xs text-slate-400 font-medium">AI-generated triage and health guidance</p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1 text-sm text-slate-600">
              
              {/* Triage Alert Box */}
              <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
                symptomResult.triage === 'High' 
                  ? 'bg-rose-50 border-rose-100 text-rose-800' 
                  : symptomResult.triage === 'Medium' 
                  ? 'bg-amber-50 border-amber-100 text-amber-800' 
                  : 'bg-emerald-50 border-emerald-100 text-emerald-800'
              }`}>
                <ShieldAlert className={`w-5 h-5 shrink-0 ${
                  symptomResult.triage === 'High' ? 'text-rose-500' : symptomResult.triage === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                }`} />
                <div>
                  <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5 text-sm uppercase tracking-wide">
                    Triage Alert: {symptomResult.triage}
                  </h4>
                  <p className="text-xs mt-1 leading-relaxed font-medium">
                    {symptomResult.doctor_visit_recommendation}
                  </p>
                </div>
              </div>

              {/* Possible Causes */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Possible Causes</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {symptomResult.possible_causes?.map((cause, i) => (
                    <div key={i} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                      {cause}
                    </div>
                  ))}
                </div>
              </div>

              {/* Self-Care Steps */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Self-Care Steps</h4>
                <ul className="space-y-1.5 pl-4 list-disc list-none relative">
                  {symptomResult.self_care_steps?.map((step, i) => (
                    <li key={i} className="pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-sky-500 before:font-bold text-xs font-medium text-slate-600">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Doctor Questions */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-700 uppercase tracking-wider text-xs">Questions for your Doctor</h4>
                <ul className="space-y-1.5 pl-4 list-disc list-none relative">
                  {symptomResult.doctor_questions?.map((q, i) => (
                    <li key={i} className="pl-4 relative before:content-['?'] before:absolute before:left-0 before:text-sky-500 before:font-bold text-xs font-medium text-slate-600">
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-100 pt-4 mt-5 flex justify-end">
              <button 
                onClick={() => setSymptomResult(null)}
                className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Close Report
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
