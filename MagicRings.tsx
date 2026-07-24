import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  ArrowRight,
  Sparkles,
  Zap,
  Volume2,
  Cpu,
  Bell,
  Clock,
  Timer,
  FileText,
  Play
} from 'lucide-react';
import { VoiceOrb } from '../components/VoiceOrb';
import { AudioWaveform } from '../components/AudioWaveform';
import { ActionCard } from '../components/ActionCard';
import { AssistantState, ActionPayload } from '../types';

interface LandingPageProps {
  onStartTalking: (initialCommand?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = React.memo(({ onStartTalking }) => {
  const [demoState, setDemoState] = useState<AssistantState>('idle');
  const [demoTranscript, setDemoTranscript] = useState('');
  const [demoAction, setDemoAction] = useState<ActionPayload | null>(null);

  const suggestedCommands = [
    {
      text: 'Set a reminder to study at 7 PM.',
      icon: Bell,
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30'
    },
    {
      text: 'What time is it?',
      icon: Clock,
      color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30'
    },
    {
      text: 'Start a 5-minute timer.',
      icon: Timer,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30'
    },
    {
      text: 'Create a note saying Buy groceries.',
      icon: FileText,
      color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30'
    }
  ];

  const handleSimulateDemo = (commandText: string) => {
    setDemoTranscript(commandText);
    setDemoState('listening');

    setTimeout(() => {
      setDemoState('thinking');
      setTimeout(() => {
        setDemoState('executing');
        const now = new Date();
        const timestampStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        if (commandText.includes('reminder')) {
          setDemoAction({
            type: 'create_reminder',
            title: 'Reminder Created',
            status: 'success',
            timestamp: timestampStr,
            data: { task: 'Study for upcoming assessment', time: '7:00 PM Today' }
          });
        } else if (commandText.includes('time')) {
          setDemoAction({
            type: 'get_current_time',
            title: 'Current Time Retrieved',
            status: 'success',
            timestamp: timestampStr,
            data: {
              currentTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              date: now.toLocaleDateString()
            }
          });
        } else if (commandText.includes('timer')) {
          setDemoAction({
            type: 'start_timer',
            title: 'Timer Started',
            status: 'success',
            timestamp: timestampStr,
            data: { duration: '5 Minutes' }
          });
        } else {
          setDemoAction({
            type: 'create_note',
            title: 'Note Created',
            status: 'success',
            timestamp: timestampStr,
            data: { content: 'Buy groceries' }
          });
        }

        setTimeout(() => {
          setDemoState('speaking');
          setTimeout(() => {
            setDemoState('complete');
          }, 3000);
        }, 1500);
      }, 1500);
    }, 1500);
  };

  return (
    <div className="relative min-h-screen text-slate-100 overflow-x-hidden pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Top Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 backdrop-blur-md shadow-lg shadow-indigo-950/50 mb-8"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
          </span>
          <span className="text-xs font-bold uppercase tracking-widest bg-gradient-to-r from-cyan-300 via-indigo-200 to-purple-300 bg-clip-text text-transparent">
            REAL-TIME AI VOICE ASSISTANT
          </span>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl leading-[1.1]"
        >
          Talk to AI.{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            Get Things Done.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl font-normal leading-relaxed"
        >
          Your intelligent voice assistant that listens, understands, responds, and takes action — completely hands-free.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4 z-20"
        >
          <button
            onClick={() => onStartTalking()}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-bold text-base shadow-2xl shadow-indigo-500/30 transition-all flex items-center gap-3 group cursor-pointer border border-white/20"
          >
            <Mic className="w-5 h-5 text-white group-hover:scale-125 transition-transform" />
            <span>Start Talking</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <a
            href="#how-it-works"
            className="px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-semibold text-base border border-slate-700/80 backdrop-blur-md transition-colors"
          >
            See How It Works
          </a>
        </motion.div>

        {/* AI Voice Orb Hero Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 relative flex flex-col items-center justify-center w-full max-w-xl"
        >
          <VoiceOrb
            state={demoState}
            onMicClick={() => onStartTalking()}
            size="lg"
          />

          <AudioWaveform state={demoState} barCount={40} className="mt-2" />

          {/* Interactive Demo Action Card Preview */}
          {demoTranscript && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-xl text-left w-full max-w-md"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Mic className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-semibold text-cyan-300">Live Transcript:</span>
              </div>
              <p className="text-sm font-medium text-slate-100">"{demoTranscript}"</p>

              {demoAction && (
                <div className="mt-3">
                  <ActionCard action={demoAction} onTryAnother={() => onStartTalking()} />
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* Say it. Watch it happen. Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Say it. Watch it happen.
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-400">
            Click any command to test live execution in VoxAI:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {suggestedCommands.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4, scale: 1.02 }}
                onClick={() => {
                  handleSimulateDemo(item.text);
                }}
                className={`p-5 rounded-2xl bg-gradient-to-br ${item.color} border backdrop-blur-xl cursor-pointer transition-all flex flex-col justify-between group shadow-xl`}
              >
                <div>
                  <div className="p-2.5 rounded-xl bg-slate-950/80 w-fit mb-4 border border-white/10 text-cyan-400">
                    <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </div>
                  <p className="text-sm font-bold text-slate-100 leading-snug">"{item.text}"</p>
                </div>

                <div className="mt-6 flex items-center justify-between text-xs font-semibold text-cyan-300">
                  <span className="flex items-center gap-1">
                    <Play className="w-3 h-3 fill-cyan-300" /> Test Command
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Hackathon Pipeline Visualization */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-slate-900/40 rounded-3xl border border-slate-800/80 backdrop-blur-xl my-10">
        <div className="text-center mb-10">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800/60 uppercase tracking-widest">
            AI Voice Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-3">
            Real-Time Voice & Tool Calling Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          {[
            { step: '1. SPEAK', desc: 'Browser Microphone', icon: Mic, color: 'text-cyan-400' },
            { step: '2. TRANSCRIBE', desc: 'Web Speech STT', icon: FileText, color: 'text-blue-400' },
            { step: '3. THINK', desc: 'Gemini LLM Engine', icon: Cpu, color: 'text-purple-400' },
            { step: '4. TOOL CALL', desc: 'Function Declarations', icon: Zap, color: 'text-amber-400' },
            { step: '5. ACT', desc: 'Execute Action', icon: Sparkles, color: 'text-emerald-400' },
            { step: '6. SPEAK BACK', desc: 'SpeechSynthesis TTS', icon: Volume2, color: 'text-indigo-400' }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center space-y-2 shadow-lg"
              >
                <div className={`p-2.5 rounded-xl bg-slate-900 border border-slate-700/60 ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-200 tracking-wider uppercase">{item.step}</p>
                <p className="text-[11px] text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works (4 Steps) */}
      <section id="how-it-works" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">How VoxAI Works</h2>
          <p className="mt-2 text-slate-400 text-sm sm:text-base">
            Four seamless steps turning voice intent into real-world actions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              num: '01',
              title: 'Speak',
              desc: 'Talk naturally to your AI assistant using your device microphone.'
            },
            {
              num: '02',
              title: 'Understand',
              desc: 'Speech is converted into text and processed by Gemini AI intelligence.'
            },
            {
              num: '03',
              title: 'Act',
              desc: 'The AI executes structured tools for reminders, timers, notes, and search.'
            },
            {
              num: '04',
              title: 'Respond',
              desc: 'VoxAI speaks the answer back aloud with natural voice feedback.'
            }
          ].map((step, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md relative overflow-hidden group hover:border-indigo-500/50 transition-all"
            >
              <span className="text-4xl font-extrabold font-mono text-indigo-500/30 group-hover:text-indigo-400/60 transition-colors">
                {step.num}
              </span>
              <h3 className="text-lg font-bold text-white mt-2">{step.title}</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
});

LandingPage.displayName = 'LandingPage';
