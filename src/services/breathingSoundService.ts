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

/** Generate a 1-second silent WAV as a blob URL (8000Hz, mono, 8-bit) */
function createSilentWavUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate; // 1 second
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);
  // RIFF header
  view.setUint32(0, 0x52494646, false);  // "RIFF"
  view.setUint32(4, 36 + numSamples, true);
  view.setUint32(8, 0x57415645, false);  // "WAVE"
  // fmt chunk
  view.setUint32(12, 0x666D7420, false); // "fmt "
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);           // PCM
  view.setUint16(22, 1, true);           // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);   // byte rate
  view.setUint16(32, 1, true);           // block align
  view.setUint16(34, 8, true);           // 8-bit
  // data chunk
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, numSamples, true);
  // Fill with silence (128 = zero for unsigned 8-bit PCM)
  new Uint8Array(buffer, 44).fill(128);
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

const SILENT_WAV_URL = createSilentWavUrl();

function createBreathingSoundService() {
  let audioContext: AudioContext | null = null;
  let keepaliveAudio: HTMLAudioElement | null = null;
  let scheduledNodes: { osc: OscillatorNode; gain: GainNode }[] = [];

  function init(): void {
    try {
      if (!audioContext || audioContext.state === 'closed') {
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
    if (keepaliveAudio) {
      keepaliveAudio.play().catch(() => {});
      return;
    }
    keepaliveAudio = new Audio(SILENT_WAV_URL);
    keepaliveAudio.loop = true;
    keepaliveAudio.volume = 0.01;
    keepaliveAudio.play().catch(() => {});
  }

  function stopKeepalive(): void {
    if (keepaliveAudio) {
      keepaliveAudio.pause();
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

    const entry = { osc: oscillator, gain };
    scheduledNodes.push(entry);
    oscillator.onended = () => {
      scheduledNodes = scheduledNodes.filter((n) => n !== entry);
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
    for (const { osc, gain } of scheduledNodes) {
      try {
        osc.onended = null;
        osc.stop();
        osc.disconnect();
        gain.disconnect();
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

  /** Light cleanup between practices — reuses AudioContext */
  function dispose(): void {
    cancelScheduled();
    stopKeepalive();
    if (audioContext && audioContext.state === 'running') {
      audioContext.suspend();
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
