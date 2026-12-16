// World units are metres. X is positive toward the spectator's right.
export const WIDTH = 9.1;
export const HEIGHT = WIDTH * 9 / 16;
export const GROUND = .66;
export const CONTACT = .46;
export const NET = .535;
export const END = 1.36;
export const RADIUS = .125;
// Keep the original quiz pace. Only retime the flight, preserving the authored
// GLB poses, palm contact and subsequent recovery in clip seconds.
export const RESULT_MS = 280;
export const BOX_DELAY_MS = 900;
export function clipTime(elapsedMs: number, goal: boolean) {
  const hit = goal ? NET : CONTACT;
  return elapsedMs < RESULT_MS ? hit * elapsedMs / RESULT_MS : hit + (elapsedMs - RESULT_MS) / 1000;
}
export type Save = 'Save_Center' | `Save_${'' | 'High_' | 'Low_'}${'Left' | 'Right'}`;
export type Target = { x: number; y: number; save: Save };
export type Shot = { target: Target; goal: boolean; start: number };
export type Phase = 'IDLE' | 'PREPARE' | 'DIVE' | 'SAVE' | 'MISS' | 'RECOVERY';

export function targetFor(x: number, y: number): Target {
  const side = x < 0 ? 'Left' : 'Right';
  const height = y > 1.7 ? 'High_' : y < .85 ? 'Low_' : '';
  return { x, y, save: Math.abs(x) < .45 ? 'Save_Center' : `Save_${height}${side}` };
}

// Authored lanes match the glove centres at the contact frame of each clip.
export function lanes(count: number): Target[] {
  const pairs = Math.floor(count / 2);
  const targets: Target[] = [];
  for (let i = 0; i < count; i++) {
    const side = Math.sign(i - (count - 1) / 2);
    if (side === 0) targets.push(targetFor(0, 2.19));
    else if (pairs === 1) targets.push(targetFor(side * 2.11, 1.47));
    else {
      const rank = Math.min(i, count - 1 - i);
      const t = rank / (pairs - 1);
      targets.push(targetFor(side * (2.03 + .16 * t), 1.86 - 1.37 * t));
    }
  }
  return targets;
}
export const screenX = (x: number) => (x / WIDTH + .5) * 100;
export const screenY = (y: number) => (GROUND - y / HEIGHT) * 100;
export function phaseAt(t: number, goal: boolean, center: boolean): Phase {
  if (t < 0 || t >= END) return 'IDLE';
  if (t < .105) return 'PREPARE';
  if (t < (goal ? NET : CONTACT)) return 'DIVE';
  if (t < (center && !goal ? .925 : .73)) return goal ? 'MISS' : 'SAVE';
  return 'RECOVERY';
}
