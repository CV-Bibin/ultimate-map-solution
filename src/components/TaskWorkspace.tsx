import React, { useState, useEffect } from 'react';
import MapComponent from './MapComponent';
import RatingPanel from './RatingPanel'; // NEW IMPORT
import { RESULT_COLORS } from '../utils/constants';
import { Lock, Unlock, Loader2 } from 'lucide-react';

export default function TaskWorkspace({ data, onEvaluationComplete }: { data: any, onEvaluationComplete: (text: string) => void }) {
  const isAutocomplete = data.taskType.toLowerCase() === 'autocomplete';
  const isFresh = data.viewportAge?.toUpperCase() === 'FRESH';

  const [manualViewport, setManualViewport] = useState('');
  const [vpWidth, setVpWidth] = useState(0.01); 
  const [vpHeight, setVpHeight] = useState(0.01);
  const [isViewportLocked, setIsViewportLocked] = useState(false);
  
  const [olaResults, setOlaResults] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [localError, setLocalError] = useState('');

  const [mapFocusTarget, setMapFocusTarget] = useState<'viewport' | 'user' | 'all' | null>(null);
  const [mapFocusTrigger, setMapFocusTrigger] = useState(0);

  const hasValidViewport = !isFresh || (manualViewport.includes(',') && manualViewport.length > 5);

  const handleMapButton = (target: 'viewport' | 'user' | 'all') => {
    setMapFocusTarget(target);
    setMapFocusTrigger(Date.now());
  };

  useEffect(() => {
    if (isViewportLocked) return;

    if (isFresh && manualViewport.includes(',')) {
      const centerParts = manualViewport.split(',');
      if (centerParts.length < 2) return;
      const cLat = parseFloat(centerParts[0]);
      const cLng = parseFloat(centerParts[1]);
      if (isNaN(cLat) || isNaN(cLng)) return;

      let estSquareSize = 0.005; 
      data.results.forEach((res: any) => {
        if (!res.pinLatLng || !res.distanceToViewport) return;
        const [pLat, pLng] = res.pinLatLng.split(',').map(parseFloat);
        const distKm = parseFloat((res.distanceToViewport.match(/[\d.]+/) || [0])[0]);
        const distDeg = distKm / 111.0; 
        const requiredSize = Math.max(Math.abs(pLat - cLat), Math.abs(pLng - cLng)) - distDeg;
        if (requiredSize > estSquareSize) estSquareSize = requiredSize;
      });

      const finalSize = parseFloat(estSquareSize.toFixed(4));
      setVpHeight(finalSize > 0 ? finalSize : 0.005);
      setVpWidth(finalSize > 0 ? finalSize : 0.005);
      handleMapButton('viewport');
    }
  }, [manualViewport, data.results, isFresh, isViewportLocked]);

  // FETCH TOP 10 REAL WORLD RESULTS
  const handleFetchGroundTruth = async () => {
    setIsProcessing(true);
    setLocalError('');
    
    const isProximityQuery = data.query.toLowerCase().includes('near');
    
    // 1. Calculate anchor
    let searchAnchor = (isProximityQuery && data.userLatLng) 
      ? data.userLatLng 
      : (isFresh ? manualViewport : (data.mapCenterLatLng || data.userLatLng));

    // 🚨 THE FIX: Strip all spaces so Ola Maps doesn't crash (e.g. "12.34, 56.78" -> "12.34,56.78")
    searchAnchor = (searchAnchor || '').replace(/\s+/g, '');

    try {
      const olaResponse = await fetch(`http://localhost:3001/api/ola-places?location=${encodeURIComponent(searchAnchor)}&query=${encodeURIComponent(data.query)}`);
      if (olaResponse.ok) {
        const payload = await olaResponse.json();
        console.log("Frontend received Ola Payload:", payload);
        const places = payload.results || payload.predictions || payload.places || [];
        const top10 = places.slice(0, 10);
        setOlaResults(top10);
        return top10;
      } else {
        throw new Error("Failed to fetch from Ola Maps");
      }
    } catch (err: any) {
      setLocalError("Ground Truth Error: " + err.message);
      return [];
    } finally {
      setIsProcessing(false);
    }
  };

// COMBINED AI EVALUATION
  const handleSystemEvaluation = async () => {
    setIsProcessing(true);
    setLocalError('');
    
    let currentOlaData = olaResults;
    if (currentOlaData.length === 0) {
       currentOlaData = await handleFetchGroundTruth();
       setIsProcessing(true); 
    }

    // 1. Calculate center point
    let centerPoint = isFresh ? manualViewport : (data.mapCenterLatLng || data.userLatLng);
    
    // 🚨 THE FIX: Strip spaces here as well
    centerPoint = (centerPoint || '').replace(/\s+/g, '');

    // Phase 2: Run AI Evaluation
    try {
      const aiResponse = await fetch('http://localhost:3001/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          taskData: { ...data, mapCenterLatLng: centerPoint },
          olaResults: currentOlaData
        })
      });
      if (!aiResponse.ok) throw new Error("Evaluation engine returned a system failure error.");
      const aiPayload = await aiResponse.json();
      onEvaluationComplete(aiPayload.evaluation);
    } catch (err: any) {
      setLocalError(err.message || "Failed to establish a pipeline connection with the backend.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-50 text-sm">
      {/* HEADER */}
      <div className="bg-white border-b border-stone-200 p-4 flex items-center justify-between z-10 shadow-sm">
        <div className="flex gap-6 items-center">
          <div className="bg-stone-100 px-3 py-1 rounded text-stone-500 font-bold border border-stone-200">
            Task Type: <span className="text-[#14532d] font-black ml-1">{data.taskType}</span>
          </div>
          <div className="bg-stone-100 px-3 py-1 rounded text-stone-500 font-bold border border-stone-200">
            Request ID: <span className="text-[#14532d] font-black ml-1">{data.requestId || 'N/A'}</span>
          </div>
          {data.estimatedTime && (
            <div className="bg-blue-50 text-blue-800 px-3 py-1 rounded border border-blue-200 font-bold">
              ⏱ {data.estimatedTime}
            </div>
          )}
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handleFetchGroundTruth}
            disabled={!hasValidViewport || isProcessing}
            className="bg-white border border-stone-300 text-stone-700 px-4 py-2 rounded-lg font-bold shadow-sm hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            📍 Show Top 10 Real World
          </button>

          <button 
            onClick={handleSystemEvaluation}
            disabled={!hasValidViewport || isProcessing}
            className="bg-[#1b4332] text-[#86efac] px-6 py-2 rounded-lg font-black shadow-md hover:bg-[#122e22] disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            {isProcessing ? <Loader2 size={16} className="animate-spin text-white" /> : null}
            {isProcessing ? "Processing Data..." : "Run AI Rater"}
          </button>
        </div>
      </div>

      {/* SPLIT WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* MAP LEFT PANE */}
        <div className="w-1/2 h-full border-r border-stone-300 relative z-0 flex flex-col bg-white">
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex gap-2 p-1 bg-white/80 backdrop-blur rounded-lg shadow-sm border border-stone-200">
            <button onClick={() => handleMapButton('viewport')} className="bg-white text-stone-700 border border-stone-300 px-3 py-1 rounded text-xs font-bold hover:bg-stone-50 transition">Show Viewport</button>
            <button onClick={() => handleMapButton('user')} className="bg-white text-stone-700 border border-stone-300 px-3 py-1 rounded text-xs font-bold hover:bg-stone-50 transition">Show User</button>
            <button onClick={() => handleMapButton('all')} className="bg-white text-stone-700 border border-stone-300 px-3 py-1 rounded text-xs font-bold hover:bg-stone-50 transition">Show All</button>
          </div>

          <div className="flex-1 relative">
            <MapComponent 
              userLatLng={data.userLatLng} 
              results={data.results} 
              resultColors={RESULT_COLORS}
              viewportCenter={isFresh ? manualViewport : ''}
              vpWidthOffset={vpWidth}
              vpHeightOffset={vpHeight}
              mapFocusTarget={mapFocusTarget}
              mapFocusTrigger={mapFocusTrigger}
              olaResults={olaResults}
            />
          </div>

          {(isFresh && manualViewport.includes(',')) && (
            <div className={`p-4 border-t flex flex-col gap-3 shadow-md z-10 transition ${isViewportLocked ? 'bg-stone-100 border-stone-200' : 'bg-white border-stone-300'}`}>
              <div className="flex items-center justify-between">
                <span className="font-black text-stone-700 text-xs uppercase tracking-wider">Viewport Bounds Configurator</span>
                {isViewportLocked && <span className="text-[10px] font-black text-red-600 bg-red-100 border border-red-200 px-2 py-0.5 rounded uppercase tracking-wider">Locked</span>}
              </div>
              <div className="flex gap-6 items-center">
                <label className={`flex items-center gap-3 text-xs font-bold flex-1 ${isViewportLocked ? 'opacity-50' : ''}`}>
                  Width 
                  <input disabled={isViewportLocked} type="range" min="0.001" max="0.5" step="0.001" value={vpWidth} onChange={e => setVpWidth(parseFloat(e.target.value) || 0)} className="accent-[#1b4332] w-full" />
                  <input disabled={isViewportLocked} type="number" step="0.001" value={vpWidth} onChange={e => setVpWidth(parseFloat(e.target.value) || 0)} className="w-20 border border-stone-300 rounded p-1.5 text-center bg-white" />
                </label>
                <label className={`flex items-center gap-3 text-xs font-bold flex-1 ${isViewportLocked ? 'opacity-50' : ''}`}>
                  Height 
                  <input disabled={isViewportLocked} type="range" min="0.001" max="0.5" step="0.001" value={vpHeight} onChange={e => setVpHeight(parseFloat(e.target.value) || 0)} className="accent-[#1b4332] w-full" />
                  <input disabled={isViewportLocked} type="number" step="0.001" value={vpHeight} onChange={e => setVpHeight(parseFloat(e.target.value) || 0)} className="w-20 border border-stone-300 rounded p-1.5 text-center bg-white" />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* DATA RIGHT PANE */}
        <div className="w-1/2 h-full overflow-y-auto p-6 bg-stone-100">
          {localError && (
            <div className="bg-red-50 text-red-700 border border-red-200 p-4 rounded-lg mb-6 font-bold flex items-center gap-2 shadow-sm">
              ⚠️ {localError}
            </div>
          )}

          {/* Context Card */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 mb-6 overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-stone-100">
                  <td className="p-3 font-bold text-stone-500 w-1/3 bg-stone-50">Query</td>
                  <td className="p-3 font-black text-lg text-stone-900">{data.query}</td>
                </tr>
                <tr className="border-b border-stone-100">
                  <td className="p-3 font-bold text-stone-500 bg-stone-50">Viewport Age</td>
                  <td className={`p-3 font-black uppercase tracking-wider ${data.viewportAge?.toUpperCase() === 'FRESH' ? 'text-green-600' : 'text-red-600'}`}>{data.viewportAge}</td>
                </tr>
                <tr className="border-b border-stone-100">
                  <td className="p-3 font-bold text-stone-500 bg-stone-50">Locale / Country</td>
                  <td className="p-3 font-medium text-stone-800">{data.locale} <span className="text-stone-400 mx-2">|</span> <span className="text-blue-600">{data.country}</span></td>
                </tr>
                <tr className="border-b border-stone-100">
                  <td className="p-3 font-bold text-stone-500 bg-stone-50">User Lat, Lng</td>
                  <td className="p-3 font-mono text-xs text-stone-600">{data.userLatLng}</td>
                </tr>
                
                {isFresh && (
                  <tr className="bg-red-50/50">
                    <td className="p-3 font-bold text-red-800 bg-red-50 border-r border-red-100">Mandatory Viewport Center</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          placeholder="Paste Map Center Lat, Lng here..." 
                          value={manualViewport}
                          onChange={(e) => setManualViewport(e.target.value)}
                          disabled={isViewportLocked}
                          className={`w-full px-3 py-2 border rounded-md text-xs font-mono outline-none transition ${isViewportLocked ? 'bg-stone-100 border-stone-300 text-stone-500' : 'border-red-300 focus:border-red-500 bg-white shadow-inner'}`}
                        />
                        <button
                          onClick={() => setIsViewportLocked(!isViewportLocked)}
                          className={`p-2 rounded-md border transition flex items-center justify-center ${isViewportLocked ? 'bg-red-100 border-red-300 text-red-700' : 'bg-white border-stone-300 text-stone-600 hover:bg-stone-50'}`}
                        >
                          {isViewportLocked ? <Lock size={16} /> : <Unlock size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mb-8 bg-white p-5 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between">
            <span className="text-stone-800 font-bold">Is there a navigational result for this query?</span>
            <div className="flex gap-4 font-bold text-stone-600">
              <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="nav" className="w-4 h-4 accent-[#1b4332]" /> Yes</label>
              <label className="flex items-center gap-2 cursor-pointer"><input type="radio" name="nav" defaultChecked className="w-4 h-4 accent-[#1b4332]" /> No</label>
            </div>
          </div>

          <div className="space-y-6">
            {data.results.map((res: any, index: number) => {
              const pinColor = RESULT_COLORS[index % RESULT_COLORS.length];
              return (
                <div key={index} className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="px-5 py-3 text-white font-black text-lg flex items-center justify-between" style={{ backgroundColor: pinColor }}>
                    <span>{res.number} {res.title}</span>
                  </div>
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Address</td><td className="p-3 font-medium text-stone-800 leading-relaxed">{res.address}</td></tr>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Classification</td><td className="p-3 font-medium text-stone-800">{res.category}</td></tr>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Type</td><td className="p-3 font-medium text-stone-800">{res.type || 'STREET'}</td></tr>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Status</td><td className="p-3 font-medium text-stone-800">{res.status}</td></tr>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Distance to User</td><td className="p-3 font-medium text-stone-800">{res.distanceToUser}</td></tr>
                      <tr className="border-b border-stone-100"><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Distance to Viewport</td><td className="p-3 font-medium text-stone-800">{res.distanceToViewport}</td></tr>
                      <tr><td className="p-3 w-1/3 text-stone-500 font-bold bg-stone-50">Lat, Lng</td><td className="p-3 font-mono text-xs text-stone-600">{res.pinLatLng}</td></tr>
                    </tbody>
                  </table>
                  
                  {/* SEPARATED RATING COMPONENT */}
                  <RatingPanel isAutocomplete={isAutocomplete} resultNumber={res.number} />
                  
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}