import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let on = true;
let ctx: AudioContext | null = null;
export const setSoundOn = (v: boolean) => { on = v; };

function note(freq: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.12) {
  if (Platform.OS !== 'web' || !on || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len);
}
const buzz = (f: () => Promise<void>) => { if (Platform.OS !== 'web') f().catch(() => {}); };

export const sfx = {
  tap: () => { note(420, 0, 0.06); buzz(() => Haptics.selectionAsync()); },
  good: () => { [660, 880].forEach((f, i) => note(f, i * 0.09, 0.2)); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  bad: () => { [240, 180].forEach((f, i) => note(f, i * 0.12, 0.22, 'sawtooth', 0.05)); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.3)); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)); },
  bell: () => { [1320, 1760].forEach((f, i) => note(f, i * 0.07, 0.5, 'sine', 0.09)); },
};
