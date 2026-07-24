import React from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Mic,
  Zap,
  Clock,
  Activity,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import { AnalyticsData } from '../types';

interface DashboardPageProps {
  analytics?: AnalyticsData;
}

export const DashboardPage: React.FC<DashboardPageProps> = React.memo(({
  analytics = {
    totalRequests: 128,
    successfulActions: 86,
    avgResponseTimeMs: 1800,
    activeSessions: 12,
    weeklyRequests: [
      { day: 'Mon', count: 14 },
      { day: 'Tue', count: 22 },
      { day: 'Wed', count: 18 },
      { day: 'Thu', count: 28 },
      { day: 'Fri', count: 24 },
      { day: 'Sat', count: 12 },
      { day: 'Sun', count: 10 }
    ],
    actionBreakdown: [
      { name: 'Reminders', count: 32, percentage: 37 },
      { name: 'Notes', count: 24, percentage: 28 },
      { name: 'Timers', count: 16, percentage: 18 },
      { name: 'Search & Math', count: 14, percentage: 17 }
    ]
  }
}) => {
  const statCards = [
    {
      label: 'Total Voice Requests',
      value: analytics.totalRequests.toString(),
      change: '+18% this week',
      icon: Mic,
      color: 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30'
    },
    {
      label: 'Successful Actions',
      value: analytics.successfulActions.toString(),
      change: '98.2% success rate',
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30'
    },
    {
      label: 'Average Response',
      value: `${(analytics.avgResponseTimeMs / 1000).toFixed(1)}s`,
      change: 'Ultra low latency',
      icon: Clock,
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30'
    },
    {
      label: 'Active Sessions',
      value: analytics.activeSessions.toString(),
      change: 'Live connection',
      icon: Activity,
      color: 'from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30'
    }
  ];

  const maxWeeklyCount = Math.max(...analytics.weeklyRequests.map(w => w.count));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-slate-100 space-y-8">
      {/* Page Header */}
      <div className="pb-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-cyan-400" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Usage & Voice Analytics</h1>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Real-time metrics on speech processing, tool execution, and system latency.
        </p>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -3 }}
              className={`p-5 rounded-2xl bg-gradient-to-br ${stat.color} border backdrop-blur-xl shadow-xl flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {stat.label}
                </span>
                <div className="p-2 rounded-xl bg-slate-950/80 border border-white/10">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-3xl font-extrabold font-mono text-white">{stat.value}</h3>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-mono">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  {stat.change}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Voice Volume Chart */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Voice Request Volume</h3>
              <p className="text-xs text-slate-400">Daily breakdown for past 7 days</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">
              7 Days
            </span>
          </div>

          <div className="h-48 flex items-end justify-between gap-2 pt-6 px-2">
            {analytics.weeklyRequests.map((item, i) => {
              const heightPercent = (item.count / maxWeeklyCount) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[10px] font-mono text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.count}
                  </span>
                  <div className="w-full bg-slate-950 rounded-t-lg overflow-hidden h-full flex items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPercent}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="w-full bg-gradient-to-t from-indigo-600 via-blue-500 to-cyan-400 rounded-t-md group-hover:brightness-125 transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Most Used Tools Breakdown */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Tool Action Distribution</h3>
              <p className="text-xs text-slate-400">Most frequently triggered AI actions</p>
            </div>
            <Zap className="w-5 h-5 text-amber-400" />
          </div>

          <div className="space-y-3 pt-2">
            {analytics.actionBreakdown.map((action, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-200">{action.name}</span>
                  <span className="font-mono text-cyan-300">{action.percentage}% ({action.count})</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${action.percentage}%` }}
                    transition={{ duration: 0.8, delay: i * 0.15 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Tool Executions Log Stream */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Recent Function Calling Executions</h3>

        <div className="space-y-2 font-mono text-xs">
          {[
            { tool: 'createReminder()', args: 'task: "Study", time: "7:00 PM"', status: 'Success (1.2s)', color: 'text-emerald-400' },
            { tool: 'startTimer()', args: 'duration: "5 Minutes"', status: 'Success (0.9s)', color: 'text-emerald-400' },
            { tool: 'getCurrentTime()', args: 'format: "local"', status: 'Success (0.4s)', color: 'text-emerald-400' },
            { tool: 'createNote()', args: 'content: "Buy groceries"', status: 'Success (1.1s)', color: 'text-emerald-400' }
          ].map((log, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                  {log.tool}
                </span>
                <span className="text-slate-400 truncate">{log.args}</span>
              </div>
              <span className={`font-semibold ${log.color}`}>{log.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

DashboardPage.displayName = 'DashboardPage';
