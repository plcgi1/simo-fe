export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomChoice<T>(choices: T[]): T {
  return choices[Math.floor(Math.random() * choices.length)];
}
