// src/pages/ModernIsometricDashboard.tsx
import React, { useState } from 'react';
import {
  Bell,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDot,
  Clock3,
  Coffee,
  LogOut,
  MessageCircle,
  MinusCircle,
  PanelRightOpen,
  Search,
  Sparkles,
  Users,
  X,
  Star // <-- Added Star icon here
} from 'lucide-react';
import ControlCenter from '../components/ControlCenter';

interface DashboardProps {
  onPunchOut: () => void;
  onOpenRating: () => void; // <-- Prop added to handle the page switch
}

const todayTasks = [
  { title: '2 hours focused work', done: false },
  { title: 'Complete one PSC PDF', done: false },
  { title: 'Daily quiz before EOD', done: false },
];

const pendingTasks = [
  'Yesterday PSC memory check',
  'Client drawing corrections',
];

const team = [
  { name: 'You', status: 'Inside room', mode: 'At desk', active: true },
  { name: 'Vivek M.', status: 'Not punched in', mode: 'Offline', active: false },
];

export default function ModernIsometricDashboard({ onPunchOut, onOpenRating }: DashboardProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [dayMode, setDayMode] = useState<'work' | 'study' | 'no-task'>('work');

  return (
    <div className="min-h-screen bg-[#eef3f6] p-4 font-sans text-stone-900 md:p-8">
      <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1500px] rounded-[36px] bg-[#fbfaf7] p-5 shadow-2xl shadow-slate-300/40 md:p-8">
        
        {/* Navigation Bar */}
        <nav className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#1b4332] text-[#d4af37]">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">Synchro</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                Live Office
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-8 text-sm font-bold text-stone-400 md:flex">
            <button className="text-stone-950">Office</button>
            <button>Tasks</button>
            <button>Study</button>
            <button>Games</button>
            <button>Reports</button>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden h-10 w-10 place-items-center rounded-full bg-white text-stone-400 shadow-sm md:grid">
              <Search size={18} />
            </button>
            <button className="hidden h-10 w-10 place-items-center rounded-full bg-white text-stone-400 shadow-sm md:grid">
              <Bell size={18} />
            </button>
            <button
              onClick={onPunchOut}
              className="flex h-10 items-center gap-2 rounded-full bg-stone-950 px-4 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              <LogOut size={16} />
              Exit
            </button>
          </div>
        </nav>

        <main className="grid grid-cols-12 gap-6">
          <aside className="col-span-12 space-y-5 lg:col-span-3">
            <section className="rounded-[28px] bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
                Today
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight">Daily Targets</h2>

              <div className="mt-6 space-y-3">
                {todayTasks.map((task) => (
                  <div key={task.title} className="flex items-center gap-3 rounded-2xl bg-stone-50 p-3">
                    <CheckCircle2
                      size={19}
                      className={task.done ? 'text-[#1b4332]' : 'text-stone-300'}
                    />
                    <p className="text-sm font-bold text-stone-700">{task.title}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[28px] bg-[#fff7df] p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-yellow-700">
                Carry Forward
              </p>
              <h2 className="mt-1 text-lg font-black">Yesterday Pending</h2>

              <div className="mt-4 space-y-3">
                {pendingTasks.map((task) => (
                  <div key={task} className="flex gap-3 text-sm font-semibold text-yellow-900">
                    <CircleDot size={14} className="mt-1 shrink-0" />
                    <span>{task}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <section className="col-span-12 lg:col-span-6">
            <div className="relative min-h-[520px] overflow-hidden rounded-[34px] bg-white p-8 shadow-sm">
              <div className="relative z-10 max-w-sm">
                <p className="rounded-full bg-pink-100 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-pink-500">
                  Punched In
                </p>
                <h2 className="mt-6 text-5xl font-black leading-[0.95] tracking-tight">
                  Choose your first focus.
                </h2>
                <p className="mt-5 text-sm leading-6 text-stone-400">
                  Select your current task. If you are stuck on a complex scenario, head over to the Rating Tips desk for AI assistance.
                </p>
              </div>

              {/* Decorative Background Blocks */}
              <div className="absolute bottom-12 right-8 hidden h-[320px] w-[360px] md:block">
                <div className="absolute bottom-0 left-10 h-44 w-64 rounded-[28px] bg-[#ffd166] shadow-xl [transform:skewY(-8deg)]" />
                <div className="absolute bottom-24 left-8 h-44 w-44 rounded-[28px] bg-pink-200 shadow-lg" />
                <div className="absolute bottom-24 right-4 h-48 w-44 rounded-[28px] bg-sky-200 shadow-lg" />
                <div className="absolute bottom-20 left-24 h-20 w-44 rounded-2xl bg-white shadow-xl" />
                <div className="absolute bottom-36 left-32 h-20 w-28 rounded-2xl bg-indigo-400 shadow-xl rotate-6" />
                <div className="absolute bottom-8 right-20 h-16 w-16 rounded-full bg-[#1b4332]" />
                <div className="absolute bottom-20 right-28 h-24 w-2 rounded-full bg-stone-300" />
              </div>

              {/* ACTION BUTTONS (UPDATED) */}
              <div className="relative z-10 mt-10 grid gap-3 sm:grid-cols-2 max-w-md">
                
                {/* Button 1: Start Rating */}
                <button
                  onClick={() => setDayMode('work')}
                  className={`rounded-2xl p-4 text-left transition ${
                    dayMode === 'work'
                      ? 'bg-[#1b4332] text-white shadow-md'
                      : 'bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <BriefcaseBusiness size={22} className={dayMode === 'work' ? 'text-[#d4af37]' : ''} />
                  <p className="mt-3 text-sm font-black">Start Rating</p>
                </button>

                {/* Button 2: Rating Tips (Navigates to AI Helper) */}
                <button
                  onClick={onOpenRating}
                  className="rounded-2xl p-4 text-left transition bg-stone-50 text-stone-700 hover:bg-stone-100 shadow-sm border border-stone-200 group"
                >
                  <Star size={22} className="text-[#d4af37] group-hover:scale-110 transition-transform" />
                  <p className="mt-3 text-sm font-black">Rating Tips</p>
                </button>

              </div>
            </div>

            <section className="mt-6 rounded-[28px] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400">
                    Room Activity
                  </p>
                  <h2 className="text-lg font-black">Users status</h2>
                </div>
                <Users size={20} className="text-stone-400" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {team.map((member) => (
                  <div key={member.name} className="rounded-2xl bg-stone-50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-black">{member.name}</p>
                        <p className="text-xs font-bold uppercase tracking-widest text-stone-400">
                          {member.mode}
                        </p>
                      </div>
                      <span
                        className={`h-3 w-3 rounded-full ${
                          member.active ? 'bg-[#1b4332]' : 'bg-stone-300'
                        }`}
                      />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-stone-500">{member.status}</p>
                  </div>
                ))}
              </div>
            </section>
          </section>

          <aside className="col-span-12 lg:col-span-3">
            <div className="sticky top-8">
              <ControlCenter onPunchOut={onPunchOut} />
            </div>
          </aside>
        </main>
      </div>

      {/* Floating Chat Button */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-8 right-8 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#1b4332] text-[#d4af37] shadow-xl hover:scale-105 transition-transform"
      >
        <MessageCircle size={24} />
      </button>

      {/* Slide-out Chat Panel */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl transition-transform duration-300 ${
          chatOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-stone-100 p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
                Doubt Desk
              </p>
              <h2 className="text-xl font-black">Ask the room</h2>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="rounded-full bg-stone-100 p-2 text-stone-500 hover:bg-stone-200"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 bg-stone-50 p-6">
            <div className="rounded-2xl bg-white p-4 text-sm font-semibold text-stone-700 shadow-sm">
              Need help? Ask here during work or study.
            </div>
          </div>

          <div className="border-t border-stone-100 p-4">
            <div className="flex items-center gap-3 rounded-full bg-stone-100 p-2 pl-5">
              <input
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                placeholder="Type your doubt..."
              />
              <button className="grid h-10 w-10 place-items-center rounded-full bg-[#1b4332] text-[#d4af37] hover:bg-[#122e22]">
                <PanelRightOpen size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}