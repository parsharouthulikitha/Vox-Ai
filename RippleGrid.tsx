import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Volume2,
  ShieldAlert,
  Trash2,
  Bot,
  Check,
  Play
} from 'lucide-react';
import { VoiceSettings, AssistantSettings } from '../types';
import { ttsService } from '../utils/speechSynthesis';

interface SettingsPageProps {
  voiceSettings: VoiceSettings;
  onUpdateVoiceSettings: (settings: VoiceSettings) => void;
  assistantSettings: AssistantSettings;
  onUpdateAssistantSettings: (settings: AssistantSettings) => void;
  onClearHistory: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = React.memo(({
  voiceSettings,
  onUpdateVoiceSettings,
  assistantSettings,
  onUpdateAssistantSettings,
  onClearHistory
}) => {
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [, setTestSuccess] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    setAvailableVoices(ttsService.getVoices());
  }, []);

  const handleTestSpeech = () => {
    ttsService.speak(
      `Hello! I am ${assistantSettings.name}. Your voice assistant settings are configured correctly.`,
      voiceSettings,
      () => setTestSuccess(true),
      () => setTestSuccess(false)
    );
  };

  const handleConfirmClear = () => {
    onClearHistory();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-slate-100 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-8 h-8 text-indigo-400" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">VoxAI Settings</h1>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Customize voice synthesis, assistant behavior, and privacy controls.
        </p>
      </div>

      {/* Voice Synthesis Settings */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Voice & Speech Synthesis</h2>
          </div>

          <button
            onClick={handleTestSpeech}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Test Speech</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Voice Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Voice Persona</label>
            <select
              value={voiceSettings.voiceURI}
              onChange={e => onUpdateVoiceSettings({ ...voiceSettings, voiceURI: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {availableVoices.length === 0 ? (
                <option value="">Default System Voice</option>
              ) : (
                availableVoices.map(voice => (
                  <option key={voice.voiceURI} value={voice.voiceURI}>
                    {voice.name} ({voice.lang})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Auto Speak Toggle */}
          <div className="space-y-2 flex flex-col justify-center">
            <label className="text-xs font-semibold text-slate-300">Auto-Speak Responses</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onUpdateVoiceSettings({ ...voiceSettings, autoSpeak: !voiceSettings.autoSpeak })}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${
                  voiceSettings.autoSpeak ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    voiceSettings.autoSpeak ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-xs text-slate-400">
                {voiceSettings.autoSpeak ? 'Automatically speak back' : 'Mute voice feedback'}
              </span>
            </div>
          </div>

          {/* Speech Rate Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Speech Speed</span>
              <span className="font-mono text-cyan-300">{voiceSettings.speechRate}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={voiceSettings.speechRate}
              onChange={e => onUpdateVoiceSettings({ ...voiceSettings, speechRate: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Volume Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Volume Level</span>
              <span className="font-mono text-cyan-300">{Math.round(voiceSettings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voiceSettings.volume}
              onChange={e => onUpdateVoiceSettings({ ...voiceSettings, volume: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Assistant Persona Settings */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
          <Bot className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">Assistant Behavior</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Assistant Name</label>
            <input
              type="text"
              value={assistantSettings.name}
              onChange={e => onUpdateAssistantSettings({ ...assistantSettings, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">Response Style</label>
            <select
              value={assistantSettings.persona}
              onChange={e =>
                onUpdateAssistantSettings({
                  ...assistantSettings,
                  persona: e.target.value as any
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="concise">Concise & Direct (Optimal for Voice)</option>
              <option value="friendly">Warm & Friendly</option>
              <option value="professional">Professional</option>
              <option value="technical">Technical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Privacy & Data Controls */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex items-center gap-2 pb-2">
          <ShieldAlert className="w-5 h-5 text-rose-400" />
          <h2 className="text-lg font-bold text-white">Privacy & Data Management</h2>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div>
            <h4 className="text-sm font-bold text-slate-200">Clear All Voice History</h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Permanently delete all conversation transcripts and saved action logs.
            </p>
          </div>

          <button
            onClick={handleConfirmClear}
            className="px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 font-semibold text-xs transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>

        {clearedNotice && (
          <div className="p-3 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Conversation history cleared successfully.</span>
          </div>
        )}
      </div>
    </div>
  );
});

SettingsPage.displayName = 'SettingsPage';
