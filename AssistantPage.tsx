export type AssistantState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'executing'
  | 'speaking'
  | 'complete';

export type ActionType =
  | 'create_reminder'
  | 'get_current_time'
  | 'start_timer'
  | 'create_note'
  | 'calculate'
  | 'search_web'
  | 'get_weather'
  | 'general_response';

export interface ActionPayload {
  type: ActionType;
  title: string;
  status: 'pending' | 'success' | 'failed' | 'requires_confirmation';
  data: Record<string, any>;
  timestamp: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  action?: ActionPayload;
}

export interface Conversation {
  id: string;
  title: string;
  date: string;
  updatedAt: string;
  messages: Message[];
  messageCount: number;
}

export interface VoiceSettings {
  voiceURI: string;
  speechRate: number;
  pitch: number;
  volume: number;
  autoSpeak: boolean;
  wakeWordEnabled: boolean;
}

export interface AssistantSettings {
  name: string;
  persona: 'concise' | 'friendly' | 'professional' | 'technical';
  language: string;
}

export interface SystemStatus {
  speechRecognition: 'online' | 'degraded' | 'offline';
  aiEngine: 'online' | 'demo';
  functionCalling: 'ready' | 'busy' | 'disabled';
  textToSpeech: 'online' | 'disabled';
}

export interface AnalyticsData {
  totalRequests: number;
  successfulActions: number;
  avgResponseTimeMs: number;
  activeSessions: number;
  weeklyRequests: { day: string; count: number }[];
  actionBreakdown: { name: string; count: number; percentage: number }[];
}
