import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  Clock,
  Timer,
  FileText,
  Search,
  Calculator,
  CloudSun,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RotateCcw,
  Check
} from 'lucide-react';
import { ActionPayload } from '../types';

interface ActionCardProps {
  action: ActionPayload;
  onConfirm?: () => void;
  onCancel?: () => void;
  onTryAnother?: () => void;
}

export const ActionCard: React.FC<ActionCardProps> = React.memo(({
  action,
  onConfirm,
  onCancel,
  onTryAnother
}) => {
  const [completed, setCompleted] = useState(action.status === 'success');

  const getActionIcon = () => {
    switch (action.type) {
      case 'create_reminder':
        return <Bell className="w-5 h-5 text-amber-400" />;
      case 'get_current_time':
        return <Clock className="w-5 h-5 text-cyan-400" />;
      case 'start_timer':
        return <Timer className="w-5 h-5 text-emerald-400" />;
      case 'create_note':
        return <FileText className="w-5 h-5 text-purple-400" />;
      case 'search_web':
        return <Search className="w-5 h-5 text-blue-400" />;
      case 'calculate':
        return <Calculator className="w-5 h-5 text-pink-400" />;
      case 'get_weather':
        return <CloudSun className="w-5 h-5 text-amber-300" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-indigo-400" />;
    }
  };

  const handleDone = () => {
    setCompleted(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mt-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl text-slate-100 max-w-lg w-full relative overflow-hidden group"
    >
      {/* Top Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500 via-cyan-400 to-purple-500 opacity-80" />

      {/* Header Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-slate-800/90 border border-slate-700/60 shadow-inner">
            {getActionIcon()}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              {action.status === 'success' || completed ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Action Completed</span>
                </>
              ) : action.status === 'requires_confirmation' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400">Confirmation Required</span>
                </>
              ) : (
                <span>Action Executed</span>
              )}
            </div>
            <h4 className="text-sm font-bold text-slate-100">{action.title}</h4>
          </div>
        </div>

        <span className="text-[11px] text-slate-400 font-mono">{action.timestamp}</span>
      </div>

      {/* Action Content Preview */}
      <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 my-2 space-y-2">
        {action.type === 'create_reminder' && (
          <div>
            <p className="text-sm font-semibold text-amber-200">{action.data.task || 'Reminder'}</p>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {action.data.time || 'Today'}
            </p>
          </div>
        )}

        {action.type === 'get_current_time' && (
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-mono font-bold text-cyan-300">
              {action.data.currentTime || new Date().toLocaleTimeString()}
            </span>
            <span className="text-xs text-slate-400">{action.data.date || new Date().toLocaleDateString()}</span>
          </div>
        )}

        {action.type === 'start_timer' && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Timer Duration</p>
              <p className="text-lg font-mono font-bold text-emerald-300">{action.data.duration || '5 Minutes'}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-mono">
              Running
            </span>
          </div>
        )}

        {action.type === 'create_note' && (
          <div>
            <p className="text-xs text-slate-400 mb-1">Note Saved</p>
            <p className="text-sm font-medium text-purple-200 italic">"{action.data.content}"</p>
          </div>
        )}

        {action.type === 'calculate' && (
          <div>
            <p className="text-xs text-slate-400">Expression: {action.data.expression}</p>
            <p className="text-xl font-mono font-bold text-pink-300 mt-1">= {action.data.result}</p>
          </div>
        )}

        {action.type === 'search_web' && (
          <div>
            <p className="text-xs font-semibold text-blue-300 mb-1">Query: "{action.data.query}"</p>
            <p className="text-xs text-slate-300 leading-relaxed">{action.data.summary}</p>
            {action.data.source && (
              <a
                href={action.data.source}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline"
              >
                <span>View Source</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {action.type === 'get_weather' && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-amber-200">{action.data.location || 'Current Location'}</p>
              <p className="text-xs text-slate-300 capitalize">{action.data.condition || 'Sunny & Clear'}</p>
            </div>
            <p className="text-2xl font-bold font-mono text-amber-300">{action.data.temperature || '72°F'}</p>
          </div>
        )}
      </div>

      {/* Confirmation Actions or Done/Try Another */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
        {action.status === 'requires_confirmation' ? (
          <div className="flex items-center gap-2 w-full justify-end">
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/30 flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Confirm</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <button
              onClick={handleDone}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                completed
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>{completed ? 'Done' : 'Mark Done'}</span>
            </button>

            <button
              onClick={onTryAnother}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-indigo-300 border border-slate-700/60 transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Try another request</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
});

ActionCard.displayName = 'ActionCard';
