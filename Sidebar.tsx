import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Video,
  Music,
  Search,
  MapPin,
  BrainCircuit,
  MessageSquare,
  Upload,
  Play,
  Pause,
  Download,
  Mic,
  Send,
  UserCheck,
  LogIn,
  LogOut,
  Sliders,
  Radio,
  FileAudio,
  FileVideo,
  CheckCircle2,
  RefreshCw,
  Zap,
  Globe
} from 'lucide-react';
import { signInWithGoogle, logoutUser, auth, onAuthStateChanged, User, db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy } from 'firebase/firestore';

export const StudioPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'music' | 'multimodal' | 'chat'>('image');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Image Generation State
  const [imagePrompt, setImagePrompt] = useState('A futuristic glowing cyberpunk neon city with flying cars at twilight');
  const [imageAspectRatio, setImageAspectRatio] = useState<string>('16:9');
  const [imageResolution, setImageResolution] = useState<string>('2K');
  const [imageQuality, setImageQuality] = useState<'flash' | 'pro'>('pro');
  const [inputImageFile, setInputImageFile] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Video Generation State (Veo 3)
  const [videoPrompt, setVideoPrompt] = useState('Cinematic ocean waves crashing against futuristic neon cliffs at sunset');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  // Music Generation State (Lyria 3)
  const [musicPrompt, setMusicPrompt] = useState('Uplifting synthwave chill beat with ambient saxophone and soft rain');
  const [musicDuration, setMusicDuration] = useState<'30s clip' | 'full track'>('30s clip');
  const [generatingMusic, setGeneratingMusic] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Multimodal Media Analysis State
  const [mediaFileBase64, setMediaFileBase64] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio'>('image');
  const [analysisPrompt, setAnalysisPrompt] = useState('Analyze this media and summarize key details, mood, and objects.');
  const [analyzingMedia, setAnalyzingMedia] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  // Multi-Turn Chat & Thinking Mode State
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; model?: string }>>([
    { role: 'assistant', text: 'Hello! I am VoxAI Studio Assistant. How can I help you explore multimodal AI capabilities today?', model: 'gemini-3.5-flash' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [useSearchGrounding, setUseSearchGrounding] = useState(true);
  const [useMapsGrounding, setUseMapsGrounding] = useState(false);
  const [useThinkingMode, setUseThinkingMode] = useState(false);
  const [selectedChatModel, setSelectedChatModel] = useState<'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite'>('gemini-3.5-flash');
  const [sendingChat, setSendingChat] = useState(false);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, u => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Image Generation Handler
  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setGeneratingImage(true);
    try {
      const res = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          aspectRatio: imageAspectRatio,
          resolution: imageResolution,
          quality: imageQuality,
          inputImage: inputImageFile
        })
      });
      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);

        // Save to Firestore if user logged in
        if (user) {
          await addDoc(collection(db, 'generatedMedia'), {
            userId: user.uid,
            type: 'image',
            prompt: imagePrompt,
            url: data.imageUrl,
            createdAt: new Date().toISOString()
          });
        }
      }
    } catch (err) {
      console.error('Image Generation Error:', err);
    } finally {
      setGeneratingImage(false);
    }
  };

  // Veo Video Generation Handler
  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) return;
    setGeneratingVideo(true);
    try {
      const res = await fetch('/api/generate/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt,
          aspectRatio: videoAspectRatio,
          photoBase64: inputImageFile
        })
      });
      const data = await res.json();
      if (data.videoUrl) {
        setGeneratedVideoUrl(data.videoUrl);

        if (user) {
          await addDoc(collection(db, 'generatedMedia'), {
            userId: user.uid,
            type: 'video',
            prompt: videoPrompt,
            url: data.videoUrl,
            createdAt: new Date().toISOString()
          });
        }
      }
    } catch (err) {
      console.error('Video Generation Error:', err);
    } finally {
      setGeneratingVideo(false);
    }
  };

  // Lyria 3 Music Generation Handler
  const handleGenerateMusic = async () => {
    if (!musicPrompt.trim()) return;
    setGeneratingMusic(true);
    try {
      const res = await fetch('/api/generate/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: musicPrompt,
          duration: musicDuration
        })
      });
      const data = await res.json();
      if (data.audioUrl) {
        setGeneratedAudioUrl(data.audioUrl);

        if (user) {
          await addDoc(collection(db, 'generatedMedia'), {
            userId: user.uid,
            type: 'music',
            prompt: musicPrompt,
            url: data.audioUrl,
            createdAt: new Date().toISOString()
          });
        }
      }
    } catch (err) {
      console.error('Music Generation Error:', err);
    } finally {
      setGeneratingMusic(false);
    }
  };

  // Multimodal Analysis Handler
  const handleAnalyzeMedia = async () => {
    if (!mediaFileBase64 && !analysisPrompt) return;
    setAnalyzingMedia(true);
    try {
      const res = await fetch('/api/analyze/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaType,
          base64Data: mediaFileBase64,
          prompt: analysisPrompt
        })
      });
      const data = await res.json();
      setAnalysisResult(data.analysis || 'Analysis complete.');
    } catch (err) {
      console.error('Media Analysis Error:', err);
    } finally {
      setAnalyzingMedia(false);
    }
  };

  // Multi-Turn Chat Handler
  const handleSendChat = async () => {
    if (!chatInput.trim() || sendingChat) return;
    const userMsg = chatInput.trim();
    setChatInput('');

    const newMsgs = [...chatMessages, { role: 'user' as const, text: userMsg }];
    setChatMessages(newMsgs);
    setSendingChat(true);

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMsgs,
          model: selectedChatModel,
          useSearch: useSearchGrounding,
          useMaps: useMapsGrounding,
          useThinking: useThinkingMode
        })
      });
      const data = await res.json();
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || 'No response generated.',
          model: data.model || selectedChatModel
        }
      ]);
    } catch (err) {
      console.error('Chat Error:', err);
    } finally {
      setSendingChat(false);
    }
  };

  // File Upload Helper
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'inputImage' | 'multimodal') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (target === 'inputImage') {
        setInputImageFile(result);
      } else {
        setMediaFileBase64(result);
        if (file.type.startsWith('video/')) setMediaType('video');
        else if (file.type.startsWith('audio/')) setMediaType('audio');
        else setMediaType('image');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Studio Header & Auth Bar */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                VoxAI Generative Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Image Studio, Veo 3 Video, Lyria 3 Music, Grounding & Gemini Thinking
              </p>
            </div>
          </div>
        </div>

        {/* Firebase Authentication Component */}
        <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2.5 rounded-2xl border border-slate-800">
          {authLoading ? (
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Checking Auth...</span>
            </div>
          ) : user ? (
            <div className="flex items-center gap-3">
              <img
                src={user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={user.displayName || 'User'}
                className="w-8 h-8 rounded-full border border-cyan-500/50 object-cover"
              />
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-slate-200">{user.displayName || 'Google User'}</p>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                  <UserCheck className="w-3 h-3" /> Firestore Synced
                </p>
              </div>
              <button
                onClick={logoutUser}
                className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Google Sign-In</span>
            </button>
          )}
        </div>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-800">
        {[
          { id: 'image', label: 'Image Creation & Edit', icon: ImageIcon },
          { id: 'video', label: 'Veo 3 Video Gen', icon: Video },
          { id: 'music', label: 'Lyria 3 Music', icon: Music },
          { id: 'multimodal', label: 'Multimodal Analysis', icon: Search },
          { id: 'chat', label: 'Grounding & Thinking Chat', icon: MessageSquare }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-500/50'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-300' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Image Studio */}
      {activeTab === 'image' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-cyan-400" />
                <span>Image Studio Controls</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800 text-[10px] text-cyan-300 font-mono">
                {imageQuality === 'pro' ? 'gemini-3-pro-image' : 'gemini-3.1-flash-image'}
              </span>
            </div>

            {/* Quality & Model Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Model Quality</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setImageQuality('pro')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    imageQuality === 'pro'
                      ? 'bg-indigo-950 border-indigo-500 text-cyan-300 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Studio Quality Pro
                </button>
                <button
                  type="button"
                  onClick={() => setImageQuality('flash')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    imageQuality === 'flash'
                      ? 'bg-indigo-950 border-indigo-500 text-cyan-300 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" /> High-Speed Flash
                </button>
              </div>
            </div>

            {/* Prompt Input */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Text Prompt</label>
              <textarea
                value={imagePrompt}
                onChange={e => setImagePrompt(e.target.value)}
                rows={3}
                placeholder="Describe image to generate..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {/* Aspect Ratio Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Aspect Ratio</label>
              <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                {['1:1', '16:9', '9:16', '4:3', '3:4', '2:3', '3:2', '21:9'].map(ratio => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setImageAspectRatio(ratio)}
                    className={`py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                      imageAspectRatio === ratio
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Image Resolution Size</label>
              <div className="grid grid-cols-3 gap-2">
                {['1K', '2K', '4K'].map(res => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setImageResolution(res)}
                    className={`py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      imageResolution === res
                        ? 'bg-blue-950 border-blue-500 text-blue-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {res} Quality
                  </button>
                ))}
              </div>
            </div>

            {/* Image-to-Image / Photo Editing Upload */}
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Optional Reference / Source Photo</label>
              <label className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-slate-700 bg-slate-950 hover:bg-slate-900/80 cursor-pointer text-xs text-slate-400 transition-all">
                <Upload className="w-4 h-4 text-slate-400" />
                <span>{inputImageFile ? 'Photo Attached (Tap to change)' : 'Upload image to edit or transform'}</span>
                <input type="file" accept="image/*" onChange={e => handleFileUpload(e, 'inputImage')} className="hidden" />
              </label>
            </div>

            <button
              onClick={handleGenerateImage}
              disabled={generatingImage || !imagePrompt.trim()}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {generatingImage ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Generating Quality Image...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate High-Quality Image</span>
                </>
              )}
            </button>
          </div>

          {/* Image Display Canvas */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center min-h-[420px] relative">
            {generatedImage ? (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                <img
                  src={generatedImage}
                  alt={imagePrompt}
                  className="max-h-[460px] w-auto rounded-2xl border border-slate-700 shadow-2xl object-contain"
                />
                <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                  <span>Aspect Ratio: <strong>{imageAspectRatio}</strong></span>
                  <span>•</span>
                  <span>Size: <strong>{imageResolution}</strong></span>
                  <a
                    href={generatedImage}
                    download="voxai-generated-image.jpg"
                    className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 flex items-center gap-1 font-semibold transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3 p-8">
                <ImageIcon className="w-16 h-16 text-slate-700 mx-auto animate-pulse" />
                <p className="text-sm font-semibold text-slate-400">Generated preview image will appear here</p>
                <p className="text-xs text-slate-600 max-w-sm">
                  Specify prompts, custom aspect ratios (16:9, 9:16, 21:9), and 4K resolutions.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Veo 3 Video Gen */}
      {activeTab === 'video' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-400" />
                <span>Veo 3 Video Generator</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-800 text-[10px] text-indigo-300 font-mono">
                veo-3.1-fast-generate-preview
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Video Prompt</label>
              <textarea
                value={videoPrompt}
                onChange={e => setVideoPrompt(e.target.value)}
                rows={3}
                placeholder="Describe motion video scene..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Video Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVideoAspectRatio('16:9')}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    videoAspectRatio === '16:9'
                      ? 'bg-indigo-950 border-indigo-500 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  16:9 Landscape
                </button>
                <button
                  type="button"
                  onClick={() => setVideoAspectRatio('9:16')}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    videoAspectRatio === '9:16'
                      ? 'bg-indigo-950 border-indigo-500 text-cyan-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  9:16 Portrait
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Animate Source Image (Optional)</label>
              <label className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-slate-700 bg-slate-950 hover:bg-slate-900/80 cursor-pointer text-xs text-slate-400 transition-all">
                <Upload className="w-4 h-4 text-slate-400" />
                <span>{inputImageFile ? 'Photo Attached for Animation' : 'Upload photo to animate into video'}</span>
                <input type="file" accept="image/*" onChange={e => handleFileUpload(e, 'inputImage')} className="hidden" />
              </label>
            </div>

            <button
              onClick={handleGenerateVideo}
              disabled={generatingVideo || !videoPrompt.trim()}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {generatingVideo ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Veo 3 Processing Video...</span>
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>Generate Veo 3 Video</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center min-h-[420px]">
            {generatedVideoUrl ? (
              <div className="w-full flex flex-col items-center justify-center space-y-3">
                <video
                  src={generatedVideoUrl}
                  controls
                  autoPlay
                  loop
                  className="max-h-[400px] w-auto rounded-2xl border border-slate-700 shadow-2xl"
                />
                <p className="text-xs text-slate-400 font-mono">
                  Veo 3 Video • Aspect Ratio: <strong>{videoAspectRatio}</strong>
                </p>
              </div>
            ) : (
              <div className="text-center space-y-3 p-8">
                <Video className="w-16 h-16 text-slate-700 mx-auto animate-pulse" />
                <p className="text-sm font-semibold text-slate-400">Veo 3 Generated Video output will display here</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Lyria 3 Music */}
      {activeTab === 'music' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Music className="w-5 h-5 text-purple-400" />
                <span>Lyria 3 Music Generation</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-purple-950 border border-purple-800 text-[10px] text-purple-300 font-mono">
                {musicDuration === '30s clip' ? 'lyria-3-clip' : 'lyria-3-pro'}
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Music Prompt & Style</label>
              <textarea
                value={musicPrompt}
                onChange={e => setMusicPrompt(e.target.value)}
                rows={3}
                placeholder="Describe music genre, tempo, mood..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Track Length</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMusicDuration('30s clip')}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    musicDuration === '30s clip'
                      ? 'bg-purple-950 border-purple-500 text-purple-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  30s Audio Clip
                </button>
                <button
                  type="button"
                  onClick={() => setMusicDuration('full track')}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    musicDuration === 'full track'
                      ? 'bg-purple-950 border-purple-500 text-purple-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Full Length Track
                </button>
              </div>
            </div>

            <button
              onClick={handleGenerateMusic}
              disabled={generatingMusic || !musicPrompt.trim()}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {generatingMusic ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Synthesizing Lyria Music...</span>
                </>
              ) : (
                <>
                  <Music className="w-4 h-4" />
                  <span>Generate Lyria 3 Track</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center min-h-[420px]">
            {generatedAudioUrl ? (
              <div className="w-full p-8 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center space-y-6 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 p-1 flex items-center justify-center shadow-2xl shadow-purple-500/40 animate-pulse">
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center">
                    <Music className="w-8 h-8 text-purple-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-white">Lyria 3 Generated Music Track</h3>
                  <p className="text-xs text-slate-400 italic">"{musicPrompt}"</p>
                </div>

                <audio ref={audioRef} src={generatedAudioUrl} controls className="w-full max-w-md" />
              </div>
            ) : (
              <div className="text-center space-y-3 p-8">
                <Music className="w-16 h-16 text-slate-700 mx-auto animate-pulse" />
                <p className="text-sm font-semibold text-slate-400">Generated Lyria track audio player will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Multimodal Analysis */}
      {activeTab === 'multimodal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-cyan-400" />
                <span>Multimodal Analysis</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-[10px] text-cyan-300 font-mono">
                gemini-3.1-pro-preview
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Upload Media File (Image / Video / Audio)</label>
              <label className="flex flex-col items-center justify-center p-6 rounded-2xl border border-dashed border-slate-700 bg-slate-950 hover:bg-slate-900/80 cursor-pointer text-xs text-slate-400 transition-all">
                <Upload className="w-8 h-8 text-cyan-400 mb-2" />
                <span className="font-semibold text-slate-200">
                  {mediaFileBase64 ? 'Media Attached! Tap to change' : 'Select Photo, Video, or Audio to Analyze'}
                </span>
                <span className="text-[10px] text-slate-500 mt-1">Supports JPG, PNG, MP4, MP3, WAV</span>
                <input type="file" accept="image/*,video/*,audio/*" onChange={e => handleFileUpload(e, 'multimodal')} className="hidden" />
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Analysis Query / Prompt</label>
              <input
                type="text"
                value={analysisPrompt}
                onChange={e => setAnalysisPrompt(e.target.value)}
                placeholder="What should Gemini analyze or transcribe?"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={handleAnalyzeMedia}
              disabled={analyzingMedia}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer disabled:opacity-50"
            >
              {analyzingMedia ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Gemini Analyzing Content...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze & Transcribe Media</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-start min-h-[420px]">
            <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Analysis & Transcription Output
            </h3>
            {analysisResult ? (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs leading-relaxed space-y-2">
                <p>{analysisResult}</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-2">
                <Search className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-xs text-slate-500">Upload any photo, video, or audio file to inspect key details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: Grounding & Thinking Chat */}
      {activeTab === 'chat' && (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-cyan-400" />
                <span>Grounding & Gemini Thinking Chat</span>
              </h2>
              <p className="text-xs text-slate-400">
                Multi-turn thread with Search, Maps Grounding & High Thinking Mode
              </p>
            </div>

            {/* Model & Capability Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSearchGrounding}
                  onChange={e => setUseSearchGrounding(e.target.checked)}
                  className="rounded text-cyan-500 focus:ring-0"
                />
                <Globe className="w-3.5 h-3.5 text-blue-400" />
                <span>Search Grounding</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useMapsGrounding}
                  onChange={e => setUseMapsGrounding(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-0"
                />
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Maps Grounding</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs text-amber-300 bg-amber-950/60 px-3 py-1.5 rounded-xl border border-amber-800/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useThinkingMode}
                  onChange={e => setUseThinkingMode(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0"
                />
                <BrainCircuit className="w-3.5 h-3.5 text-amber-400" />
                <span>High Thinking Mode</span>
              </label>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="h-[340px] overflow-y-auto space-y-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="text-[10px] text-cyan-400 font-mono font-bold mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> VoxAI ({msg.model || 'gemini-3.5-flash'})
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input Bar */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendChat()}
              placeholder="Ask VoxAI anything with search, maps, or step-by-step thinking..."
              className="flex-1 px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={handleSendChat}
              disabled={sendingChat || !chatInput.trim()}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
