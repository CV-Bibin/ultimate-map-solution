import React, { useState } from 'react';
import { ArrowLeft, Bot, Sparkles, AlertCircle, CheckCircle2, XCircle, MapPin, Compass } from 'lucide-react';
import { parseTryRatingData } from '../utils/tryRatingParser';
import TaskWorkspace from '../components/TaskWorkspace';

interface RatingHelperProps {
  onBack: () => void;
}

export default function RatingHelper({ onBack }: RatingHelperProps) {
  const [rawText, setRawText] = useState('');
  const [parsedData, setParsedData] = useState<any>(null);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [error, setError] = useState('');

  const handleParse = () => {
    if (!rawText.trim()) {
      setError('Please paste the TryRating data first.');
      return;
    }
    
    setError('');
    const extractedData = parseTryRatingData(rawText);

    if (!extractedData || !extractedData.results || extractedData.results.length === 0) {
      setError("Could not parse data. Ensure you copied the full task context layout.");
      return;
    }

    setParsedData(extractedData);
    setEvaluation(null);
  };

  // Helper function to color-code the new flexible Relevance ratings
  const getRelevanceColor = (rating: string) => {
    if (!rating) return 'bg-stone-100 text-stone-600 border-stone-200';
    const lower = rating.toLowerCase();
    if (lower.includes('navigational') || lower.includes('excellent')) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (lower.includes('good')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (lower.includes('acceptable')) return 'bg-amber-100 text-amber-800 border-amber-200';
    if (lower.includes('bad')) return 'bg-rose-100 text-rose-800 border-rose-200';
    return 'bg-stone-100 text-stone-600 border-stone-200';
  };

  // Helper function to color-code the strict Name & Category ratings
  const getNameColor = (rating: string) => {
    if (!rating) return 'bg-stone-100 text-stone-600 border-stone-200';
    const lower = rating.toLowerCase();
    if (lower === 'correct') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (lower === 'partially correct') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (lower === 'incorrect') return 'bg-rose-100 text-rose-800 border-rose-200';
    return 'bg-stone-100 text-stone-600 border-stone-200'; // For N/A or Can't Verify
  };

  // === FULL SCREEN WORKSPACE MODE ===
  if (parsedData) {
    return (
      <div className="h-screen w-screen flex flex-col bg-[#F9F8F6] overflow-hidden font-sans text-stone-800">
        {/* Top Navbar */}
        <nav className="flex items-center justify-between px-6 py-3 border-b border-stone-200/60 bg-white z-50 shadow-sm">
          <button 
            onClick={() => {
              setParsedData(null);
              setRawText('');
              setEvaluation(null);
            }}
            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 font-medium transition-colors text-sm"
          >
            <ArrowLeft size={16} /> Back to Input
          </button>
          <div className="flex items-center gap-2 text-stone-800 font-bold tracking-tight">
            <Bot size={20} className="text-[#1b4332]" /> AI Rater Assistant
          </div>
        </nav>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Main Workspace Layout Pane */}
          <div className={`${evaluation ? 'w-2/3' : 'w-full'} h-full transition-all duration-500 ease-in-out`}>
            <TaskWorkspace 
              key={parsedData.requestId || Date.now()} 
              data={parsedData} 
              onEvaluationComplete={(evalData) => setEvaluation(evalData)} 
            />
          </div>

          {/* AI Evaluation Side Drawer Output Panel */}
          {evaluation && typeof evaluation === 'object' && (
            <div className="w-1/3 h-full border-l border-stone-200/80 bg-[#FAFAFA] p-6 overflow-y-auto flex flex-col animate-in slide-in-from-right duration-500 z-20 shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
              
              <div className="flex items-center gap-3 border-b border-stone-200 pb-4 mb-6 text-stone-800">
                <div className="p-2 bg-white rounded-lg border border-stone-200 shadow-sm">
                  <Sparkles size={18} className="text-[#1b4332]" />
                </div>
                <h2 className="font-bold text-lg tracking-tight">AI Evaluation Synthesis</h2>
              </div>
              
              <div className="flex flex-col gap-6 pb-12">
                
                {/* GLOBAL INTENT CARD */}
                {evaluation.queryAnalysis && (
                  <div className="bg-white border border-stone-200/60 p-5 rounded-2xl shadow-sm transition-shadow hover:shadow-md">
                    <h3 className="flex items-center gap-2 font-bold text-stone-800 mb-4 tracking-wide text-xs uppercase">
                      <Compass size={14} className="text-stone-400" /> Master Query Intent
                    </h3>
                    
                    <p className="text-sm text-stone-600 mb-5 leading-relaxed">
                      {evaluation.queryAnalysis.userIntent}
                    </p>
                    
                    <div className="flex flex-col gap-2 bg-[#F9F8F6] p-4 rounded-xl border border-stone-100 mb-5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-stone-500 text-xs uppercase tracking-wider">Navigational Target</span>
                        {evaluation.queryAnalysis.isNavigational ? (
                          <span className="flex items-center gap-1 font-bold text-emerald-700 text-xs bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100"><CheckCircle2 size={14}/> YES</span>
                        ) : (
                          <span className="flex items-center gap-1 font-bold text-stone-500 text-xs bg-stone-100 px-2 py-1 rounded-md border border-stone-200"><XCircle size={14}/> NO</span>
                        )}
                      </div>
                      <p className="text-[13px] text-stone-500">
                        {evaluation.queryAnalysis.navigationalReasoning}
                      </p>
                    </div>

                    {/* NEW VIEWPORT TIPS BOX */}
                    {evaluation.queryAnalysis.viewportTips && (
                      <div className="bg-indigo-50/50 border border-indigo-100/60 p-4 rounded-xl">
                        <span className="block font-bold text-indigo-900 text-[10px] uppercase tracking-wider mb-2">
                          📍 Auditor Guidance Rules
                        </span>
                        <p className="text-[13px] text-indigo-800/80 leading-relaxed">
                          {evaluation.queryAnalysis.viewportTips}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* INDIVIDUAL RESULTS MAP */}
                {evaluation.results && evaluation.results.map((res: any, idx: number) => (
                  <div key={idx} className="bg-white border border-stone-200/60 rounded-2xl overflow-hidden shadow-sm transition-shadow hover:shadow-md">
                    <div className="bg-[#F9F8F6] px-5 py-3 border-b border-stone-200/60 flex items-center gap-2">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-stone-200 text-stone-600 text-xs font-bold">{res.resultNumber}</span>
                      <h3 className="font-semibold text-stone-800 text-sm tracking-tight">Result Diagnosis</h3>
                    </div>
                    
                    <div className="p-5 flex flex-col gap-6">
                      
                      {/* Relevance Block */}
                      <div className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-stone-200 before:rounded-full">
                        <div className="flex flex-col mb-3">
                          <span className="font-semibold text-stone-400 text-[10px] uppercase tracking-widest mb-2">Relevance</span>
                          <div className="flex items-center gap-2">
                            <span className={`inline-block font-bold border px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wide ${getRelevanceColor(res.relevanceRating)}`}>
                              {res.relevanceRating}
                            </span>
                            
                            {/* 💡 CONFIDENCE SCORE TAG */}
                            {res.confidenceScore && res.confidenceScore > 0 && (
                              <span className="text-[10px] font-black text-stone-500 bg-stone-50 px-2.5 py-1 rounded-full border border-stone-200 shadow-sm flex items-center gap-1">
                                {res.confidenceScore}% Certainty
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-[13px] text-stone-600 leading-relaxed mb-3">{res.relevanceReasoning}</p>
                        
                        {/* 💡 ALTERNATIVE EDGE CASE TAG */}
                        {res.alternativeRating && res.alternativeRating.toLowerCase() !== "none" && res.alternativeRating !== "Error" && (
                          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg text-[11.5px] text-indigo-700 font-medium">
                            <Sparkles size={12} className="text-indigo-500" /> 
                            <span>Borderline case: Could also be <strong className="font-bold text-indigo-900">{res.alternativeRating}</strong></span>
                          </div>
                        )}
                      </div>
                      
                      {/* Name & Category Block */}
                      <div className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-stone-200 before:rounded-full">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-stone-400 text-[10px] uppercase tracking-widest">Name & Category</span>
                          <span className={`inline-block font-bold border px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wide ${getNameColor(res.nameAccuracyRating)}`}>
                            {res.nameAccuracyRating}
                          </span>
                        </div>
                        <p className="text-[13px] text-stone-600 leading-relaxed">{res.nameAccuracyReasoning}</p>
                      </div>
                      
                      {/* Address Block */}
                      <div className="relative pl-4 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-stone-200 before:rounded-full">
                         <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-stone-400 text-[10px] uppercase tracking-widest">Address</span>
                          <span className="inline-block font-bold text-stone-700 bg-stone-100 border border-stone-200 px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wide">
                            {res.addressAccuracyRating}
                          </span>
                        </div>
                        <p className="text-[13px] text-stone-600 leading-relaxed">{res.addressAccuracyReasoning}</p>
                      </div>
                      
                      {/* Pin Block */}
                      <div className="mt-1 bg-[#F9F8F6] p-4 rounded-xl border border-stone-100">
                        <span className="flex items-center gap-1.5 font-bold text-stone-500 text-[10px] uppercase tracking-wider mb-2">
                          <MapPin size={12} /> Pin Execution
                        </span>
                        <p className="text-[13px] text-stone-600 leading-relaxed">{res.pinAccuracyInstruction}</p>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === STANDARD INPUT MODE ===
  return (
    <div className="min-h-screen bg-[#F4F3F0] p-4 font-sans text-stone-900 md:p-8 flex items-center justify-center">
      <div className="w-full max-w-[1000px] rounded-[32px] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100">
        <nav className="mb-10 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-stone-400 hover:text-stone-800 font-medium transition-colors"
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </button>
          <div className="flex items-center gap-2 text-stone-800 font-bold text-xl tracking-tight">
            <Bot size={24} className="text-[#1b4332]" /> AI Rater Assistant
          </div>
        </nav>

        <main className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-stone-800 mb-3">Initialize Task Workspace</h2>
            <p className="text-stone-500">
              Paste the raw text layout from your TryRating environment below.
            </p>
          </div>
          
          <div className="relative group">
            <textarea 
              className="w-full h-[320px] bg-[#F9F8F6] border border-stone-200/80 rounded-2xl p-6 font-mono text-sm text-stone-700 focus:ring-2 focus:ring-stone-200 focus:border-stone-300 focus:outline-none transition-all resize-none shadow-inner custom-scrollbar"
              placeholder="Task Type&#10;Search 2.0&#10;..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-rose-600 bg-rose-50 p-4 rounded-xl border border-rose-100 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <button 
            onClick={handleParse}
            className="mt-8 w-full flex justify-center items-center gap-2 rounded-2xl bg-stone-900 py-4 text-white font-medium hover:bg-stone-800 transition-all shadow-md hover:shadow-lg active:scale-[0.99]"
          >
            <Sparkles size={18} className="text-stone-300" /> Generate Workspace
          </button>
        </main>
      </div>
    </div>
  );
}