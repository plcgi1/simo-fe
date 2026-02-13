import type { BreathingPhase } from '../types/breathing';

const PHASE_FREQUENCIES: Record<BreathingPhase, number> = {
  inhale: 285,
  holdIn: 396,
  exhale: 184,
  holdOut: 136.1,
};

const PHASE_GAINS: Record<BreathingPhase, number> = {
  inhale: 0.35,
  holdIn: 0.55,
  exhale: 0.85,
  holdOut: 0.95,
};
const ATTACK = 0.05;
const SUSTAIN = 0.15;
const RELEASE = 0.1;
const BEEP_DURATION = ATTACK + SUSTAIN + RELEASE;

// Silent WAV: 1 second of silence, 1 channel, 8000Hz, 8bit
const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAABCxAgAEABAAZGF0YQAAAAA=';

function createBreathingSoundService() {
  let audioContext: AudioContext | null = null;
  let keepaliveAudio: HTMLAudioElement | null = null;
  let scheduledNodes: OscillatorNode[] = [];

  function init(): void {
    try {
      if (!audioContext) {
        audioContext = new AudioContext();
      }
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      startKeepalive();
    } catch (e) {
      console.warn('Audio not available:', e);
      audioContext = null;
    }
  }

  function startKeepalive(): void {
    if (keepaliveAudio) return;
    keepaliveAudio = new Audio(SILENT_WAV);
    keepaliveAudio.loop = true;
    keepaliveAudio.volume = 0.01;
    keepaliveAudio.play().catch(() => {});
  }

  function stopKeepalive(): void {
    if (keepaliveAudio) {
      keepaliveAudio.pause();
      keepaliveAudio.src = '';
      keepaliveAudio = null;
    }
  }

  function playPhase(phase: BreathingPhase): void {
    if (!audioContext) return;
    scheduleBeepAt(audioContext.currentTime, phase);
  }

  function scheduleBeepAt(time: number, phase: BreathingPhase): void {
    if (!audioContext) return;

    const frequency = PHASE_FREQUENCIES[phase];

    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);

    const phaseGain = PHASE_GAINS[phase];
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(phaseGain, time + ATTACK);
    gain.gain.setValueAtTime(phaseGain, time + ATTACK + SUSTAIN);
    gain.gain.linearRampToValueAtTime(0, time + BEEP_DURATION);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(time);
    oscillator.stop(time + BEEP_DURATION + 0.05);

    scheduledNodes.push(oscillator);
    oscillator.onended = () => {
      scheduledNodes = scheduledNodes.filter((n) => n !== oscillator);
      oscillator.disconnect();
      gain.disconnect();
    };
  }

  /**
   * Pre-schedule all beeps for the entire session.
   * Web Audio scheduler runs independently of JS main thread,
   * so beeps will fire even when the screen is off.
   */
  function scheduleAllBeeps(
    phases: BreathingPhase[],
    getDuration: (phase: BreathingPhase) => number,
    startRound: number,
    totalRounds: number,
  ): void {
    if (!audioContext) return;

    let t = audioContext.currentTime;
    for (let round = startRound; round < totalRounds; round++) {
      for (const phase of phases) {
        const duration = getDuration(phase);
        if (duration > 0) {
          scheduleBeepAt(t, phase);
          t += duration;
        }
      }
    }
  }

  /** Cancel all pre-scheduled beeps (on pause/stop/reset) */
  function cancelScheduled(): void {
    for (const osc of scheduledNodes) {
      try {
        osc.stop();
        osc.disconnect();
      } catch (_) { /* already stopped */ }
    }
    scheduledNodes = [];
  }

  function getAudioTime(): number {
    return audioContext?.currentTime ?? 0;
  }

  function pause(): void {
    // Don't stop keepalive — it must stay active to prevent OS from killing the process
  }

  function resume(): void {
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  function dispose(): void {
    cancelScheduled();
    stopKeepalive();
    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
  }

  return {
    init,
    playPhase,
    scheduleAllBeeps,
    cancelScheduled,
    getAudioTime,
    pause,
    resume,
    dispose,
  };
}

export const breathingSoundService = createBreathingSoundService();
