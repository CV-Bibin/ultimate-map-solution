import React from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  LogOut,
  Sparkles,
  Star, // <-- Added the Star icon for the tips button
} from 'lucide-react';

interface WelcomeBackDashboardProps {
  userName: string;
  onStartTask: () => void;
  onPunchOut: () => void;
  onOpenRating: () => void; // <-- Added this prop so App.tsx can switch the page
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function formatTime(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function WelcomeBackDashboard({
  userName,
  onStartTask,
  onPunchOut,
  onOpenRating, // <-- Make sure this is destructured here
}: WelcomeBackDashboardProps) {
  const now = new Date();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3f6] font-sans text-[#15171c]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#ffffff_0%,#e8e9ee_44%,#d8dae2_100%)]" />

      <div className="absolute inset-0 opacity-80">
        <div className="absolute left-1/2 bottom-[-7%] h-[58vh] w-[92vw] -translate-x-1/2 rounded-3xl border border-white/80 bg-white/35 shadow-2xl shadow-slate-400/30 [transform:translateX(-50%)_perspective(900px)_rotateX(58deg)]" />
        <div className="absolute left-1/2 bottom-[22%] h-16 w-[40vw] -translate-x-1/2 rounded-2xl bg-white/60 shadow-xl" />
        <div className="absolute left-1/2 bottom-[35%] h-36 w-[26vw] min-w-[320px] -translate-x-1/2 rounded-2xl bg-[#20242c] shadow-2xl">
          <div className="absolute bottom-8 left-8 right-8 h-3 rounded-full bg-gradient-to-r from-[#2fd36b] via-[#0071e3] to-transparent" />
        </div>
      </div>

      <header className="relative z-10 flex items-center justify-between p-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/70 shadow-sm backdrop-blur">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
              Access Confirmed
            </p>
            <p className="text-sm font-semibold text-slate-400">
              {userName}
            </p>
          </div>
        </div>

        <button
          onClick={onPunchOut}
          className="rounded-full bg-white/70 px-5 py-3 text-sm font-bold text-slate-500 shadow-sm backdrop-blur transition hover:bg-white hover:text-red-600"
        >
          <span className="inline-flex items-center gap-2">
            <LogOut size={16} />
            Punch Out
          </span>
        </button>
      </header>

      <main className="relative z-10 min-h-[calc(100vh-110px)]">
        <section className="absolute left-[5vw] top-[8vh]">
          <p className="mb-8 text-xs font-bold uppercase tracking-[0.34em] text-slate-500">
            Access Confirmed
          </p>
          <h1 className="text-[clamp(5rem,9vw,9rem)] font-extralight leading-[0.9] tracking-tight">
            Welcome
            <br />
            Back
          </h1>
        </section>

        <section className="absolute left-[18vw] top-[28vh] rounded-3xl border border-white/80 bg-white/62 p-7 shadow-2xl shadow-slate-300/30 backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
            Punch In
          </p>
          <p className="mt-6 text-5xl font-light tabular-nums">{formatTime(now)}</p>
          <p className="mt-4 text-sm font-medium text-slate-500">Entry synced</p>
        </section>

        <section className="absolute right-[15vw] top-[30vh] rounded-3xl border border-white/80 bg-white/62 p-7 shadow-2xl shadow-slate-300/30 backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
            Work
          </p>
          <p className="mt-6 text-5xl font-light">2h</p>
          <p className="mt-4 text-sm font-medium text-slate-500">Minimum target</p>
        </section>

        <section className="absolute left-1/2 top-[45vh] -translate-x-1/2 rounded-3xl border border-white/80 bg-white/62 p-7 shadow-2xl shadow-slate-300/30 backdrop-blur-xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">
            Study
          </p>
          <p className="mt-6 text-5xl font-light">1 PDF</p>
          <p className="mt-4 text-sm font-medium text-slate-500">Daily PSC target</p>
        </section>

        {/* --- UPDATED BUTTONS SECTION --- */}
        <section className="absolute bottom-10 left-1/2 z-20 flex -translate-x-1/2 flex-wrap justify-center gap-4">
          
          {/* Button 1: Start Rating (Proceeds to normal work) */}
          <button
            onClick={onStartTask}
            className="flex items-center gap-3 rounded-full bg-[#15171c] px-8 py-4 text-sm font-black text-white shadow-xl shadow-slate-400/40 transition hover:-translate-y-1 hover:bg-[#0071e3]"
          >
            <BriefcaseBusiness size={18} />
            Start Rating
            <ArrowRight size={18} />
          </button>

          {/* Button 2: Rating Tips (Opens the AI Assistant) */}
          <button
            onClick={onOpenRating}
            className="flex items-center gap-3 rounded-full bg-white/80 px-8 py-4 text-sm font-black text-yellow-600 shadow-xl shadow-slate-300/30 backdrop-blur transition hover:-translate-y-1 hover:bg-white"
          >
            <Star size={18} />
            Rating Tips
          </button>
          
        </section>
      </main>
    </div>
  );
}