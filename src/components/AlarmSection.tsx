import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, BellOff, Volume2, Moon, Clock, Play, Music } from 'lucide-react';
import { AlarmSettings } from '../types';
import { FocusAudio } from '../utils/audio';

interface AlarmSectionProps {
  alarms: AlarmSettings[];
  onToggleAlarm: (id: string) => void;
  onUpdateAlarmTime: (id: string, time: string) => void;
  onUpdateAlarmSound: (id: string, sound: 'classic' | 'interstellar' | 'galaxy_bell' | 'atomic_bell' | 'iphone') => void;
  onTriggerTestAlarm: (id: string) => void;
  currentTimeString: string;
}

export const AlarmSection: React.FC<AlarmSectionProps> = ({
  alarms,
  onToggleAlarm,
  onUpdateAlarmTime,
  onUpdateAlarmSound,
  onTriggerTestAlarm,
  currentTimeString,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempTime, setTempTime] = useState<string>('');

  const handleEditStart = (id: string, currentTime: string) => {
    FocusAudio.playClick();
    setEditingId(id);
    setTempTime(currentTime);
  };

  const handleSave = (id: string) => {
    FocusAudio.playClick();
    onUpdateAlarmTime(id, tempTime);
    setEditingId(null);
  };

  const handleCancel = () => {
    FocusAudio.playClick();
    setEditingId(null);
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
    <motion.div
      id="alarm-section-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md shadow-xl flex flex-col justify-between"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Alarms</h3>
          </div>
          <div className="text-right">
            <span className="block text-xs font-bold font-mono text-zinc-300">{currentTimeString}</span>
          </div>
        </div>

        {/* Alarm Items */}
        <div className="space-y-3">
          {alarms.map((alarm) => {
            const isEditing = editingId === alarm.id;
            return (
              <div
                key={alarm.id}
                id={`alarm-item-${alarm.id}`}
                className={`py-3 px-4 rounded-xl bg-zinc-950/40 border transition-all duration-150 ${
                  alarm.enabled
                    ? 'border-zinc-800'
                    : 'border-zinc-900/40 opacity-40'
                } flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${alarm.type === 'wakeup' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10'}`}>
                    {alarm.type === 'wakeup' ? <Bell className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">{alarm.label}</span>
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input
                          type="time"
                          value={tempTime}
                          onChange={(e) => setTempTime(e.target.value)}
                          className="bg-zinc-900 border border-zinc-700 rounded px-2 py-0.5 text-xs font-mono text-zinc-150 focus:outline-none focus:border-cyan-500"
                        />
                        <button
                          onClick={() => handleSave(alarm.id)}
                          className="px-2 py-0.5 bg-cyan-600 hover:bg-cyan-500 text-zinc-950 text-[10px] font-mono rounded font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancel}
                          className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-mono rounded cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditStart(alarm.id, alarm.time)}
                          className="text-base font-bold font-mono text-zinc-100 hover:text-cyan-400 transition-colors cursor-pointer text-left block"
                          title="Click to edit"
                        >
                          {format12Hour(alarm.time)}
                        </button>
                        <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                          <Music className="w-2.5 h-2.5 text-zinc-550 shrink-0" />
                          {(['classic', 'interstellar', 'galaxy_bell', 'atomic_bell', 'iphone'] as const).map((soundId) => {
                            const isSelected = (alarm.sound || 'classic') === soundId;
                            return (
                              <button
                                key={soundId}
                                onClick={() => {
                                  onUpdateAlarmSound(alarm.id, soundId);
                                }}
                                className={`px-1 rounded text-[8px] font-mono capitalize transition-all cursor-pointer ${
                                  isSelected 
                                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold' 
                                    : 'bg-zinc-950/60 text-zinc-500 border border-zinc-900/60 hover:text-zinc-350 hover:bg-zinc-900'
                                }`}
                                title={`Set sound to ${soundId}`}
                              >
                                {soundId === 'iphone' ? 'iPhone' : soundId.replace('_', ' ')}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {/* Test Alarm Trigger */}
                  {alarm.enabled && (
                    <button
                      onClick={() => {
                        FocusAudio.playClick();
                        onTriggerTestAlarm(alarm.id);
                      }}
                      className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 rounded text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
                      title="Force trigger the alarm popup"
                    >
                      <Play className="w-3 h-3 text-cyan-400" />
                      Test Alarm
                    </button>
                  )}

                  {/* Enable/Disable Toggle */}
                  <button
                    onClick={() => {
                      FocusAudio.playClick();
                      onToggleAlarm(alarm.id);
                    }}
                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                      alarm.enabled
                        ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800'
                    }`}
                  >
                    {alarm.enabled ? <Volume2 className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
