export function now(): number {
  return performance.now();
}

export function reactionTime(onsetTime: number, responseTime: number): number {
  return Math.round((responseTime - onsetTime) * 100) / 100;
}

export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
