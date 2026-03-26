import React from 'react';
import { ShieldCheck, ShieldAlert, Cpu, FileWarning, Activity, MapPin, Clock } from 'lucide-react';
import clsx from 'clsx';

export default React.memo(function Dashboard({ result }) {
  const { summary, findings, risk_score, risk_level, insights, processed_content, total_lines, content_type, action } = result || {};

  const validLines = total_lines || (processed_content ? processed_content.split('\n').length : 1);
  const safeInsights = Array.isArray(insights) ? insights : (typeof insights === 'string' ? [insights] : []);

  // Compute Heatmap (10 segments mapping the log density)
  const segmentCount = 10;
  const segmentSize = Math.max(1, Math.ceil(validLines / segmentCount));
  const heatmap = Array.from({ length: segmentCount }, (_, i) => ({ 
      id: i, score: 0, critical: 0, high: 0, start: (i * segmentSize) + 1, end: Math.min((i + 1) * segmentSize, validLines)
  }));

  let timeEvents = [];

  if (findings?.length > 0) {
      findings.forEach(rawF => {
          const f = {
              ...rawF,
              severity: rawF.severity || rawF.risk || 'Low',
              line_number: rawF.line_number || rawF.line || 'Multiple'
          };

          if (f.line_number !== 'Multiple') {
              timeEvents.push({...f, line: parseInt(f.line_number)});
              const segIndex = Math.min(segmentCount - 1, Math.floor((f.line_number - 1) / segmentSize));
              if (heatmap[segIndex]) {
                  const s = f.severity?.toLowerCase();
                  heatmap[segIndex].score += (s === 'critical' ? 5 : s === 'high' ? 3 : s === 'medium' ? 2 : 1);
                  if (s === 'critical') heatmap[segIndex].critical++;
                  if (s === 'high') heatmap[segIndex].high++;
              }
          } else {
              timeEvents.unshift({...f, line: 0, isAggregate: true});
          }
      });
  }

  timeEvents.sort((a, b) => a.line - b.line);

  const getRiskColors = (level) => {
    switch(level?.toLowerCase()) {
      case 'critical': return 'text-critical border-critical/40 bg-critical/5 shadow-[0_0_30px_rgba(239,68,68,0.1)]';
      case 'high': return 'text-high border-high/40 bg-high/5 shadow-[0_0_30px_rgba(249,115,22,0.1)]';
      case 'medium': return 'text-medium border-medium/40 bg-medium/5 shadow-[0_0_30px_rgba(234,179,8,0.1)]';
      case 'low': return 'text-low border-low/40 bg-low/5 shadow-[0_0_30px_rgba(59,130,246,0.1)]';
      default: return 'text-safe border-safe/40 bg-safe/5 shadow-[0_0_30px_rgba(34,197,94,0.1)]';
    }
  };

  const getBadgeClass = (level) => {
    switch(level?.toLowerCase()) {
      case 'critical': return 'bg-critical/20 text-critical border-critical/40';
      case 'high': return 'bg-high/20 text-high border-high/40';
      case 'medium': return 'bg-medium/20 text-medium border-medium/40';
      default: return 'bg-slate-800/80 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-1000">
      
      {/* Risk Score Header - ULTRA PREMIUM */}
      <div className={clsx("relative p-8 rounded-[2.5rem] border-2 transition-all duration-700 group overflow-hidden", getRiskColors(risk_level))}>
        {/* Animated background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-1000" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-8">
            <div className="p-6 bg-white/5 backdrop-blur-3xl rounded-3xl border border-white/10 shadow-2xl">
              {(risk_score || 0) >= 3 ? <ShieldAlert size={56} className="animate-pulse" /> : <ShieldCheck size={56} />}
            </div>
            <div>
              <div className="flex gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60">{content_type || "ANONYMOUS"} SOURCE</span>
                <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60">{action || "ANALYSIS_ONLY"}</span>
              </div>
              <h2 className="text-6xl font-black uppercase tracking-tighter leading-none mb-2">
                {risk_level || "UNKNOWN"}
              </h2>
              <p className="text-slate-400 font-mono text-sm tracking-[0.2em] uppercase opacity-70">Security Risk Index: {risk_score || 0}.0</p>
            </div>
          </div>
          <div className="text-9xl font-black tabular-nums tracking-tighter opacity-10 select-none absolute right-4 hidden lg:block">{(risk_score || 0)}</div>
          <div className="relative">
             <div className="text-8xl font-black tabular-nums tracking-tighter relative z-10">{(risk_score || 0)}</div>
             <div className="absolute inset-0 blur-2xl opacity-30 select-none animate-pulse">{(risk_score || 0)}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Visual Metrics */}
        <div className="lg:col-span-4 space-y-8">
          {/* Heatmap Card */}
          <div className="bg-glass rounded-[2rem] p-6 shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 to-accent/40 opacity-50" />
            <h3 className="text-xs font-black text-slate-500 flex items-center gap-2 mb-6 uppercase tracking-[0.2em]">
              <MapPin size={14} className="text-primary"/> Risk Density Map
            </h3>
            <div className="flex gap-1.5 h-16">
              {heatmap.map(seg => {
                let bgClass = "bg-slate-800/40";
                if (seg.critical > 0) bgClass = "bg-critical shadow-[0_0_15px_rgba(239,68,68,0.5)]";
                else if (seg.high > 0) bgClass = "bg-high";
                else if (seg.score > 0) bgClass = "bg-medium/70";
                
                return (
                  <div key={seg.id} className={clsx("flex-1 rounded-md transition-all duration-500 hover:scale-y-110", bgClass)} title={`Ln ${seg.start}-${seg.end} | Risk: ${seg.score}`} />
                );
              })}
            </div>
            <div className="flex justify-between mt-3 text-[10px] font-mono text-slate-600">
               <span>EOF_START</span>
               <span>EOF_END</span>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-glass rounded-[2rem] p-6 shadow-2xl max-h-[450px] overflow-y-auto custom-scrollbar relative overflow-hidden group">
            <h3 className="text-xs font-black text-slate-500 flex items-center gap-2 mb-6 uppercase tracking-[0.2em] sticky top-0 bg-slate-900/40 backdrop-blur-md z-20 py-1">
              <Clock size={14} className="text-primary"/> Attack Sequence
            </h3>
            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3 before:w-[1px] before:bg-slate-800 before:h-full">
              {timeEvents.map((ev, i) => (
                <div key={i} className="flex gap-5 items-start relative pl-1 flex-row-reverse text-right lg:flex-row lg:text-left">
                  <div className={clsx("w-4 h-4 rounded-full mt-1.5 z-10 border-4 border-[#0b1120] transition-transform duration-500 group-hover:scale-125", 
                    ev.severity === 'Critical' ? 'bg-critical shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 
                    ev.severity === 'High' ? 'bg-high' : 'bg-medium'
                  )}></div>
                  <div className="flex-1 pb-2">
                    <p className="text-xs font-black text-slate-200 group-hover:text-primary transition-colors uppercase tracking-tight">{ev.type}</p>
                    <p className="text-[10px] font-mono text-slate-600 mt-1 uppercase italic">
                      {ev.isAggregate ? 'Heuristic Pattern' : `Offset: line ${ev.line}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Logic & Logs */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Intelligence Summary Panel */}
          <div className="bg-glass rounded-[2rem] p-8 shadow-2xl relative overflow-hidden border-l-4 border-l-primary/50">
            <div className="flex items-center gap-4 mb-6">
               <div className="p-3 bg-primary/10 rounded-2xl"><Cpu className="text-primary" size={24} /></div>
               <h3 className="text-xl font-black tracking-tighter text-slate-100 italic">SYSTEM_INTELLIGENCE_REPORT</h3>
            </div>
            <p className="text-slate-300 text-base leading-relaxed mb-8 font-medium bg-slate-950/40 p-5 rounded-2xl border border-white/5 shadow-inner">
               <span className="text-primary font-black mr-2">{">>>"}</span> {summary || "Analyzing data vectors..."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {safeInsights.map((insight, idx) => (
                <div key={idx} className="flex gap-4 text-xs font-medium text-slate-400 bg-slate-900/60 p-4 rounded-2xl border border-white/5 hover:border-primary/30 transition-all group">
                  <Activity size={16} className="text-primary group-hover:scale-125 transition-transform" />
                  <span className="leading-tight">{insight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Source Buffer (Line View) Card */}
          <div className="bg-slate-950/90 rounded-[2rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
             <div className="absolute top-4 right-8 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="text-[9px] font-black uppercase text-slate-700 tracking-widest">LIVE_BUFFER_STREAM</span>
             </div>
             <div className="h-[250px] overflow-y-auto custom-scrollbar font-mono text-[11px] leading-relaxed space-y-1">
                {(processed_content || "").split('\n').map((line, idx) => {
                   const lineNum = idx + 1;
                   const lineFinding = findings?.find(f => parseInt(f.line_number || f.line) === lineNum);
                   const isRisky = lineFinding && (lineFinding.severity === 'Critical' || lineFinding.severity === 'High');
                   
                   return (
                     <div key={idx} className={clsx("flex gap-6 py-0.5 transition-all", isRisky ? "bg-critical/10 text-critical font-bold" : "hover:bg-primary/5 text-slate-500 hover:text-slate-300")}>
                       <span className="w-10 text-right select-none opacity-20 tabular-nums border-r border-slate-800 pr-4">{lineNum}</span>
                       <span className="whitespace-pre-wrap">{line || " "}</span>
                     </div>
                   );
                })}
             </div>
          </div>

          {/* Individual Finding Cards */}
          <div className="space-y-4">
             <div className="flex items-center justify-between px-4">
                <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Detection_Findings_Stack</h3>
                <span className="text-[10px] font-black text-slate-800">{findings?.length || 0} ITEMS</span>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {findings?.map((f, i) => (
                 <div key={i} className="bg-glass rounded-2xl p-5 flex flex-col gap-3 hover:scale-[1.02] transition-all duration-300 border-l-4 border-l-transparent hover:border-l-primary shadow-xl">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-[10px] font-black text-slate-600 font-mono">LN_{f.line || f.line_number}</span>
                       <span className={clsx("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border shadow-sm", getBadgeClass(f.severity || f.risk))}>
                          {f.severity || f.risk}
                       </span>
                    </div>
                    <div className="flex justify-between items-end">
                       <div>
                          <p className="text-sm font-black text-slate-200 uppercase tracking-tight">{f.type}</p>
                          <p className="text-[10px] text-slate-500 font-mono italic opacity-60">ID: {Math.random().toString(16).slice(2,8).toUpperCase()}</p>
                       </div>
                       <p className="text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-white/5 text-slate-400 group-hover:text-primary transition-colors max-w-[140px] truncate">{f.value || 'NULL'}</p>
                    </div>
                 </div>
               ))}
               {(!findings || findings.length === 0) && (
                 <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-700 bg-slate-900/10 rounded-[2rem] border border-dashed border-slate-800/50">
                    <ShieldCheck size={48} className="opacity-10 mb-4" />
                    <p className="text-xs font-black uppercase tracking-[0.4em]">Perimeter Secure • No Threats</p>
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
});
