import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Bell, VolumeX } from 'lucide-react';
import { AlarmSettings } from '../types';
import { FocusAudio } from '../utils/audio';

interface PuzzleModalProps {
  alarm: AlarmSettings;
  onDismiss: () => void;
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({ alarm, onDismiss }) => {
  // Trigger loud digital alarm immediately upon activation
  useEffect(() => {
    FocusAudio.startAlarm(alarm.sound || 'classic');
    return () => {
      FocusAudio.stopAlarm();
    };
  }, [alarm.id, alarm.sound]);

  const handleDismiss = () => {
    FocusAudio.playClick();
    FocusAudio.stopAlarm();
    onDismiss();
  };

  const format12Hour = (time24: string) => {
    if (!time24) return '--:--';
    const [hoursStr, minutesStr] = time24.split(':');
    const hours = parseInt(hoursStr, 10);
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours.toString().padStart(2, '0')}:${minutesStr} ${suffix}`;
  };

  return (
    <div id="alarm-notification-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl">
      <motion.div
        id="alarm-notification-container"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 150 }}
        className="w-full max-w-sm rounded-2xl border border-zinc-800/85 bg-zinc-900/60 p-8 text-center shadow-3xl backdrop-blur-md flex flex-col items-center justify-center relative overflow-hidden"
      >
        {/* Soft elegant pulsing ring background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0.02, 0.15] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="w-48 h-48 rounded-full bg-amber-500/10 blur-xl"
          />
        </div>

        {/* Pulsing Alarm Icon */}
        <motion.div
          animate={{ rotate: [-4, 4, -4] }}
          transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
          className="mb-6 p-4 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20"
        >
          <Bell className="w-8 h-8" />
        </motion.div>

        {/* Minimalist Alarm Text */}
        <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block mb-1">
          {alarm.label} Active
        </span>
        <h2 className="text-4xl font-extrabold text-zinc-100 font-mono tracking-tight mb-2">
          {format12Hour(alarm.time)}
        </h2>

        {/* Minimalist Alarm Dismiss button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDismiss}
          className="mt-6 w-full py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-xs font-semibold tracking-wider font-mono rounded-xl transition-all cursor-pointer shadow-lg shadow-white/5 flex items-center justify-center gap-2"
        >
          <VolumeX className="w-4 h-4 text-zinc-950" />
          Dismiss Alarm
        </motion.button>
      </motion.div>
    </div>
  );
};
