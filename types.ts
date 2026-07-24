import React, { useState, useEffect, lazy, Suspense, useCallback } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { RippleGrid } from './components/RippleGrid';
import { Conversation, VoiceSettings, AssistantSettings } from './types';
import { Menu, X, Loader2 } from 'lucide-react';

const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage').then(m => ({ default: m.AssistantPage })));
const HistoryPage = lazy(() => import('./pages/HistoryPage').then(m => ({ default: m.HistoryPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const StudioPage = lazy(() => import('./pages/StudioPage').then(m => ({ default: m.StudioPage })));

const INITIAL_CONVERSATION: Conversation = {
  id: 'session-1',
  title: 'Study Reminder & Timer Session',
  date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
  updatedAt: new Date().toISOString(),
  messageCount: 2,
  messages: [
    {
      id: 'm1',
      sender: 'user',
      text: 'Set a reminder for me to study at 7 PM.',
      timestamp: '7:00 PM'
    },
    {
      id: 'm2',
      sender: 'assistant',
      text: "Sure! I've set a reminder for you to study at 7 PM.",
      timestamp: '7:00 PM',
      action: {
        type: 'create_reminder',
        title: 'Reminder Created',
        status: 'success',
        timestamp: '7:00 PM',
        data: {
          task: 'Study for assessment',
          time: '7:00 PM Today'
        }
      }
    }
  ]
};

function PageLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full text-slate-400 gap-3">
      <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Loading View...</p>
    </div>
  );
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>('/');
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem('voxai_conversations') || localStorage.getItem('nexa_conversations');
      return saved ? JSON.parse(saved) : [INITIAL_CONVERSATION];
    } catch {
      return [INITIAL_CONVERSATION];
    }
  });
  const [activeConvId, setActiveConvId] = useState<string>('session-1');
  const [initialCommand, setInitialCommand] = useState<string | undefined>(undefined);
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState(false);

  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    voiceURI: '',
    speechRate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    autoSpeak: true,
    wakeWordEnabled: false
  });

  const [assistantSettings, setAssistantSettings] = useState<AssistantSettings>({
    name: 'VoxAI',
    persona: 'concise',
    language: 'en-US'
  });

  // Save conversations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voxai_conversations', JSON.stringify(conversations));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }, [conversations]);

  // Global Keyboard Event Listener for Ctrl+Space Quick Voice Toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === 'Space' || e.key === ' ')) {
        e.preventDefault();
        if (currentRoute !== '/assistant') {
          setCurrentRoute('/assistant');
        }
        window.dispatchEvent(new CustomEvent('voxai-toggle-mic'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentRoute]);

  const activeConversation =
    conversations.find(c => c.id === activeConvId) || conversations[0] || INITIAL_CONVERSATION;

  const handleUpdateConversation = useCallback((updated: Conversation) => {
    setConversations(prev =>
      prev.map(c => (c.id === updated.id ? updated : c))
    );
  }, []);

  const handleNewConversation = useCallback(() => {
    const newConv: Conversation = {
      id: `session-${Date.now()}`,
      title: `Voice Session ${conversations.length + 1}`,
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      updatedAt: new Date().toISOString(),
      messages: [],
      messageCount: 0
    };
    setConversations(prev => [newConv, ...prev]);
    setActiveConvId(newConv.id);
  }, [conversations.length]);

  const handleDeleteConversation = useCallback((id: string) => {
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (activeConvId === id && filtered.length > 0) {
        setActiveConvId(filtered[0].id);
      }
      return filtered;
    });
  }, [activeConvId]);

  const handleRenameConversation = useCallback((id: string, newTitle: string) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, title: newTitle } : c))
    );
  }, []);

  const handleClearHistory = useCallback(() => {
    setConversations([]);
    handleNewConversation();
  }, [handleNewConversation]);

  const handleStartTalking = useCallback((cmd?: string) => {
    if (cmd) setInitialCommand(cmd);
    setCurrentRoute('/assistant');
  }, []);

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      {/* 1. Dark Base Background */}
      <div className="fixed inset-0 bg-slate-950 z-0 pointer-events-none" />

      {/* 2. Global Animated RippleGrid Background */}
      <RippleGrid
        enableRainbow={false}
        gridColor="#4F46E5"
        rippleIntensity={0.05}
        gridSize={10}
        gridThickness={15}
        fadeDistance={1.5}
        vignetteStrength={2}
        glowIntensity={0.15}
        opacity={0.35}
        gridRotation={0}
        mouseInteraction={true}
        mouseInteractionRadius={1.2}
      />

      {/* 3. Dark Transparent Gradient Overlay */}
      <div className="fixed inset-0 bg-radial from-transparent via-slate-950/60 to-slate-950/90 pointer-events-none z-2" />

      {/* 4. Application UI */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          currentRoute={currentRoute}
          onNavigate={setCurrentRoute}
        />

        {/* Mobile Sidebar Drawer Toggle */}
        {currentRoute !== '/' && (
          <div className="lg:hidden fixed bottom-4 right-4 z-50">
            <button
              onClick={() => setIsSidebarMobileOpen(!isSidebarMobileOpen)}
              className="p-3 rounded-2xl bg-indigo-600 text-white shadow-2xl shadow-indigo-600/50 flex items-center justify-center border border-indigo-400/30 cursor-pointer"
            >
              {isSidebarMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        )}

        {/* View Layout Router with Suspense Lazy Loading */}
        <Suspense fallback={<PageLoadingFallback />}>
          {currentRoute === '/' ? (
            <LandingPage onStartTalking={handleStartTalking} />
          ) : (
            <div className="flex-1 flex overflow-hidden">
              <Sidebar
                currentRoute={currentRoute}
                onNavigate={setCurrentRoute}
                conversations={conversations}
                activeConversationId={activeConvId}
                onSelectConversation={setActiveConvId}
                onNewConversation={handleNewConversation}
                onDeleteConversation={handleDeleteConversation}
                isOpenMobile={isSidebarMobileOpen}
                onCloseMobile={() => setIsSidebarMobileOpen(false)}
              />

              <main className="flex-1 overflow-y-auto w-full">
                {currentRoute === '/assistant' && (
                  <AssistantPage
                    conversation={activeConversation}
                    onUpdateConversation={handleUpdateConversation}
                    voiceSettings={voiceSettings}
                    onUpdateVoiceSettings={setVoiceSettings}
                    initialCommand={initialCommand}
                  />
                )}

                {currentRoute === '/history' && (
                  <HistoryPage
                    conversations={conversations}
                    onSelectConversation={setActiveConvId}
                    onNewConversation={handleNewConversation}
                    onDeleteConversation={handleDeleteConversation}
                    onRenameConversation={handleRenameConversation}
                    onNavigate={setCurrentRoute}
                  />
                )}

                {currentRoute === '/studio' && <StudioPage />}

                {currentRoute === '/dashboard' && <DashboardPage />}

                {currentRoute === '/settings' && (
                  <SettingsPage
                    voiceSettings={voiceSettings}
                    onUpdateVoiceSettings={setVoiceSettings}
                    assistantSettings={assistantSettings}
                    onUpdateAssistantSettings={setAssistantSettings}
                    onClearHistory={handleClearHistory}
                  />
                )}
              </main>
            </div>
          )}
        </Suspense>
      </div>
    </div>
  );
}
