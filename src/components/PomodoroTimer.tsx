import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, Waves, Radio, CloudRain, VolumeX, CheckCircle } from 'lucide-react';
import { FocusAudio } from '../utils/audio';

type AmbianceType = 'none' | 'whitenoise' | 'lofi' | 'rain';

export const PomodoroTimer: React.FC = () => {
  const [minutes, setMinutes] = useState<number>(50);
  const [seconds, setSeconds] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [ambiance, setAmbiance] = useState<AmbianceType>('none');
  const [volume, setVolume] = useState<number>(0.5);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);

  const intervalRef = useRef<any>(null);
  const defaultMinutes = mode === 'focus' ? 50 : 10;

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds((prev) => prev - 1);
        } else if (seconds === 0) {
          if (minutes > 0) {
            setMinutes((prev) => prev - 1);
            setSeconds(59);
          } else {
            handleTimerComplete();
          }
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, minutes, seconds]);

  useEffect(() => {
    if (ambiance !== 'none') {
      FocusAudio.setAmbianceVolume(volume);
    }
  }, [volume, ambiance]);

  const handleTimerComplete = () => {
    setIsActive(false);
    FocusAudio.playSuccessChime();
    setHasCompleted(true);
    handleAmbianceChange('none');
  };

  const toggleTimer = () => {
    FocusAudio.playClick();
    setIsActive(!isActive);
    setHasCompleted(false);

    if (!isActive && ambiance === 'none') {
      handleAmbianceChange('lofi');
    }
  };

  const resetTimer = (newDuration: number = defaultMinutes) => {
    FocusAudio.playClick();
    setIsActive(false);
    setMinutes(newDuration);
    setSeconds(0);
    setHasCompleted(false);
  };

  const handleModeChange = (newMode: 'focus' | 'break') => {
    FocusAudio.playClick();
    setMode(newMode);
    setIsActive(false);
    setMinutes(newMode === 'focus' ? 50 : 10);
    setSeconds(0);
    setHasCompleted(false);
  };

  const handleAmbianceChange = (type: AmbianceType) => {
    FocusAudio.playClick();
    setAmbiance(type);

    if (type === 'none') {
      FocusAudio.stopAmbiance();
    } else {
      FocusAudio.startAmbiance(type, volume);
    }
  };

  const formatTime = (m: number, s: number) => {
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalDurationSeconds = (mode === 'focus' ? 50 : 10) * 60;
  const currentDurationSeconds = minutes * 60 + seconds;
  const progressRatio = totalDurationSeconds > 0 ? currentDurationSeconds / totalDurationSeconds : 0;
  const strokeDashoffset = 2 * Math.PI * 84 * progressRatio;

  return (
    <motion.div
      id="pomodoro-focus-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="bg-zinc-950/45 border border-white/8 rounded-2xl p-6 backdrop-blur-2xl saturate-150 shadow-2xl flex flex-col items-center justify-between relative overflow-hidden"
    >
      <div className="w-full">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-zinc-800/60 w-full">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Pomodoro Timer</h3>
          </div>
          
          <div className="flex bg-zinc-950/60 p-1 rounded-xl border border-zinc-900/60">
            <button
              onClick={() => handleModeChange('focus')}
              className={`px-3 py-1 text-[11px] font-mono rounded-lg transition-all cursor-pointer ${
                mode === 'focus'
                  ? 'bg-zinc-900 text-rose-450 font-bold shadow-sm border border-zinc-850/60'
                  : 'text-zinc-500 hover:text-zinc-350'
              }`}
            >
              Focus (50m)
            </button>
            <button
              onClick={() => handleModeChange('break')}
              className={`px-3 py-1 text-[11px] font-mono rounded-lg transition-all cursor-pointer ${
                mode === 'break'
                  ? 'bg-zinc-900 text-emerald-450 font-bold shadow-sm border border-zinc-850/60'
                  : 'text-zinc-500 hover:text-zinc-350'
              }`}
            >
              Break (10m)
            </button>
          </div>
        </div>

        {/* Core Timer Interface */}
        <div className="flex flex-col items-center my-5">
          <div className="relative w-52 h-52 flex items-center justify-center select-none">
            {/* Visual Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <defs>
                <linearGradient id="focusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="40%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id="breakGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
                <radialGradient id="glassInnerShine" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.08)" />
                  <stop offset="80%" stopColor="rgba(255, 255, 255, 0.01)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0.2)" />
                </radialGradient>
              </defs>
              <circle
                cx="104"
                cy="104"
                r="90"
                className="stroke-zinc-900/40"
                strokeWidth="7"
                fill="transparent"
              />
              {/* Backglow progress ring */}
              <motion.circle
                cx="104"
                cy="104"
                r="90"
                initial={{ strokeDashoffset: 2 * Math.PI * 90 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 90 * progressRatio }}
                transition={{ duration: 0.5 }}
                stroke={mode === 'focus' ? 'url(#focusGrad)' : 'url(#breakGrad)'}
                strokeWidth="11"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 90}
                strokeLinecap="round"
                className="opacity-40 blur-[6px] transition-all"
              />
              {/* Main glowing progress ring */}
              <motion.circle
                cx="104"
                cy="104"
                r="90"
                initial={{ strokeDashoffset: 2 * Math.PI * 90 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 90 * progressRatio }}
                transition={{ duration: 0.5 }}
                stroke={mode === 'focus' ? 'url(#focusGrad)' : 'url(#breakGrad)'}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 90}
                strokeLinecap="round"
                className="transition-all drop-shadow-[0_0_12px_rgba(244,63,94,0.35)]"
              />
            </svg>

            {/* In-Ring Digital Timer text & Liquid Glass Inner backdrop */}
            <div className={`absolute inset-3 rounded-full border border-white/8 backdrop-blur-3xl shadow-[0_12px_30px_rgba(0,0,0,0.45)] shadow-inner flex flex-col items-center justify-center transition-all duration-700 ${
              isActive && mode === 'focus'
                ? 'shadow-[0_0_20px_rgba(244,63,94,0.12)] border-rose-500/15'
                : isActive && mode === 'break'
                  ? 'shadow-[0_0_20px_rgba(16,185,129,0.12)] border-emerald-500/15'
                  : 'border-white/8'
            }`}
              style={{ background: 'url(#glassInnerShine), rgba(8, 8, 8, 0.45)' }}
            >
              {/* Refraction gloss highlight line */}
              <div className="absolute top-1 left-4 right-4 h-5 rounded-full bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

              <AnimatePresence mode="wait">
                <motion.span
                  key={formatTime(minutes, seconds)}
                  initial={{ opacity: 0.5, scale: 0.94, y: 2 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`font-mono text-4xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-350 ${
                    isActive ? 'animate-pulse [animation-duration:3s]' : ''
                  }`}
                >
                  {formatTime(minutes, seconds)}
                </motion.span>
              </AnimatePresence>
              
              <div className="flex items-center gap-1.5 mt-2">
                {isActive && (
                  <span className="flex h-1.5 w-1.5 relative">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${mode === 'focus' ? 'bg-rose-450' : 'bg-emerald-450'}`}></span>
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${mode === 'focus' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                  </span>
                )}
                <span className={`block text-[9.5px] font-mono font-bold tracking-[0.16em] uppercase ${
                  mode === 'focus' 
                    ? 'text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.25)]' 
                    : 'text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.25)]'
                }`}>
                  {mode === 'focus' ? 'Focusing' : 'Respite'}
                </span>
              </div>
            </div>
          </div>

          {/* Presets Grid */}
          <div className="flex flex-wrap justify-center gap-1.5 mt-5">
            {[50, 25, 15, 5, 1].map((p) => {
              const isSelected = minutes === p && seconds === 0;
              return (
                <button
                  key={p}
                  onClick={() => resetTimer(p)}
                  className={`px-3 py-1 text-[10.5px] font-mono rounded-lg transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-white/10 border-white/20 text-white font-bold scale-105 shadow-md shadow-white/5'
                      : 'bg-zinc-950/40 border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 hover:scale-102 hover:border-zinc-800'
                  }`}
                >
                  {p}m
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => resetTimer()}
              className="p-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-850/80 hover:scale-105 active:scale-95 border border-zinc-800/80 text-zinc-300 hover:text-zinc-150 transition-all cursor-pointer shadow-sm relative group"
              title="Reset Timer"
            >
              <RotateCcw className="w-4.5 h-4.5" />
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-950 text-white font-mono text-[8px] uppercase tracking-wider py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-zinc-800 whitespace-nowrap">Reset</span>
            </button>

            <button
              onClick={toggleTimer}
              className={`px-8 py-3 rounded-xl flex items-center justify-center gap-2.5 text-xs font-bold font-mono tracking-wider transition-all scale-100 hover:scale-105 active:scale-98 cursor-pointer shadow-lg relative overflow-hidden ${
                isActive
                  ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                  : mode === 'focus'
                    ? 'bg-gradient-to-r from-rose-550 to-pink-500 text-zinc-950 font-black shadow-rose-500/10'
                    : 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-zinc-950 font-black shadow-emerald-500/10'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-4 h-4 text-zinc-950 stroke-[3]" />
                  Pause Session
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-zinc-950 stroke-[3]" />
                  Start Session
                </>
              )}
            </button>
          </div>
        </div>

        {/* Ambiance Synthesizer Settings */}
        <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl mt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-zinc-500 font-mono uppercase tracking-wider flex items-center gap-1">
              <Waves className="w-3 h-3 text-zinc-600" />
              Sinking Ambience
            </span>
          </div>

          {/* Sound choice selectors */}
          <div className="grid grid-cols-4 gap-1 rounded-xl">
            {[
              { id: 'none', label: 'Mute', icon: <VolumeX className="w-3.5 h-3.5" /> },
              { id: 'whitenoise', label: 'White', icon: <Waves className="w-3.5 h-3.5" /> },
              { id: 'lofi', label: 'Lofi', icon: <Radio className="w-3.5 h-3.5" /> },
              { id: 'rain', label: 'Rain', icon: <CloudRain className="w-3.5 h-3.5" /> },
            ].map((snd) => (
              <button
                key={snd.id}
                onClick={() => handleAmbianceChange(snd.id as AmbianceType)}
                className={`py-2 px-1 rounded-lg border text-center font-mono text-[10px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  ambiance === snd.id
                    ? 'bg-zinc-900 border-zinc-700 text-zinc-100 font-semibold shadow-sm'
                    : 'bg-zinc-950/40 border-zinc-900/30 text-zinc-500 hover:text-zinc-350'
                }`}
              >
                {snd.icon}
                <span>{snd.label}</span>
              </button>
            ))}
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-3 mt-3">
            <Volume2 className="w-3.5 h-3.5 text-zinc-550 shrink-0" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-zinc-200 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-[10px] font-mono text-zinc-600 shrink-0 min-w-[20px] text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Completion alert status */}
      <AnimatePresence>
        {hasCompleted && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full mt-4 p-3 bg-emerald-950/20 border border-emerald-900/20 text-emerald-400 rounded-xl text-xs font-mono flex items-center gap-2"
          >
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Session complete.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
