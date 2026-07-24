export interface SpeechRecognitionHandlers {
  onStart?: () => void;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
  onAudioLevel?: (level: number) => void;
}

export class SpeechRecognitionService {
  private recognition: any = null;
  private isListening = false;
  private audioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private animFrameId: number | null = null;

  constructor() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    }
  }

  public isSupported(): boolean {
    return !!this.recognition;
  }

  public start(handlers: SpeechRecognitionHandlers) {
    if (!this.recognition) {
      handlers.onError?.('Speech recognition is not supported in this browser. Please use Chrome or another supported browser.');
      return;
    }

    if (this.isListening) {
      this.stop();
    }

    this.recognition.onstart = () => {
      this.isListening = true;
      handlers.onStart?.();
      this.startAudioAnalyzer(handlers.onAudioLevel);
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        handlers.onResult?.(finalTranscript, true);
      } else if (interimTranscript) {
        handlers.onResult?.(interimTranscript, false);
      }
    };

    this.recognition.onerror = (event: any) => {
      this.stopAudioAnalyzer();
      this.isListening = false;
      let msg = 'Speech recognition error occurred.';
      if (event.error === 'not-allowed') {
        msg = 'Microphone permission was denied. Please allow microphone access in your browser.';
      } else if (event.error === 'no-speech') {
        msg = 'No speech was detected. Please try again.';
      } else if (event.error === 'audio-capture') {
        msg = 'No microphone was found on your device.';
      }
      handlers.onError?.(msg);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.stopAudioAnalyzer();
      handlers.onEnd?.();
    };

    try {
      this.recognition.start();
    } catch (err: any) {
      handlers.onError?.('Failed to start speech recognition: ' + err.message);
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
    this.isListening = false;
    this.stopAudioAnalyzer();
  }

  private async startAudioAnalyzer(onLevel?: (level: number) => void) {
    if (!onLevel || !navigator.mediaDevices?.getUserMedia) return;

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioCtx.createMediaStreamSource(this.mediaStream);
      const analyser = this.audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const analyze = () => {
        if (!this.isListening) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(1, avg / 128);
        onLevel(normalized);
        this.animFrameId = requestAnimationFrame(analyze);
      };

      analyze();
    } catch (e) {
      // Audio level visualizer fallback
    }
  }

  private stopAudioAnalyzer() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}

export const speechRecService = new SpeechRecognitionService();
