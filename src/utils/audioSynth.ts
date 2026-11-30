export class BroadcastAudioController {
  private ctx: AudioContext | null = null;
  private isSpeaking = false;
  private timerId: number | null = null;

  playBulletin(
    text: string,
    lang: 'ta' | 'en',
    onProgress: (pct: number) => void,
    onComplete: () => void
  ) {
    this.stop();

    // Subtle newsroom chime using Web Audio API
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.06, now + idx * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.38);
        });
      }
    } catch {
      // Ignore Web Audio restriction errors cleanly
    }

    // Attempt SpeechSynthesis narration if available
    let startedSpeech = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
        utterance.rate = 0.96;
        utterance.onend = () => {
          this.stop();
          onProgress(100);
          onComplete();
        };
        utterance.onerror = () => {
          // Fall back to visual timer progress if voice engine unavailable
        };
        window.speechSynthesis.speak(utterance);
        startedSpeech = true;
      } catch {
        startedSpeech = false;
      }
    }

    this.isSpeaking = true;
    let progress = 4;
    const stepMs = 250;
    const stepPct = startedSpeech ? 1.8 : 3.2;

    this.timerId = window.setInterval(() => {
      if (!this.isSpeaking) return;
      progress = Math.min(98, progress + stepPct);
      onProgress(Math.round(progress));
      if (progress >= 98 && !startedSpeech) {
        this.stop();
        onProgress(100);
        onComplete();
      }
    }, stepMs);
  }

  stop() {
    this.isSpeaking = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
  }
}

export const newsAudioController = new BroadcastAudioController();
