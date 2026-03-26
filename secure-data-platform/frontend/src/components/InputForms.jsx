import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Send, Settings2, Trash2, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default React.memo(function InputForms({ onAnalyze, onClear, loading }) {
  const [activeTab, setActiveTab] = useState('text'); // 'text' or 'file'
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Options state
  const [options, setOptions] = useState({ mask: true, block_high_risk: true, log_analysis: true });

  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('options', JSON.stringify(options));

    if (activeTab === 'text') {
      if (!textInput.trim()) return;
      formData.append('content', textInput);
      
      let detectedType = 'text';
      if (textInput.toLowerCase().includes('select ') || textInput.toLowerCase().includes('insert ')) detectedType = 'sql';
      else if (textInput.toLowerCase().includes('http') || textInput.toLowerCase().includes('api')) detectedType = 'chat';
      else if (textInput.split('\n').some(l => l.match(/^\d{4}-\d{2}-\d{2}/))) detectedType = 'log';
      
      formData.append('input_type', detectedType);
    } else {
      if (!selectedFile) return;
      formData.append('file', selectedFile);
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      let fileType = 'file';
      if (ext === 'log') fileType = 'log';
      else if (ext === 'sql') fileType = 'sql';
      formData.append('input_type', fileType);
    }

    onAnalyze(formData);
  };

  const handleClearData = () => {
    setTextInput('');
    setSelectedFile(null);
    if (onClear) onClear();
  };

  return (
    <div className="flex flex-col h-full space-y-8">
      <div>
        <h2 className="text-3xl font-black mb-2 flex items-center gap-3">
          <UploadCloud className="text-primary animate-pulse" size={32} /> 
          <span className="bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent italic tracking-tighter">
            DATA_INGESTION
          </span>
        </h2>
        <div className="h-px w-full bg-slate-800" />
      </div>

      {/* Modern Tabs */}
      <div className="flex p-1.5 bg-slate-900/80 rounded-2xl border border-white/5 shadow-inner">
        <button
          onClick={() => setActiveTab('text')}
          className={clsx(
            "flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all duration-500",
            activeTab === 'text' ? "bg-primary text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]" : "text-slate-500 hover:text-slate-300"
          )}
        >
          Terminal Input
        </button>
        <button
          onClick={() => setActiveTab('file')}
          className={clsx(
            "flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all duration-500",
            activeTab === 'file' ? "bg-accent text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]" : "text-slate-500 hover:text-slate-300"
          )}
        >
          Secure Upload
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 space-y-8">
        
        {/* Input Area */}
        <div className="flex-1 min-h-[250px]">
          {activeTab === 'text' ? (
            <div className="relative h-full group">
               <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-accent/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition duration-1000"></div>
               <textarea
                className="w-full h-full min-h-[250px] p-6 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl focus:outline-none focus:border-primary/50 text-sm font-mono tracking-tight text-slate-300 transition-all duration-300 relative z-10 custom-scrollbar"
                placeholder="0x7FFFFFFF: EXEC_ANALYSIS_CMD > Paste payload here..."
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
              />
            </div>
          ) : (
            <div 
              className={clsx(
                "w-full h-full min-h-[250px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-10 text-center transition-all duration-500 cursor-pointer group relative overflow-hidden",
                selectedFile ? "border-primary bg-primary/5" : "border-slate-800 hover:border-primary/40 hover:bg-slate-900/40"
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) setSelectedFile(e.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.log,.csv,.pdf,.docx" onChange={(e) => setSelectedFile(e.target.files[0])} />
              
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              
              {selectedFile ? (
                <div className="relative z-10 animate-in zoom-in duration-300">
                  <div className="p-4 bg-primary/10 rounded-2xl border border-primary/20 mb-4 inline-block shadow-lg">
                    <FileText size={48} className="text-primary" />
                  </div>
                  <p className="text-xl font-black text-slate-200 tracking-tighter truncate max-w-[300px]">{selectedFile.name}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">{(selectedFile.size / 1024).toFixed(1)} KB • READY_FOR_SCAN</p>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }} className="mt-6 text-[10px] font-black uppercase tracking-widest text-critical hover:text-white transition-colors bg-critical/10 px-4 py-2 rounded-lg border border-critical/20">Discard Payload</button>
                </div>
              ) : (
                <div className="relative z-10 transition-transform group-hover:scale-105 duration-500">
                  <div className="p-6 bg-slate-900/50 rounded-full border border-slate-800 mb-6 inline-block group-hover:border-primary/50 group-hover:bg-primary/5 transition-all">
                    <UploadCloud size={56} className="text-slate-600 group-hover:text-primary transition-colors" />
                  </div>
                  <p className="text-lg font-black text-slate-400 group-hover:text-slate-200 tracking-tighter">TRANSFER_FILES_TO_SYSTEM</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-600 mt-2">SECURE_TUNNEL_ENABLED</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Global Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={clsx("p-4 rounded-2xl border transition-all cursor-pointer group", options.mask ? "bg-primary/10 border-primary/30" : "bg-slate-900 border-slate-800 opacity-60")} onClick={() => setOptions({...options, mask: !options.mask})}>
               <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-primary transition-colors">Masking</span>
                  <div className={clsx("w-2 h-2 rounded-full", options.mask ? "bg-primary animate-pulse" : "bg-slate-700")} />
               </div>
               <p className="text-xs font-bold text-slate-300">Obfuscate PII</p>
            </div>
            
            <div className={clsx("p-4 rounded-2xl border transition-all cursor-pointer group", options.block_high_risk ? "bg-critical/10 border-critical/30" : "bg-slate-900 border-slate-800 opacity-60")} onClick={() => setOptions({...options, block_high_risk: !options.block_high_risk})}>
               <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-critical transition-colors">Sentinel</span>
                  <div className={clsx("w-2 h-2 rounded-full", options.block_high_risk ? "bg-critical animate-pulse" : "bg-slate-700")} />
               </div>
               <p className="text-xs font-bold text-slate-300">Block Crits</p>
            </div>

            <div className={clsx("p-4 rounded-2xl border transition-all cursor-pointer group", options.log_analysis ? "bg-accent/10 border-accent/30" : "bg-slate-900 border-slate-800 opacity-60")} onClick={() => setOptions({...options, log_analysis: !options.log_analysis})}>
               <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-accent transition-colors">Cognitive</span>
                  <div className={clsx("w-2 h-2 rounded-full", options.log_analysis ? "bg-accent animate-pulse" : "bg-slate-700")} />
               </div>
               <p className="text-xs font-bold text-slate-300">AI Analytics</p>
            </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button 
            type="submit" 
            disabled={loading || (activeTab === 'text' ? !textInput : !selectedFile)}
            className="flex-[3] py-5 bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_30px_rgba(59,130,246,0.3)] text-white font-black uppercase tracking-widest rounded-[1.5rem] flex items-center justify-center gap-3 transition-all transform active:scale-[0.95] disabled:opacity-30 disabled:grayscale"
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
            {loading ? 'INITIALIZING_SCAN...' : 'EXECUTE_INTELLIGENCE_ANALYSIS'}
          </button>
          
          <button 
            type="button" 
            onClick={handleClearData}
            disabled={loading}
            className="flex-1 py-5 bg-slate-800/50 hover:bg-slate-800 text-slate-500 hover:text-white font-black uppercase tracking-widest rounded-[1.5rem] flex items-center justify-center gap-2 transition-all border border-slate-800"
          >
            <Trash2 size={24} />
          </button>
        </div>
      </form>
    </div>
  );
});
