import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Code, Moon, Check } from 'lucide-react';
import { TrackProgress } from '../types';
import { FocusAudio } from '../utils/audio';

interface TrackCardProps {
  track: TrackProgress;
  onHourToggle: (trackId: string, hourIdx: number) => void;
  onCompleteFast?: (trackId: string) => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({ track, onHourToggle, onCompleteFast }) => {
  const completedCount = track.completedHours.filter(Boolean).length;
  const progressPercent = Math.min(100, Math.round((completedCount / track.targetHours) * 100));

  let colors = {
    bg: 'bg-zinc-900/60 border-zinc-800/80',
    accent: 'bg-blue-500',
    accentLight: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    checkbox: 'text-blue-400 border-zinc-700 hover:border-blue-500/50',
    checkedCheckbox: 'bg-blue-500/20 text-blue-400 border-blue-500',
    progressBg: 'bg-zinc-800',
    icon: <BookOpen className="w-4 h-4" />
  };

  if (track.id === 'coding') {
    colors = {
      bg: 'bg-zinc-900/60 border-zinc-800/80',
      accent: 'bg-emerald-500',
      accentLight: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      checkbox: 'text-emerald-400 border-zinc-700 hover:border-emerald-500/50',
      checkedCheckbox: 'bg-emerald-500/20 text-emerald-400 border-emerald-500',
      progressBg: 'bg-zinc-800',
      icon: <Code className="w-4 h-4" />
    };
  } else if (track.id === 'sleep') {
    colors = {
      bg: 'bg-zinc-900/60 border-zinc-800/80',
      accent: 'bg-indigo-500',
      accentLight: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      checkbox: 'text-indigo-400 border-zinc-700 hover:border-indigo-500/50',
      checkedCheckbox: 'bg-indigo-500/20 text-indigo-400 border-indigo-500',
      progressBg: 'bg-zinc-800',
      icon: <Moon className="w-4 h-4" />
    };
  }

  const handleToggle = (idx: number) => {
    onHourToggle(track.id, idx);
  };

  return (
    <motion.div
      id={`track-card-${track.id}`}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`relative p-5 rounded-2xl border ${colors.bg} backdrop-blur-md flex flex-col justify-between overflow-hidden shadow-xl`}
    >
      <div className={`absolute -right-12 -top-12 w-28 h-28 rounded-full blur-3xl opacity-10 ${track.id === 'study' ? 'bg-blue-500' : track.id === 'coding' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />

      {/* Header Info */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl border ${colors.accentLight}`}>
            {colors.icon}
          </div>
          <div>
            <h3 className="font-semibold text-zinc-100 tracking-tight text-sm font-sans">{track.name}</h3>
            <span className="text-[10px] text-zinc-500 font-mono block uppercase">Target: {track.targetHours} hours</span>
          </div>
        </div>
        
        <div className="text-right">
          <span className="text-base font-bold font-mono text-zinc-150">
            {completedCount}
            <span className="text-xs text-zinc-550 font-normal">/{track.targetHours}h</span>
          </span>
          <span className={`block text-[10px] font-semibold font-mono mt-0.5`}>
            {progressPercent}% Complete
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-5">
        <div className={`h-2 w-full rounded-full ${colors.progressBg} overflow-hidden p-0.5 border border-zinc-850`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            className={`h-full rounded-full ${colors.accent}`}
          />
        </div>
      </div>

      {/* Checklist Grid */}
      <div>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {track.completedHours.map((isChecked, idx) => (
            <motion.button
              key={`${track.id}-hour-${idx}`}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleToggle(idx)}
              className={`h-10 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all ${
                isChecked
                  ? colors.checkedCheckbox
                  : 'bg-zinc-950/40 border-zinc-850 text-zinc-650 hover:text-zinc-300'
              }`}
              title={`Hour ${idx + 1}`}
            >
              <span className="text-[9px] font-mono leading-none text-zinc-500 mb-0.5">H{idx + 1}</span>
              {isChecked ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 220 }}
                >
                  <Check className="w-3.5 h-3.5 text-inherit" />
                </motion.div>
              ) : (
                <div className="w-1 h-1 rounded-full bg-zinc-800" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      {onCompleteFast && completedCount < track.targetHours && (
        <div className="mt-4 pt-3 border-t border-zinc-800/60 flex justify-end">
          <button
            onClick={() => onCompleteFast(track.id)}
            className="text-[10px] text-zinc-550 hover:text-zinc-350 font-mono transition-colors cursor-pointer"
          >
            Complete All Hours
          </button>
        </div>
      )}
    </motion.div>
  );
};
