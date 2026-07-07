import React, { useState } from 'react';

interface RatingPanelProps {
  isAutocomplete: boolean;
  resultNumber: string;
  // Future proofing: you can pass aiSuggestions here later!
}

export default function RatingPanel({ isAutocomplete, resultNumber }: RatingPanelProps) {
  // Local state for this specific result's ratings
  const [relevance, setRelevance] = useState('Select...');
  const [nameAccuracy, setNameAccuracy] = useState('Select...');
  const [addressAccuracy, setAddressAccuracy] = useState('Select...');
  const [pinAccuracy, setPinAccuracy] = useState('Select...');

  return (
    <div className="p-4 bg-stone-50 border-t border-stone-200">
      <div className="flex flex-col gap-3 text-stone-800 text-sm mb-4">
        <label className="flex items-center gap-3 cursor-pointer hover:bg-stone-100 p-1.5 rounded transition">
          <input type="checkbox" className="w-4 h-4 accent-[#1b4332]" /> 
          <span className="font-medium">Result name/title is in unexpected language or script</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer hover:bg-stone-100 p-1.5 rounded transition">
          <input type="checkbox" className="w-4 h-4 accent-[#1b4332]" /> 
          <span className="font-medium">Business/POI is closed or does not exist</span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 bg-white p-4 rounded-lg border border-stone-200 shadow-sm">
        <div>
          <label className="block text-stone-700 font-bold text-xs uppercase tracking-wide mb-1.5">Relevance</label>
          <select value={relevance} onChange={e => setRelevance(e.target.value)} className="w-full p-2 border border-stone-300 rounded outline-none focus:border-[#1b4332] focus:ring-1 focus:ring-[#1b4332] transition">
            <option>Select...</option>
            <option>Navigational</option><option>Excellent</option><option>Good</option><option>Acceptable</option><option>Bad</option>
          </select>
        </div>

        <div>
          <label className="block text-stone-700 font-bold text-xs uppercase tracking-wide mb-1.5">
            {isAutocomplete ? 'Name Accuracy' : 'Name and Category Accuracy'}
          </label>
          <select value={nameAccuracy} onChange={e => setNameAccuracy(e.target.value)} className="w-full p-2 border border-stone-300 rounded outline-none focus:border-[#1b4332] focus:ring-1 focus:ring-[#1b4332] transition">
            <option>Select...</option>
            <option>Correct</option><option>Partially Correct</option><option>Incorrect</option><option>Can't Verify</option>
          </select>
        </div>

        <div>
          <label className="block text-stone-700 font-bold text-xs uppercase tracking-wide mb-1.5">Address Accuracy</label>
          <select value={addressAccuracy} onChange={e => setAddressAccuracy(e.target.value)} className="w-full p-2 border border-stone-300 rounded outline-none focus:border-[#1b4332] focus:ring-1 focus:ring-[#1b4332] transition">
            <option>Select...</option>
            <option>Correct</option><option>Correct with formatting issue</option><option>Incorrect</option><option>Can't Verify</option>
          </select>
        </div>

        {!isAutocomplete && (
          <div>
            <label className="block text-stone-700 font-bold text-xs uppercase tracking-wide mb-1.5">Pin Accuracy</label>
            <select value={pinAccuracy} onChange={e => setPinAccuracy(e.target.value)} className="w-full p-2 border border-stone-300 rounded outline-none focus:border-[#1b4332] focus:ring-1 focus:ring-[#1b4332] transition">
              <option>Select...</option>
              <option>Perfect</option><option>Approximate</option><option>Next Door</option><option>Wrong</option><option>Can't Verify</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}