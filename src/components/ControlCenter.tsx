// src/components/ControlCenter.tsx
import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle,
  Coffee,
  Flag,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Utensils,
} from 'lucide-react';
import { useTimer } from '../hooks/useTimer';

interface ControlCenterProps {
  onPunchOut?: () => void;
}

type Mode = 'working' | 'studying';
type SessionStatus = 'idle' | 'active' | 'paused' | 'break' | 'lunch';

interface Task {
  id: number;
  text: string;
  done: boolean;
  type: Mode;
  required?: boolean;
}

export default function ControlCenter({ onPunchOut }: ControlCenterProps) {
  const { isActive, toggleTimer, formatTime } = useTimer();

  const [mode, setMode] = useState<Mode>('working');
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('idle');
  const [pdfCompleted, setPdfCompleted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [eodOpen, setEodOpen] = useState(false);
  const [eodConfirmed, setEodConfirmed] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, text: 'Revise 3D Villa Renderings', done: false, type: 'working', required: true },
    { id: 2, text: 'Client Meeting Prep', done: false, type: 'working' },
    { id: 3, text: 'Complete today PSC PDF', done: false, type: 'studying', required: true },
    { id: 4, text: 'Daily PSC Quiz', done: false, type: 'studying', required: true },
    { id: 5, text: 'Memory check from yesterday topic', done: false, type: 'studying' },
  ]);

  const currentTasks = tasks.filter((task) => task.type === mode);
  const incompleteTasks = tasks.filter((task) => !task.done);
  const requiredIncomplete = tasks.filter((task) => task.required && !task.done);

  const workTargetCompleted = false; // Later connect this to real tracked work seconds.
  const dailyStudyCompleted = pdfCompleted && quizCompleted;
  const canPunchOut = eodConfirmed;

  const disciplineWarnings = useMemo(() => {
    const warnings = [];

    if (!workTargetCompleted) warnings.push('Minimum 2 hour work target not completed');
    if (!pdfCompleted) warnings.push('Today PSC PDF not completed');
    if (!quizCompleted) warnings.push('Daily quiz not completed');
    if (requiredIncomplete.length > 0) warnings.push(`${requiredIncomplete.length} required task(s) still pending`);

    return warnings;
  }, [workTargetCompleted, pdfCompleted, quizCompleted, requiredIncomplete.length]);

  const toggleTask = (id: number) => {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) return task;

        const nextDone = !task.done;

        if (task.text === 'Complete today PSC PDF') setPdfCompleted(nextDone);
        if (task.text === 'Daily PSC Quiz') setQuizCompleted(nextDone);

        return { ...task, done: nextDone };
      }),
    );
  };

  const handleMainTimer = () => {
    toggleTimer();
    setSessionStatus(isActive ? 'paused' : 'active');
  };

  const startBreak = (type: 'break' | 'lunch') => {
    if (isActive) toggleTimer();
    setSessionStatus(type);
  };

  const resumeWork = () => {
    if (!isActive) toggleTimer();
    setSessionStatus('active');
  };

  const resetSessionView = () => {
    if (isActive) toggleTimer();
    setSessionStatus('idle');
  };

  const handlePunchOut = () => {
    if (!eodOpen) {
      setEodOpen(true);
      return;
    }

    if (!canPunchOut) return;

    onPunchOut?.();
  };

  return (
    <div className="w-full rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
            Control Center
          </p>
          <h2 className="mt-1 text-xl font-bold text-stone-900">Today’s Discipline</h2>
        </div>

        <div className="rounded-full bg-[#e9f5f0] px-3 py-1 text-xs font-bold text-[#1b4332]">
          Inside Room
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-stone-100 p-1">
        <button
          onClick={() => setMode('working')}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
            mode === 'working'
              ? 'bg-white text-stone-900 shadow-sm'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <BriefcaseBusiness size={16} />
          Work
        </button>

        <button
          onClick={() => setMode('studying')}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
            mode === 'studying'
              ? 'bg-white text-stone-900 shadow-sm'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <BookOpenCheck size={16} />
          PSC Study
        </button>
      </div>

      <div className="mb-6 rounded-2xl bg-[#1b4332] p-5 text-white">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
              Current Session
            </p>
            <p className="mt-1 font-mono text-4xl">{formatTime()}</p>
          </div>

          <button
            onClick={handleMainTimer}
            className={`flex h-14 w-14 items-center justify-center rounded-full transition ${
              isActive
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-[#d4af37] text-[#1b4332] hover:bg-yellow-300'
            }`}
          >
            {isActive ? <Pause fill="currentColor" /> : <Play fill="currentColor" className="ml-1" />}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white/70">
          <span>Status: {sessionStatus}</span>
          <span>{mode === 'working' ? 'Target: 2h work' : 'Target: PDF + Quiz'}</span>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2">
        <button
          onClick={() => startBreak('break')}
          className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 py-3 text-xs font-bold text-stone-600 hover:bg-stone-50"
        >
          <Coffee size={15} />
          Break
        </button>

        <button
          onClick={() => startBreak('lunch')}
          className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 py-3 text-xs font-bold text-stone-600 hover:bg-stone-50"
        >
          <Utensils size={15} />
          Lunch
        </button>

        <button
          onClick={resumeWork}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#1b4332]/20 bg-[#e9f5f0] py-3 text-xs font-bold text-[#1b4332] hover:bg-[#d9eee4]"
        >
          <RotateCcw size={15} />
          Resume
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <button
          onClick={() => setPdfCompleted((value) => !value)}
          className={`rounded-2xl border p-4 text-left transition ${
            pdfCompleted
              ? 'border-[#1b4332] bg-[#e9f5f0]'
              : 'border-stone-200 bg-stone-50 hover:bg-white'
          }`}
        >
          <BookOpenCheck className={pdfCompleted ? 'text-[#1b4332]' : 'text-stone-400'} size={20} />
          <p className="mt-2 text-sm font-bold text-stone-900">Daily PDF</p>
          <p className="text-xs text-stone-500">{pdfCompleted ? 'Completed' : 'Pending'}</p>
        </button>

        <button
          onClick={() => setQuizCompleted((value) => !value)}
          className={`rounded-2xl border p-4 text-left transition ${
            quizCompleted
              ? 'border-[#d4af37] bg-yellow-50'
              : 'border-stone-200 bg-stone-50 hover:bg-white'
          }`}
        >
          <ListChecks className={quizCompleted ? 'text-[#d4af37]' : 'text-stone-400'} size={20} />
          <p className="mt-2 text-sm font-bold text-stone-900">Daily Quiz</p>
          <p className="text-xs text-stone-500">{quizCompleted ? 'Completed' : 'Pending'}</p>
        </button>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-400">
          {mode === 'working' ? 'Work Tasks' : 'PSC Study Tasks'}
        </h3>

        <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
          {currentTasks.map((task) => (
            <button
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                task.done
                  ? 'border-stone-100 bg-stone-50 opacity-60'
                  : 'border-stone-200 bg-white hover:border-[#1b4332]/30'
              }`}
            >
              <CheckCircle
                size={20}
                className={task.done ? 'text-[#40916c]' : task.required ? 'text-[#d4af37]' : 'text-stone-300'}
              />
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-bold ${
                    task.done ? 'text-stone-400 line-through' : 'text-stone-800'
                  }`}
                >
                  {task.text}
                </span>
                {task.required && (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">
                    Required
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      {disciplineWarnings.length > 0 && (
        <div className="mt-6 rounded-2xl border border-yellow-200 bg-yellow-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-yellow-800">
            <AlertTriangle size={17} />
            Responsibility Flags
          </div>

          <div className="space-y-1">
            {disciplineWarnings.map((warning) => (
              <p key={warning} className="flex items-center gap-2 text-xs font-semibold text-yellow-800">
                <Flag size={13} />
                {warning}
              </p>
            ))}
          </div>
        </div>
      )}

      {eodOpen && (
        <div className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <h3 className="mb-3 text-sm font-bold text-stone-900">EOD Checklist</h3>

          <div className="space-y-2 text-sm text-stone-700">
            <p>Work target: {workTargetCompleted ? 'Completed' : 'Not completed'}</p>
            <p>Daily PDF: {pdfCompleted ? 'Completed' : 'Carry to tomorrow'}</p>
            <p>Daily quiz: {quizCompleted ? 'Completed' : 'Carry to tomorrow'}</p>
            <p>Pending tasks: {incompleteTasks.length}</p>
          </div>

          {incompleteTasks.length > 0 && (
            <div className="mt-3 rounded-xl bg-white p-3 text-xs font-semibold text-stone-500">
              Incomplete tasks will be shown tomorrow as carry-forward responsibility.
            </div>
          )}

          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={eodConfirmed}
              onChange={(event) => setEodConfirmed(event.target.checked)}
              className="mt-1"
            />
            <span className="text-sm font-semibold text-stone-700">
              I reviewed today honestly and accept pending tasks will carry to tomorrow.
            </span>
          </label>
        </div>
      )}

      <button
        onClick={handlePunchOut}
        className={`mt-6 w-full rounded-xl py-3 font-bold transition ${
          eodOpen && !canPunchOut
            ? 'cursor-not-allowed border-2 border-stone-200 text-stone-400'
            : 'border-2 border-red-100 text-red-500 hover:bg-red-50'
        }`}
      >
        {eodOpen ? 'Confirm Punch Out' : 'Open EOD & Punch Out'}
      </button>

      <button
        onClick={resetSessionView}
        className="mt-3 w-full text-xs font-bold text-stone-400 hover:text-stone-700"
      >
        Reset current session view
      </button>
    </div>
  );
}