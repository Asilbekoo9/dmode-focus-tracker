import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Compass, 
  LayoutDashboard, 
  Palette, 
  Timer, 
  BookOpen, 
  Sparkles, 
  Clock, 
  Info,
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { TrackProgress, AlarmSettings, ErrorLog, SubjectType, DayLog } from './types';
import { TrackCard } from './components/TrackCard';
import { AlarmSection } from './components/AlarmSection';
import { PuzzleModal } from './components/PuzzleModal';
import { PomodoroTimer } from './components/PomodoroTimer';
import { ErrorLogSection } from './components/ErrorLogSection';
import { StatsDashboard } from './components/StatsDashboard';
import { Whiteboard } from './components/Whiteboard';
import { AtmosphereSection, WALLPAPERS, FONTS_LIST } from './components/AtmosphereSection';
import { NotionWorkspace } from './components/NotionWorkspace';
import { FocusAudio } from './utils/audio';

export default function App() {
  // --- CLOCK STATE ---
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // --- WALLPAPER ATMOSPHERE STATE ---
  const [wallpaperId, setWallpaperId] = useState<string>(() => {
    return localStorage.getItem('focustracker_wallpaper') || 'slate';
  });

  const [fontId, setFontId] = useState<string>(() => {
    return localStorage.getItem('focustracker_font') || 'plus-jakarta';
  });

  // --- GEMINI STYLE NAVIGATION TAB ---
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('focustracker_active_tab') || 'dashboard';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('focustracker_sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('focustracker_sidebar_collapsed', sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  // --- PERSISTENT STATE ---
  const [streakCount, setStreakCount] = useState<number>(() => {
    const saved = localStorage.getItem('focustracker_streak');
    return saved !== null ? parseInt(saved, 10) : 5;
  });

  const [tracks, setTracks] = useState<TrackProgress[]>(() => {
    const saved = localStorage.getItem('focustracker_tracks');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'study',
        name: 'IELTS/SAT Study',
        targetHours: 8,
        completedHours: Array(8).fill(false),
        color: 'bg-blue-500',
        icon: 'BookOpen',
      },
      {
        id: 'coding',
        name: 'Coding Hours',
        targetHours: 2,
        completedHours: Array(2).fill(false),
        color: 'bg-emerald-500',
        icon: 'Code',
      },
      {
        id: 'sleep',
        name: 'Sleep Rest',
        targetHours: 5,
        completedHours: Array(5).fill(false),
        color: 'bg-indigo-500',
        icon: 'Moon',
      },
    ];
  });

  const [alarms, setAlarms] = useState<AlarmSettings[]>(() => {
    const saved = localStorage.getItem('focustracker_alarms');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'wake_up',
        label: 'Morning alarm',
        time: '05:30',
        enabled: true,
        type: 'wakeup',
        triggered: false,
      },
      {
        id: 'sleep_time',
        label: 'Sleep reminder',
        time: '23:30',
        enabled: true,
        type: 'sleep',
        triggered: false,
      },
    ];
  });

  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>(() => {
    const saved = localStorage.getItem('focustracker_error_logs');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'log_1',
        date: '2026-06-11',
        subject: 'SAT Math',
        topic: 'Systems of Equations',
        errorReason: 'Forgot to distribute negative multiplier inside brackets. Expose written parameters explicitly next time.',
      },
      {
        id: 'log_2',
        date: '2026-06-12',
        subject: 'IELTS',
        topic: 'Writing Task 2',
        errorReason: 'Employed repetitive cohesive hooks consecutively. Diversify transitional lexicons for grade requirements.',
      }
    ];
  });

  const [history, setHistory] = useState<DayLog[]>(() => {
    const saved = localStorage.getItem('focustracker_history');
    if (saved) return JSON.parse(saved);
    return [
      {
        date: '2026-06-10',
        studyCompleted: 8,
        codingCompleted: 2,
        sleepCompleted: 5,
        studyTarget: 8,
        codingTarget: 2,
        sleepTarget: 5,
        streakAchieved: 3,
        success: true,
      },
      {
        date: '2026-06-11',
        studyCompleted: 8,
        codingCompleted: 2,
        sleepCompleted: 5,
        studyTarget: 8,
        codingTarget: 2,
        sleepTarget: 5,
        streakAchieved: 4,
        success: true,
      }
    ];
  });

  const [triggeredAlarm, setTriggeredAlarm] = useState<AlarmSettings | null>(null);

  // --- SAVE STATES ---
  useEffect(() => {
    localStorage.setItem('focustracker_streak', streakCount.toString());
  }, [streakCount]);

  useEffect(() => {
    localStorage.setItem('focustracker_tracks', JSON.stringify(tracks));
  }, [tracks]);

  useEffect(() => {
    localStorage.setItem('focustracker_alarms', JSON.stringify(alarms));
  }, [alarms]);

  useEffect(() => {
    localStorage.setItem('focustracker_error_logs', JSON.stringify(errorLogs));
  }, [errorLogs]);

  useEffect(() => {
    localStorage.setItem('focustracker_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('focustracker_wallpaper', wallpaperId);
  }, [wallpaperId]);

  useEffect(() => {
    localStorage.setItem('focustracker_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('focustracker_font', fontId);
  }, [fontId]);

  // --- CLOCK LOOP & ALARMS TRIGGER ---
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      const currentHH = now.getHours().toString().padStart(2, '0');
      const currentMM = now.getMinutes().toString().padStart(2, '0');
      const currentHHMM = `${currentHH}:${currentMM}`;

      alarms.forEach((alarm) => {
        if (alarm.enabled && alarm.time === currentHHMM) {
          if (!alarm.triggered) {
            setTriggeredAlarm(alarm);
            setAlarms((prev) =>
              prev.map((a) => (a.id === alarm.id ? { ...a, triggered: true } : a))
            );
          }
        } else if (alarm.time !== currentHHMM && alarm.triggered) {
          setAlarms((prev) =>
            prev.map((a) => (a.id === alarm.id ? { ...a, triggered: false } : a))
          );
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms]);

  // --- TRIGGERS ---
  const handleHourToggle = (trackId: string, hourIdx: number) => {
    FocusAudio.playClick();
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === trackId) {
          const updated = [...t.completedHours];
          updated[hourIdx] = !updated[hourIdx];
          
          const completeCount = updated.filter(Boolean).length;
          if (completeCount === t.targetHours) {
            setTimeout(() => FocusAudio.playSuccessChime(), 100);
          }
          
          return { ...t, completedHours: updated };
        }
        return t;
      })
    );
  };

  const handleCompleteTrackFast = (trackId: string) => {
    FocusAudio.playClick();
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === trackId) {
          FocusAudio.playSuccessChime();
          return { ...t, completedHours: Array(t.targetHours).fill(true) };
        }
        return t;
      })
    );
  };

  const handleToggleAlarm = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const handleUpdateAlarmTime = (id: string, newTime: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, time: newTime, triggered: false } : a))
    );
  };

  const handleUpdateAlarmSound = (id: string, sound: 'classic' | 'interstellar' | 'galaxy_bell' | 'atomic_bell' | 'iphone') => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, sound } : a))
    );
  };

  const handleTriggerTestAlarm = (id: string) => {
    const target = alarms.find((a) => a.id === id);
    if (target) {
      setTriggeredAlarm(target);
    }
  };

  const handleDismissAlarm = () => {
    setTriggeredAlarm(null);
  };

  const handleAddErrorLog = (subject: SubjectType, topic: string, reason: string) => {
    const newLog: ErrorLog = {
      id: `log_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      subject,
      topic,
      errorReason: reason,
    };
    setErrorLogs((prev) => [newLog, ...prev]);
  };

  const handleDeleteErrorLog = (id: string) => {
    setErrorLogs((prev) => prev.filter((log) => log.id !== id));
  };

  const handleClearAllLogs = () => {
    setErrorLogs([]);
  };

  const handleSimulateNewDay = () => {
    FocusAudio.playClick();

    const studyTrack = tracks.find((t) => t.id === 'study');
    const codingTrack = tracks.find((t) => t.id === 'coding');
    const sleepTrack = tracks.find((t) => t.id === 'sleep');

    const studyDone = studyTrack ? studyTrack.completedHours.filter(Boolean).length : 0;
    const codingDone = codingTrack ? codingTrack.completedHours.filter(Boolean).length : 0;
    const sleepDone = sleepTrack ? sleepTrack.completedHours.filter(Boolean).length : 0;

    const studyTarget = studyTrack?.targetHours || 8;
    const codingTarget = codingTrack?.targetHours || 2;
    const sleepTarget = sleepTrack?.targetHours || 5;

    const currentCompletedSuccesfully = studyDone >= studyTarget && codingDone >= codingTarget;

    let nextStreak = streakCount;
    if (currentCompletedSuccesfully) {
      nextStreak += 1;
      FocusAudio.playSuccessChime();
    } else {
      nextStreak = 0;
    }

    setStreakCount(nextStreak);

    const newLog: DayLog = {
      date: currentTime.toISOString().split('T')[0],
      studyCompleted: studyDone,
      codingCompleted: codingDone,
      sleepCompleted: sleepDone,
      studyTarget,
      codingTarget,
      sleepTarget,
      streakAchieved: nextStreak,
      success: currentCompletedSuccesfully,
    };

    setHistory((prev) => [newLog, ...prev]);

    setTracks((prev) =>
      prev.map((t) => ({
        ...t,
        completedHours: Array(t.targetHours).fill(false),
      }))
    );
  };

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const activeWallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS.find((w) => w.id === 'slate')!;

  const activeFont = FONTS_LIST.find((f) => f.id === fontId) || FONTS_LIST[0];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Streaks & target milestones.' },
    { id: 'notion', label: 'Notion Workspace', icon: FileText, desc: 'Notion-style notes and daily logs.' },
    { id: 'whiteboard', label: 'Whiteboard', icon: Palette, desc: 'Smooth Apple-style notes canvas.' },
    { id: 'timer', label: 'Routines', icon: Timer, desc: 'Pomodoro timer and smart alarms.' },
    { id: 'mistakes', label: 'Mistakes Log', icon: BookOpen, desc: 'Your personal exam mistake tracker.' },
    { id: 'atmosphere', label: 'Mavzular & Fon', icon: Sparkles, desc: 'Live Unsplash and twilight wallpapers.' },
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Stats Overview - Sticky Pinned Left Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-2 space-y-4">
              <StatsDashboard
                streakCount={streakCount}
                tracks={tracks}
                history={history}
                onSimulateNewDay={handleSimulateNewDay}
              />
            </div>

            {/* Target Milestones Row - Scrollable Area */}
            <div className="lg:col-span-8 space-y-4">
              <section className="space-y-3.5 bg-zinc-950/20 border border-zinc-900/35 p-5 rounded-2xl backdrop-blur-md">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800/40">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-zinc-400" />
                    <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Target Milestones</h2>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">Select cells to complete hours</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4">
                  {tracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      onHourToggle={handleHourToggle}
                      onCompleteFast={handleCompleteTrackFast}
                    />
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        );
      case 'notion':
        return (
          <motion.div
            key="notion"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="h-full flex flex-col min-h-0"
          >
            <NotionWorkspace />
          </motion.div>
        );
      case 'whiteboard':
        return (
          <motion.div
            key="whiteboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="h-full flex flex-col"
          >
            <Whiteboard />
          </motion.div>
        );
      case 'timer':
        return (
          <motion.div
            key="timer"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-7 lg:sticky lg:top-2 h-fit">
              <PomodoroTimer />
            </div>
            <div className="lg:col-span-5">
              <AlarmSection
                alarms={alarms}
                onToggleAlarm={handleToggleAlarm}
                onUpdateAlarmTime={handleUpdateAlarmTime}
                onUpdateAlarmSound={handleUpdateAlarmSound}
                onTriggerTestAlarm={handleTriggerTestAlarm}
                currentTimeString={formattedTime}
              />
            </div>
          </motion.div>
        );
      case 'mistakes':
        return (
          <motion.div
            key="mistakes"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <ErrorLogSection
              logs={errorLogs}
              onAddLog={handleAddErrorLog}
              onDeleteLog={handleDeleteErrorLog}
              onClearAllLogs={handleClearAllLogs}
            />
          </motion.div>
        );
      case 'atmosphere':
        return (
          <motion.div
            key="atmosphere"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <AtmosphereSection
              currentId={wallpaperId}
              onChangeWallpaper={setWallpaperId}
              currentFontId={fontId}
              onChangeFont={setFontId}
            />
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="h-screen text-zinc-100 flex flex-col md:flex-row antialiased overflow-hidden selection:bg-cyan-500/20 selection:text-cyan-400 transition-all duration-1000 relative"
      style={{
        ...activeWallpaper.style,
        fontFamily: activeFont.family,
        '--font-sans': activeFont.family,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      } as React.CSSProperties}
    >
      {/* Absolute Calibrated dark overlay & blur for high contrast text readability */}
      {activeWallpaper.unsplashUrl ? (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-[6px] pointer-events-none z-0" />
      ) : activeWallpaper.category === 'gradient' ? (
        <div className="fixed inset-0 bg-transparent pointer-events-none z-0" />
      ) : (
        <div className="fixed inset-0 bg-zinc-950/20 pointer-events-none z-0" />
      )}

      {/* LEFT SIDEBAR (Desktop - Glassmorphism) */}
      <aside className={`hidden md:flex flex-col items-center justify-between ${sidebarCollapsed ? 'w-15 px-1.5' : 'w-22 px-2'} py-5 bg-zinc-950/15 border-r border-zinc-900/35 backdrop-blur-xl sticky top-0 h-screen z-45 shrink-0 transition-all duration-300`}>
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Logo Branding */}
          <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-500/20 to-orange-500/10 text-orange-400 border border-orange-500/25 shadow-md shrink-0">
            <Flame className="w-5 h-5 animate-pulse" />
            <span className="absolute -bottom-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          </div>

          {/* Toggle sidebar button */}
          <button
            onClick={() => {
              FocusAudio.playClick();
              setSidebarCollapsed(!sidebarCollapsed);
            }}
            className="p-1 px-1.5 rounded-lg bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-800/60 text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer flex items-center justify-center"
            title={sidebarCollapsed ? "Sidebar-ni ochish" : "Sidebar-ni yopish"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>

          {/* Navigation Items list */}
          <nav className="flex flex-col items-center gap-2.5 w-full">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    FocusAudio.playClick();
                    setActiveTab(item.id);
                  }}
                  className={`group relative p-2 ${sidebarCollapsed ? 'py-3' : 'py-2.5'} rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all duration-300 w-full cursor-pointer ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950 border-white/20 shadow-md scale-[1.03]'
                      : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/15'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  {!sidebarCollapsed && (
                    <span className={`text-[8.5px] font-bold tracking-tight mt-0.5 uppercase text-center leading-none ${isActive ? 'text-zinc-950' : 'text-zinc-500 group-hover:text-zinc-400'}`}>
                      {item.id === 'atmosphere' ? 'Mavzular' : item.id === 'mistakes' ? 'Mistakes' : item.label}
                    </span>
                  )}
                  
                  {/* Glowing active notch indicator */}
                  {isActive && (
                    <div className="absolute right-0.5 w-1 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] top-1/2 -translate-y-1/2" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Info label foot */}
        <div className="flex flex-col items-center gap-0.5">
          <div className="p-1.5 rounded-lg text-zinc-650 hover:text-zinc-450 transition-colors cursor-help shrink-0" title="FocusTracker Studio Edition 1.1">
            <Info className="w-3.5 h-3.5" />
          </div>
          {!sidebarCollapsed && <span className="text-[7.5px] font-mono text-zinc-650 tracking-tighter">v1.1</span>}
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="flex md:hidden items-center justify-between px-6 py-4 bg-zinc-950/45 backdrop-blur-lg border-b border-zinc-900/60 sticky top-0 z-45 w-full">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-orange-500/15 text-orange-400 border border-orange-500/20 flex items-center justify-center">
            <Flame className="w-4.5 h-4.5" />
          </div>
          <span className="font-extrabold tracking-tight text-sm text-zinc-150">FocusTracker</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Day log streak */}
          <div className="bg-zinc-950/40 px-2.5 py-1 rounded-lg border border-zinc-900 text-[10px] font-mono text-zinc-350 flex items-center gap-1.5 shadow-sm">
            <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-500/10 animate-pulse" />
            <span>{streakCount} Days Streak</span>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION DOCK */}
      <div className="fixed bottom-0 left-0 right-0 z-45 md:hidden bg-zinc-950/40 backdrop-blur-xl border-t border-zinc-900/60 py-3 px-4 flex justify-around items-center rounded-t-3xl shadow-2xl">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                FocusAudio.playClick();
                setActiveTab(item.id);
              }}
              className={`p-2 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                isActive
                  ? 'text-cyan-400 bg-zinc-900/60 scale-105 border border-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-350'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[7px] font-bold tracking-tight uppercase">
                {item.id === 'atmosphere' ? 'Mavzular' : item.id === 'mistakes' ? 'Mistakes' : item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* CORE CONTENT ROUTINE ZONE */}
      <div className="flex-grow flex flex-col h-full min-h-0 relative z-10 pb-20 md:pb-0 overflow-hidden">
        
        {/* Desktop Header panel */}
        <header className="hidden md:flex items-center justify-between px-6 py-2 border-b border-zinc-900/10 bg-zinc-950/15 backdrop-blur-md">
          <div>
            <span className="text-[8px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-0.5">Control Center</span>
            <h2 className="text-sm font-bold text-zinc-100 tracking-tight font-sans capitalize flex items-center gap-2">
              {menuItems.find(m => m.id === activeTab)?.label}
              <span className="text-[11px] text-zinc-500 font-mono font-normal">/ {menuItems.find(m => m.id === activeTab)?.desc}</span>
            </h2>
          </div>

          <div className="flex items-center gap-5">
            {/* Real-time Clock overlay */}
            <div className="flex items-center gap-2.5 bg-zinc-950/40 px-3 py-1.5 rounded-lg border border-zinc-850/50 shadow-sm">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-500"></span>
              </span>
              <div className="text-left font-mono">
                <div className="text-[8px] text-zinc-500 uppercase font-bold leading-none mb-0.5">
                  {formattedDate}
                </div>
                <div className="text-[10.5px] font-bold text-zinc-250 leading-none">
                  {formattedTime}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Pane */}
        <main className={`flex-grow transition-all duration-350 ${
          activeTab === 'whiteboard' || activeTab === 'notion'
            ? 'p-0 md:px-5 md:py-3 h-full overflow-hidden flex flex-col min-h-0' 
            : 'p-4 md:px-6 md:py-3.5 overflow-y-auto'
        }`}>
          <AnimatePresence mode="wait">
            {renderActiveView()}
          </AnimatePresence>
        </main>
        
        {/* Foot of core layout container */}
        <footer className="border-t border-zinc-900/10 py-1.5 text-center text-[8.5px] font-mono text-zinc-600 px-6 flex items-center justify-between mt-auto">
          <p>FocusTracker Slate Workspace • Optimized Widescreen Workspace.</p>
          <p>© 2026 Core Engine</p>
        </footer>
      </div>

      {/* Global Ambient Alarm Sound Alert Panel */}
      <AnimatePresence>
        {triggeredAlarm && (
          <PuzzleModal
            alarm={triggeredAlarm}
            onDismiss={handleDismissAlarm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
