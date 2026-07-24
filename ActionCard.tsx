import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  Sparkles,
  Bot,
  User,
  RotateCcw,
  Copy,
  Check,
  Bell,
  Clock,
  Timer,
  FileText,
  Sliders,
  Keyboard
} from 'lucide-react';
import { VoiceOrb } from '../components/VoiceOrb';
import { VoiceWaveform } from '../components/VoiceWaveform';
import { ActionCard } from '../components/ActionCard';
import {
  AssistantState,
  Conversation,
  Message,
  VoiceSettings,
  ActionPayload
} from '../types';
import { speechRecService } from '../utils/speechRecognition';
import { ttsService } from '../utils/speechSynthesis';
import { processFallbackRequest } from '../utils/mockActions';
import { sendAssistantMessage, checkBackendHealth } from '../utils/api';

interface AssistantPageProps {
  conversation: Conversation;
  onUpdateConversation: (updated: Conversation) => void;
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
  initialCommand?: string;
}

export const AssistantPage: React.FC<AssistantPageProps> = ({
  conversation,
  onUpdateConversation,
  voiceSettings,
  onUpdateVoiceSettings,
  initialCommand
}) => {
  const [state, setState] = useState<AssistantState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Synchronize isMutedRef with isMuted state
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Check backend health on mount
  useEffect(() => {
    checkBackendHealth().then(result => {
      setBackendStatus(result.ok ? 'connected' : 'offline');
    });
  }, []);

  // Auto scroll conversation to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation.messages, state]);

  // Execute initial command if provided from Landing Page
  useEffect(() => {
    if (initialCommand) {
      handleUserSubmit(initialCommand);
    }
  }, []);

  // Listen for global Ctrl+Space custom event
  useEffect(() => {
    const handleToggleEvent = () => {
      handleToggleMic();
    };

    window.addEventListener('voxai-toggle-mic', handleToggleEvent);
    window.addEventListener('nexa-toggle-mic', handleToggleEvent);
    return () => {
      window.removeEventListener('voxai-toggle-mic', handleToggleEvent);
      window.removeEventListener('nexa-toggle-mic', handleToggleEvent);
    };
  }, [state]);

  // Handle Speech Recognition toggle
  const handleToggleMic = () => {
    if (state === 'listening') {
      speechRecService.stop();
      setState('idle');
      return;
    }

    setErrorMsg(null);
    setTranscript('');

    if (!speechRecService.isSupported()) {
      setErrorMsg('Voice recognition is not supported in this browser. Please use Chrome or another supported browser.');
      return;
    }

    speechRecService.start({
      onStart: () => {
        setState('listening');
      },
      onResult: (text, isFinal) => {
        // When muted, temporarily suppress audio/speech transmission
        if (isMutedRef.current) {
          return;
        }
        setTranscript(text);
        if (isFinal) {
          speechRecService.stop();
          handleUserSubmit(text);
        }
      },
      onAudioLevel: level => {
        if (isMutedRef.current) {
          setAudioLevel(0);
        } else {
          setAudioLevel(level);
        }
      },
      onError: err => {
        setErrorMsg(err);
        setState('idle');
      },
      onEnd: () => {
        if (state === 'listening') {
          setState('idle');
        }
      }
    });
  };

  // Submit User Request to AI Assistant
  const handleUserSubmit = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...conversation.messages, userMessage];
    onUpdateConversation({
      ...conversation,
      messages: updatedMessages,
      messageCount: updatedMessages.length,
      updatedAt: new Date().toISOString()
    });

    setTextInput('');
    setTranscript('');
    setState('thinking');

    try {
      let aiText = '';
      let action: ActionPayload | undefined;

      try {
        // Send request to backend API using API service
        const data = await sendAssistantMessage(text.trim());
        aiText = data.text;
        if (data.action) action = data.action;
      } catch (apiErr: any) {
        console.warn('Backend API request encountered an issue, using fallback processing:', apiErr?.message || apiErr);
        // Fallback processing if backend fails or network drops
        const fallback = processFallbackRequest(text.trim());
        aiText = fallback.text;
        action = fallback.action;
      }

      if (action) {
        setState('executing');
        await new Promise(r => setTimeout(r, 600));
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action
      };

      const finalMessages = [...updatedMessages, aiMessage];
      onUpdateConversation({
        ...conversation,
        messages: finalMessages,
        messageCount: finalMessages.length,
        updatedAt: new Date().toISOString()
      });

      // Text-to-Speech execution
      if (voiceSettings.autoSpeak) {
        setState('speaking');
        ttsService.speak(
          aiText,
          voiceSettings,
          () => setState('speaking'),
          () => setState('complete'),
          () => setState('idle')
        );
        setTimeout(() => setState('idle'), 4000);
      } else {
        setState('complete');
        setTimeout(() => setState('idle'), 2000);
      }
    } catch (err: any) {
      // Fallback resilience
      const fallback = processFallbackRequest(text.trim());
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: fallback.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        action: fallback.action
      };

      onUpdateConversation({
        ...conversation,
        messages: [...updatedMessages, aiMessage],
        messageCount: updatedMessages.length + 1
      });

      setState('complete');
      setTimeout(() => setState('idle'), 2000);
    }
  };

  const handleSpeakMessage = (msgText: string) => {
    if (ttsService.isSpeaking()) {
      ttsService.stop();
      setState('idle');
      return;
    }

    setState('speaking');
    ttsService.speak(
      msgText,
      voiceSettings,
      () => setState('speaking'),
      () => setState('idle'),
      () => setState('idle')
    );
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto px-4 py-4">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800/80 gap-2 shrink-0">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
            <span>How can I help you?</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </h1>
          <p className="text-xs text-slate-400">Voice-first AI interface with real-time tool execution</p>
        </div>

        {/* System Status Indicators & Shortcut Badge */}
        <div className="flex items-center gap-2 text-[11px] font-medium font-mono text-slate-300 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Speech: Online
          </span>
          <span className="text-slate-700">|</span>
          <span className="flex items-center gap-1 text-cyan-300">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                backendStatus === 'connected'
                  ? 'bg-emerald-400'
                  : backendStatus === 'offline'
                  ? 'bg-amber-400'
                  : 'bg-cyan-400 animate-pulse'
              }`}
            />
            <span>
              API: {backendStatus === 'connected' ? 'Connected (200)' : backendStatus === 'offline' ? 'Demo Fallback' : 'Connecting...'}
            </span>
          </span>
          <span className="text-slate-700">|</span>
          <span className="flex items-center gap-1 text-slate-400">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-cyan-300 shadow-sm">
              Ctrl + Space
            </kbd>
            <span>Mic Toggle</span>
          </span>
        </div>
      </div>

      {/* Main Conversation Stream */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {conversation.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-cyan-400 shadow-xl shadow-indigo-950/50">
              <Mic className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-200">VoxAI is listening</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Tap the microphone below to set reminders, start timers, take notes, or ask questions hands-free.
              </p>
            </div>
          </div>
        ) : (
          conversation.messages.map(msg => {
            const isUser = msg.sender === 'user';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow-md ${
                    isUser
                      ? 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white'
                      : 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-cyan-200 border border-indigo-400/30'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-2 max-w-xl">
                  <div
                    className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-lg backdrop-blur-md ${
                      isUser
                        ? 'bg-indigo-600/90 text-white rounded-tr-none border border-indigo-400/30'
                        : 'bg-slate-900/90 text-slate-100 rounded-tl-none border border-slate-800'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {/* Footer Controls */}
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/10">
                      <span className="font-mono text-[10px]">{msg.timestamp}</span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopyText(msg.id, msg.text)}
                          className="p-1 hover:text-white rounded transition-colors"
                          title="Copy text"
                        >
                          {copiedMessageId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>

                        {!isUser && (
                          <button
                            onClick={() => handleSpeakMessage(msg.text)}
                            className="p-1 hover:text-cyan-300 rounded transition-colors"
                            title="Speak message"
                          >
                            <Volume2 className="w-3 h-3 text-cyan-400" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Render Structured Action Result Card */}
                  {msg.action && (
                    <ActionCard
                      action={msg.action}
                      onTryAnother={() => handleToggleMic()}
                    />
                  )}
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="mb-2 p-2.5 rounded-xl bg-rose-950/80 border border-rose-800/80 text-rose-300 text-xs flex items-center justify-between shrink-0">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 underline font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Voice Control Interactive Area */}
      <div className="relative p-4 rounded-3xl bg-slate-900/90 border border-slate-800 backdrop-blur-2xl shadow-2xl flex flex-col items-center justify-center shrink-0 space-y-3">
        {/* Subtle Floating Shortcut Tooltip Banner */}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
          <div className="group flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-950/95 border border-slate-700/80 text-[11px] text-slate-300 font-mono shadow-md shadow-black/50 backdrop-blur-md hover:border-cyan-500/50 transition-all cursor-default">
            <Keyboard className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-slate-400 font-sans text-[11px]">Shortcut:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-bold text-cyan-300 shadow-inner">
              Ctrl + Space
            </kbd>
            <span className="text-slate-400 text-[10px] hidden sm:inline">to toggle mic</span>
          </div>
        </div>

        {/* Large Animated AI Voice Orb */}
        <VoiceOrb
          state={isMuted && state === 'listening' ? 'idle' : state}
          onMicClick={handleToggleMic}
          audioLevel={isMuted ? 0 : audioLevel}
          size="md"
        />

        {/* Real-time Web Audio API Voice Waveform Visualizer */}
        <VoiceWaveform
          isListening={state === 'listening'}
          isMuted={isMuted}
          state={state}
          barCount={48}
        />

        {/* Recording Interface Mute & Action Control Bar */}
        <div className="flex items-center justify-center gap-3 pt-0.5">
          {/* Main Session Mic Toggle */}
          <button
            type="button"
            onClick={handleToggleMic}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer shadow-sm ${
              state === 'listening'
                ? 'bg-rose-950/80 text-rose-300 border-rose-800 hover:bg-rose-900/90'
                : 'bg-indigo-950/80 text-indigo-300 border-indigo-800 hover:bg-indigo-900/90'
            }`}
          >
            {state === 'listening' ? (
              <>
                <Square className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-indigo-400" />
                <span>Start Listening</span>
              </>
            )}
          </button>

          {/* Mute Microphone Transmission Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMuted(prev => !prev)}
            title={isMuted ? "Unmute microphone stream transmission" : "Temporarily pause microphone stream transmission without ending session"}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
              isMuted
                ? 'bg-amber-950/90 text-amber-300 border-amber-600/90 shadow-md shadow-amber-900/40 ring-1 ring-amber-500/50'
                : 'bg-slate-800/80 text-slate-300 border-slate-700/80 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <MicOff className={`w-3.5 h-3.5 ${isMuted ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{isMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
          </button>
        </div>

        {/* Muted Transmission Status Banner */}
        {isMuted && state === 'listening' && (
          <div className="px-3 py-1 rounded-xl bg-amber-950/70 border border-amber-800/80 text-amber-300 text-[11px] font-medium flex items-center gap-1.5 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
            <span>Microphone transmission paused (Muted). Tap <strong>Unmute Mic</strong> to resume voice capture.</span>
          </div>
        )}

        {/* Live Speech Transcript Preview */}
        {transcript && !isMuted && (
          <p className="text-xs font-semibold text-cyan-300 italic animate-pulse">
            "{transcript}"
          </p>
        )}

        {/* Text Input Fallback Bar */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleUserSubmit(textInput);
          }}
          className="w-full max-w-lg flex items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder="Or type your request..."
            disabled={state === 'listening' || state === 'thinking'}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/80 transition-all"
          />

          <button
            type="submit"
            disabled={!textInput.trim() || state === 'thinking'}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-semibold text-sm disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer shadow-md shadow-indigo-600/30"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Suggested Command Quick Chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-xs">
          <span className="text-[11px] text-slate-500 font-semibold mr-1">Try saying:</span>
          {[
            'Set a reminder to study at 7 PM.',
            'What time is it?',
            'Start a 5-minute timer.',
            'Create a note saying Buy groceries.'
          ].map((cmd, i) => (
            <button
              key={i}
              onClick={() => handleUserSubmit(cmd)}
              className="px-2.5 py-1 rounded-full bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 text-[11px] transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
