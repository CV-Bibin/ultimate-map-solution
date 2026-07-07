// src/pages/Dashboard.tsx
import React from 'react';
import { ArrowLeft, CheckCircle2, Clock3, FileText } from 'lucide-react';

interface DashboardProps {
  onBackToOffice: () => void;
}

const ratingTasks = [
  'Review submitted drawing',
  'Check measurement accuracy',
  'Rate design quality',
  'Add correction notes',
];

export default function Dashboard({ onBackToOffice }: DashboardProps) {
  return (
    <div className="min-h-screen bg-[#eef3f6] p-6 font-sans text-stone-900">
      <div className="mx-auto max-w-6xl rounded-[36px] bg-white p-8 shadow-2xl shadow-slate-300/40">
        <nav className="flex items-center justify-between">
          <button
            onClick={onBackToOffice}
            className="flex items-center gap-2 rounded-full bg-stone-100 px-4 py-3 text-sm font-bold text-stone-600 hover:bg-stone-200"
          >
            <ArrowLeft size={18} />
            Back to Office
          </button>

          <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700">
            Cabin Active
          </div>
        </nav>

        <main className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <section>
            <p className="text-xs font-bold uppercase tracking-widest text-stone-400">
              Rating Cabin
            </p>
            <h1 className="mt-2 text-5xl font-black tracking-tight">
              Start rating tasks.
            </h1>

            <div className="mt-8 space-y-3">
              {ratingTasks.map((task) => (
                <div
                  key={task}
                  className="flex items-center gap-4 rounded-2xl border border-stone-100 bg-stone-50 p-5"
                >
                  <CheckCircle2 className="text-stone-300" size={22} />
                  <p className="font-bold">{task}</p>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[28px] bg-stone-950 p-6 text-white">
              <Clock3 size={24} />
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/40">
                Rating Time
              </p>
              <p className="mt-2 text-4xl font-black">00:00</p>
            </div>

            <div className="rounded-[28px] bg-white p-6 shadow-sm">
              <FileText className="text-blue-600" size={24} />
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-stone-400">
                Today Target
              </p>
              <p className="mt-2 text-2xl font-black">Finish assigned ratings</p>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}