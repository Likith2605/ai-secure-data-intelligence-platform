import React, { useState } from 'react';
import axios from 'axios';
import InputForms from './components/InputForms';
import Dashboard from './components/Dashboard';
import { ShieldCheck, ShieldAlert, Loader2 } from 'lucide-react';

const API_URL = "http://localhost:5000/analyze";

export default function App() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleClear = () => {
    setAnalysisResult(null);
    setError("");
  };

  const handleAnalyze = async (formData) => {
    setLoading(true);
    setError("");
    setAnalysisResult(null);

    try {
      const response = await axios({
        method: 'post',
        url: API_URL,
        data: formData,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log("API RESULT:", response.data);
      setAnalysisResult(response.data);
    } catch (err) {
      console.error(err);
      const backendError = err.response?.data?.summary || err.response?.data?.error;
      setError(backendError || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center py-10 px-4 md:px-8">
      {/* Dynamic Cyber Background Grid */}
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-20" 
           style={{ backgroundImage: 'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute inset-0 z-[-1] bg-gradient-to-b from-transparent via-[#0b1120]/80 to-[#0b1120]" />

      {/* Header with improved aesthetics */}
      <header className="mb-14 text-center space-y-4 relative">
        <div className="flex justify-center mb-6">
          <div className="relative group">
            <div className="absolute inset-0 blur-3xl bg-primary/40 rounded-full group-hover:bg-accent/40 transition-colors animate-pulse"></div>
            <div className="relative z-10 p-5 bg-slate-900/60 border border-white/10 rounded-3xl backdrop-blur-3xl shadow-2xl animate-float">
                <ShieldCheck size={72} className="text-primary group-hover:text-accent transition-colors duration-500" />
            </div>
          </div>
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
           <span className="bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent drop-shadow-sm">
             SecureData Intelligence
           </span>
        </h1>
        <p className="text-slate-400 max-w-2xl text-lg mt-2 mx-auto font-medium tracking-wide uppercase text-xs">
          Gateway • Data Scanner • Log Analyzer • Risk Engine
        </p>
        <div className="w-24 h-1 bg-gradient-to-r from-primary to-accent mx-auto mt-4 rounded-full opacity-60"></div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Input Forms */}
        <div className="lg:col-span-5 space-y-8 h-full">
          <div className="bg-glass rounded-[2rem] p-8 shadow-2xl relative overflow-hidden h-full transform hover:scale-[1.01] transition-transform duration-500">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary animate-cyber-glow"></div>
             <InputForms onAnalyze={handleAnalyze} onClear={handleClear} loading={loading} />
          </div>
        </div>

        {/* Right Column: Dashboard / Results */}
        <div className="lg:col-span-7 h-full">
          {loading ? (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-glass rounded-[2rem] shadow-2xl animate-pulse">
                <div className="relative">
                   <div className="absolute inset-0 blur-2xl bg-primary/20 rounded-full animate-ping"></div>
                   <Loader2 size={64} className="text-primary animate-spin relative z-10 mb-6" />
                </div>
                <p className="text-slate-300 font-bold tracking-widest uppercase">Processing Intelligence...</p>
             </div>
          ) : error ? (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-glass rounded-[2rem] border border-critical/30 shadow-2xl p-10 text-center space-y-4">
                <div className="p-5 bg-critical/10 rounded-full border border-critical/20">
                    <ShieldAlert size={64} className="text-critical" />
                </div>
                <h3 className="text-2xl font-black text-critical uppercase tracking-tighter">Analysis Protocol Failed</h3>
                <p className="text-slate-400 font-medium">{error}</p>
                <button onClick={handleClear} className="px-6 py-2 bg-slate-800 rounded-lg text-xs font-bold hover:bg-slate-700 transition-colors uppercase tracking-widest mt-4">Reset Handlers</button>
             </div>
          ) : analysisResult ? (
             <Dashboard result={analysisResult} />
          ) : (
             <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-glass border border-dashed border-slate-700/50 rounded-[2rem] text-slate-500 group">
                <ShieldCheck size={80} className="mb-6 opacity-10 group-hover:opacity-30 group-hover:text-primary transition-all duration-700 scale-90 group-hover:scale-110" />
                <p className="font-bold uppercase tracking-widest opacity-40">Awaiting Data Ingestion</p>
             </div>
          )}
        </div>

      </main>

      {/* Footer Branding */}
      <footer className="mt-20 py-8 text-center text-[10px] font-black tracking-widest text-slate-600 uppercase">
         SecureData Intelligence v2.0 • Phase 10 Hardened • Hackathon Edition
      </footer>
    </div>
  );
}
