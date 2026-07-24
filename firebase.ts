import { VoiceSettings } from '../types';

export class SpeechSynthesisService {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  public isSupported(): boolean {
    return !!this.synth;
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (!this.voices.length && this.synth) {
      this.loadVoices();
    }
    return this.voices;
  }

  private loadVoices() {
    if (this.synth) {
      this.voices = this.synth.getVoices();
    }
  }

  public speak(
    text: string,
    settings?: Partial<VoiceSettings>,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ) {
    if (!this.synth) {
      onError?.('Text-to-speech is not supported on this browser.');
      return;
    }

    this.stop(); // Cancel any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);

    if (settings) {
      if (settings.speechRate) utterance.rate = settings.speechRate;
      if (settings.pitch) utterance.pitch = settings.pitch;
      if (settings.volume !== undefined) utterance.volume = settings.volume;

      if (settings.voiceURI) {
        const selectedVoice = this.voices.find(v => v.voiceURI === settings.voiceURI);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }
    }

    if (!utterance.voice && this.voices.length > 0) {
      // Prefer modern natural English voices if available
      const preferred =
        this.voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha'))) ||
        this.voices.find(v => v.lang.startsWith('en')) ||
        this.voices[0];
      if (preferred) utterance.voice = preferred;
    }

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      onEnd?.();
    };

    utterance.onerror = (e) => {
      onEnd?.();
      onError?.(e);
    };

    this.synth.speak(utterance);
  }

  public pause() {
    if (this.synth && this.synth.speaking) {
      this.synth.pause();
    }
  }

  public resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  public isSpeaking(): boolean {
    return !!this.synth && this.synth.speaking;
  }
}

export const ttsService = new SpeechSynthesisService();
