import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Database, Plus, Search, FileDown, Trash2, Calendar, AlertTriangle, Filter } from 'lucide-react';
import { ErrorLog, SubjectType } from '../types';
import { FocusAudio } from '../utils/audio';

interface ErrorLogSectionProps {
  logs: ErrorLog[];
  onAddLog: (subject: SubjectType, topic: string, reason: string) => void;
  onDeleteLog: (id: string) => void;
  onClearAllLogs: () => void;
}

export const ErrorLogSection: React.FC<ErrorLogSectionProps> = ({
  logs,
  onAddLog,
  onDeleteLog,
  onClearAllLogs,
}) => {
  // Form states
  const [subject, setSubject] = useState<SubjectType>('SAT Math');
  const [topic, setTopic] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterSubject, setFilterSubject] = useState<string>('All');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !reason.trim()) return;

    FocusAudio.playClick();
    onAddLog(subject, topic.trim(), reason.trim());
    
    // Reset form
    setTopic('');
    setReason('');
    setIsAdding(false);
    FocusAudio.playSuccessChime();
  };

  // Filter logs list
  const filteredLogs = logs.filter((log) => {
    const matchesSubject = filterSubject === 'All' || log.subject === filterSubject;
    const matchesSearch =
      log.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.errorReason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  // export text-base database report for "Sunday Review"
  const handleExport = () => {
    FocusAudio.playClick();
    if (logs.length === 0) return;

    let report = `===========================================================\n`;
    report += `             FOCUSSTUDY SUNDAY ERROR REVIEW LOG             \n`;
    report += `             Date Generated: ${new Date().toLocaleDateString()}             \n`;
    report += `===========================================================\n\n`;
    report += `Total Mistakes Logged: ${logs.length}\n`;
    report += `Filtered By Subject: ${filterSubject}\n\n`;

    const logsToPrint = filteredLogs;
    if (logsToPrint.length === 0) {
      report += `No mistakes match your current filter settings.\n`;
    } else {
      logsToPrint.forEach((log, idx) => {
        report += `[Error #${idx + 1}] -----------------------------------------------\n`;
        report += `Date Logged : ${log.date}\n`;
        report += `Subject     : ${log.subject}\n`;
        report += `Topic       : ${log.topic}\n`;
        report += `Mistake & Correction Logic:\n${log.errorReason}\n`;
        report += `----------------------------------------------------------\n\n`;
      });
    }

    report += `\n===========================================================\n`;
    report += `             End of Sunday Review Report    \n`;
    report += `===========================================================\n`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sunday-mistakes-review-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      id="error-log-section-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 backdrop-blur-md shadow-xl col-span-1 lg:col-span-2"
    >
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80 mb-5">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-500" />
          <div>
            <h3 className="font-semibold text-zinc-100 text-sm tracking-tight font-sans">Error Log</h3>
            <p className="text-[11px] text-zinc-500 font-mono">Archive mistake insights for review</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              FocusAudio.playClick();
              setIsAdding(!isAdding);
            }}
            className="px-3 py-1.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900 duration-150 text-[11px] font-mono rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className={`w-3.5 h-3.5 text-emerald-400 transition-transform duration-200 ${isAdding ? 'rotate-45' : ''}`} />
            {isAdding ? 'Close Form' : 'Log Mistake'}
          </button>

          {logs.length > 0 && (
            <button
              onClick={handleExport}
              className="px-3 py-1.5 bg-emerald-550 hover:bg-emerald-500 text-zinc-950 duration-150 text-[11px] font-semibold font-mono rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <FileDown className="w-3.5 h-3.5" />
              Sunday Review Log
            </button>
          )}
        </div>
      </div>

      {/* Form Overlay input */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 p-4 rounded-xl border border-zinc-800 bg-zinc-950/30 overflow-hidden space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1 font-mono">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectType)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-350 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="SAT Math">SAT Math</option>
                  <option value="SAT RW">SAT RW</option>
                  <option value="IELTS">IELTS</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1 font-mono">
                  Topic Code / Area
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quadratic Equations"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-350 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1 font-mono">
                Error Reason & Insight
              </label>
              <textarea
                required
                rows={3}
                placeholder="State the conceptual mistake and correct approach..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-350 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1 bg-zinc-900 text-zinc-400 hover:text-zinc-200 text-[11px] font-mono rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-[11px] font-semibold font-mono cursor-pointer"
              >
                Submit Entry
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Database Filters & Table summary */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950/40 p-3 rounded-xl border border-zinc-900">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <input
              type="text"
              placeholder="Search topics or reasons..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none text-xs font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3 h-3 text-zinc-500" />
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-[11px] font-mono text-zinc-400 focus:outline-none cursor-pointer"
            >
              <option value="All">All Subjects</option>
              <option value="SAT Math">SAT Math</option>
              <option value="SAT RW">SAT RW</option>
              <option value="IELTS">IELTS</option>
            </select>
          </div>
        </div>

        {/* Database List Display */}
        <div className="overflow-x-auto rounded-xl border border-zinc-850">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-zinc-950/60 text-zinc-550 border-b border-zinc-850 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Subject</th>
                <th className="py-3 px-4 font-semibold">Topic</th>
                <th className="py-3 px-4 font-semibold">Reason & Insight</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 bg-zinc-950/10">
              <AnimatePresence initial={false}>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <motion.tr
                      key={log.id}
                      id={`error-row-${log.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="hover:bg-zinc-950/20 text-zinc-350 transition-colors"
                    >
                      <td className="py-3 px-4 text-zinc-500 font-mono whitespace-nowrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-600" />
                          {log.date}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          log.subject === 'SAT Math'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                            : log.subject === 'SAT RW'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/10'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10'
                        }`}>
                          {log.subject}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-zinc-200">
                        {log.topic}
                      </td>
                      <td className="py-3 px-4 text-zinc-400 leading-relaxed max-w-sm break-words">
                        {log.errorReason}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            FocusAudio.playClick();
                            onDeleteLog(log.id);
                          }}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-450 hover:bg-rose-500/5 duration-100 transition-colors cursor-pointer"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-zinc-600 font-mono">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-zinc-700" />
                        <span>No study error entries recorded.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Total stats under log table */}
        {logs.length > 0 && (
          <div className="pt-2 flex justify-between items-center text-[10px] text-zinc-600 font-mono">
            <span>SHOWING {filteredLogs.length} OF {logs.length} RECORDS</span>
            <button
              onClick={() => {
                FocusAudio.playClick();
                if (confirm('Clear error log? This cannot be undone.')) {
                  onClearAllLogs();
                }
              }}
              className="text-zinc-600 hover:text-rose-400 duration-100 font-bold cursor-pointer"
            >
              Reset Database
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
