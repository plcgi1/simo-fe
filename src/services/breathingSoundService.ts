import type { BreathingPhase } from '../types/breathing';

const PHASE_FREQUENCIES: Record<BreathingPhase, number> = {
  inhale: 285,
  holdIn: 396,
  exhale: 174,
  holdOut: 136.1,
};

const GAIN = 0.15;
const ATTACK = 0.05;
const SUSTAIN = 0.15;
const RELEASE = 0.1;
const BEEP_DURATION = ATTACK + SUSTAIN + RELEASE;

function createBreathingSoundService() {
  let audioContext: AudioContext | null = null;

  function init(): void {
    try {
      if (!audioContext) {
        audioContext = new AudioContext();
      }
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
    } catch (e) {
      console.warn('Audio not available:', e);
      audioContext = null;
    }
  }

  function playPhase(phase: BreathingPhase): void {
    if (!audioContext) return;

    const frequency = PHASE_FREQUENCIES[phase];
    const now = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);

    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(GAIN, now + ATTACK);
    gain.gain.setValueAtTime(GAIN, now + ATTACK + SUSTAIN);
    gain.gain.linearRampToValueAtTime(0, now + BEEP_DURATION);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + BEEP_DURATION + 0.05);
  }

  function pause(): void {
    if (audioContext && audioContext.state === 'running') {
      audioContext.suspend();
    }
  }

  function resume(): void {
    if (audioContext && audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  function dispose(): void {
    if (audioContext) {
      audioContext.close();
      audioContext = null;
    }
  }

  return {
    init,
    playPhase,
    pause,
    resume,
    dispose,
  };
}

export const breathingSoundService = createBreathingSoundService();
