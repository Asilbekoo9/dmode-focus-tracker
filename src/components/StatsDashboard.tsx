import React from 'react';
import { motion } from 'motion/react';
import { Flame, RefreshCw, BarChart2, Info } from 'lucide-react';
import { TrackProgress, DayLog } from '../types';
import { FocusAudio } from '../utils/audio';

interface StatsDashboardProps {
  streakCount: number;
  tracks: TrackProgress[];
  history: DayLog[];
  onSimulateNewDay: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  streakCount,
  tracks,
  history,
  onSimulateNewDay,
}) => {
  // Compute metrics for the current active day
  const studyTrack = tracks.find((t) => t.id === 'study');
  const codingTrack = tracks.find((t) => t.id === 'coding');
  
  const studyDone = studyTrack ? studyTrack.completedHours.filter(Boolean).length : 0;
  const codingDone = codingTrack ? codingTrack.completedHours.filter(Boolean).length : 0;

  const studyTarget = studyTrack?.targetHours || 8;
  const codingTarget = codingTrack?.targetHours || 2;

  const studyComplete = studyDone >= studyTarget;
  const codingComplete = codingDone >= codingTarget;
  const streakEligible = studyComplete && codingComplete;

  // Aggregate stats across log history
  const totalLogsCount = history.length;
  const totalDaysAchieved = history.filter((h) => h.success).length;
  const successRate = totalLogsCount > 0 ? Math.round((totalDaysAchieved / totalLogsCount) * 100) : 100;

  return (
    <div id="stats-dashboard-container" className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-5">
      {/* Streak Dashboard Card */}
      <motion.div
        id="streak-card"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="p-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md shadow-xl flex flex-col justify-between overflow-hidden relative"
      >
        <div className="absolute -left-12 -bottom-12 w-32 h-32 rounded-full bg-orange-600 blur-3xl opacity-10" />

        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800/60">
            <Flame className="w-4 h-4 text-orange-500" />
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Daily Streak</h3>
          </div>

          <div className="flex items-center gap-4 py-2">
            <motion.div
              animate={{ scale: streakCount > 0 ? [1, 1.12, 1] : 1 }}
              transition={{ repeat: Infinity, repeatDelay: 6, duration: 1 }}
              className="flex items-center justify-center p-3.5 bg-orange-500/10 text-orange-550 rounded-full border border-orange-500/20"
            >
              <Flame className="w-8 h-8 drop-shadow-[0_0_15px_rgba(249,115,22,0.3)]" />
            </motion.div>
            
            <div>
              <span className="text-zinc-500 text-[10px] font-mono uppercase tracking-wider block">Streak Count</span>
              <h2 className="text-3xl font-extrabold text-zinc-100 tracking-tight font-mono">
                {streakCount} {streakCount === 1 ? 'Day' : 'Days'}
              </h2>
            </div>
          </div>
        </div>

        {/* Requirements indicator inside streak */}
        <div className="mt-5 p-3 rounded-xl bg-zinc-950/40 border border-zinc-850/80 space-y-2">          
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">IELTS/SAT Goal ({studyDone}/{studyTarget}h)</span>
            {studyComplete ? (
              <span className="text-emerald-400 font-bold">READY</span>
            ) : (
              <span className="text-zinc-600">PENDING</span>
            )}
          </div>
          
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">Coding Goal ({codingDone}/{codingTarget}h)</span>
            {codingComplete ? (
              <span className="text-emerald-400 font-bold">READY</span>
            ) : (
              <span className="text-zinc-600">PENDING</span>
            )}
          </div>

          <div className="pt-1.5 border-t border-zinc-900/80 flex items-center justify-between">
            <span className="text-[10px] text-zinc-500 font-mono">STREAK TARGETSTATUS</span>
            {streakEligible ? (
              <span className="text-emerald-400 font-bold text-xs uppercase">ELIGIBLE</span>
            ) : (
              <span className="text-zinc-500 text-[11px]">INCOMPLETE</span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Aggregate review panel stats */}
      <motion.div
        id="aggregate-stats-card"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="p-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md shadow-xl flex flex-col justify-between overflow-hidden relative"
      >
        <div className="absolute -right-12 -bottom-12 w-32 h-32 rounded-full bg-blue-600 blur-3xl opacity-10" />

        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800/60">
            <BarChart2 className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Analytics</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/50">
              <span className="text-[9px] text-zinc-500 font-mono block uppercase">Committed Days</span>
              <span className="text-2xl font-bold font-mono text-zinc-100">{totalLogsCount}</span>
            </div>

            <div className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/50">
              <span className="text-[9px] text-zinc-500 font-mono block uppercase">Success Rate</span>
              <span className="text-2xl font-bold font-mono text-cyan-400">{successRate}%</span>
            </div>
          </div>
        </div>

        <div className="mt-4 text-[11px] font-mono text-zinc-500 flex items-start gap-1.5 bg-zinc-950/20 p-3 rounded-xl border border-zinc-850/50 leading-relaxed">
          <Info className="w-3.5 h-3.5 text-zinc-650 shrink-0 mt-0.5" />
          <span>Full Study Goals (8h Study & 2h Coding) must be completed to build streaks.</span>
        </div>
      </motion.div>

      {/* Manual Time Machine simulator controls */}
      <motion.div
        id="time-machine-simulator"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="p-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md shadow-xl flex flex-col justify-between overflow-hidden relative"
      >
        <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-emerald-600 blur-3xl opacity-10" />

        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-zinc-800/60">
            <RefreshCw className="w-4 h-4 text-emerald-500" />
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Control Center</h3>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed font-mono">
            Advance the cycle to verify tomorrow's habit state. Today's checks will be committed.
          </p>

          <div className="bg-zinc-950/40 border border-zinc-850 p-2.5 rounded-xl mt-3 text-[10px] font-mono">
            {streakEligible ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                Streak active (+1 Day to streak)
              </span>
            ) : (
              <span className="text-zinc-500 flex items-center gap-1">
                Streak will reset if advanced now
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => {
            FocusAudio.playClick();
            onSimulateNewDay();
          }}
          className={`w-full py-3 mt-4 font-mono text-xs font-semibold rounded-xl transition-all hover:scale-[1.01] cursor-pointer flex items-center justify-center gap-2 ${
            streakEligible
              ? 'bg-emerald-550 hover:bg-emerald-550/90 text-zinc-950 shadow-md'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-750'
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Advance Day
        </button>
      </motion.div>
    </div>
  );
};
