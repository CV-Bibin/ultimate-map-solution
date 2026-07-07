// src/hooks/useTimer.ts
import { useEffect, useMemo, useState } from 'react';

export type TimerMode = 'working' | 'studying' | 'break' | 'lunch' | 'idle';

const formatSeconds = (totalSeconds: number) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  return `${hrs.toString().padStart(2, '0')}:${mins
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export function useTimer() {
  const [mode, setMode] = useState<TimerMode>('idle');
  const [isActive, setIsActive] = useState(false);

  const [workSeconds, setWorkSeconds] = useState(0);
  const [studySeconds, setStudySeconds] = useState(0);
  const [breakSeconds, setBreakSeconds] = useState(0);
  const [lunchSeconds, setLunchSeconds] = useState(0);

  useEffect(() => {
    if (!isActive || mode === 'idle') return;

    const interval = window.setInterval(() => {
      if (mode === 'working') {
        setWorkSeconds((seconds) => seconds + 1);
      }

      if (mode === 'studying') {
        setStudySeconds((seconds) => seconds + 1);
      }

      if (mode === 'break') {
        setBreakSeconds((seconds) => seconds + 1);
      }

      if (mode === 'lunch') {
        setLunchSeconds((seconds) => seconds + 1);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isActive, mode]);

  const currentSeconds = useMemo(() => {
    if (mode === 'working') return workSeconds;
    if (mode === 'studying') return studySeconds;
    if (mode === 'break') return breakSeconds;
    if (mode === 'lunch') return lunchSeconds;
    return 0;
  }, [mode, workSeconds, studySeconds, breakSeconds, lunchSeconds]);

  const startTimer = (nextMode: TimerMode) => {
    setMode(nextMode);
    setIsActive(nextMode !== 'idle');
  };

  const pauseTimer = () => {
    setIsActive(false);
  };

  const resumeTimer = () => {
    if (mode !== 'idle') {
      setIsActive(true);
    }
  };

  const toggleTimer = () => {
    if (mode === 'idle') {
      setMode('working');
      setIsActive(true);
      return;
    }

    setIsActive((active) => !active);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMode('idle');
    setWorkSeconds(0);
    setStudySeconds(0);
    setBreakSeconds(0);
    setLunchSeconds(0);
  };

  const formatTime = (seconds = currentSeconds) => formatSeconds(seconds);

  return {
    mode,
    isActive,

    seconds: currentSeconds,
    workSeconds,
    studySeconds,
    breakSeconds,
    lunchSeconds,

    workTime: formatSeconds(workSeconds),
    studyTime: formatSeconds(studySeconds),
    breakTime: formatSeconds(breakSeconds),
    lunchTime: formatSeconds(lunchSeconds),

    startTimer,
    pauseTimer,
    resumeTimer,
    toggleTimer,
    resetTimer,
    formatTime,
  };
}