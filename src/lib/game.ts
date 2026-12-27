import { LESSONS } from './course';
import { DRINKS } from './drinks';
import type { DrinkId, L } from './types';

export type EventKind = 'lesson' | 'threeStar' | 'xp' | 'serve' | 'happy' | 'shot' | 'milk' | 'build' | 'quiz' | 'shift';

export type Save = {
  v: 1;
  xp: number;
  stars: Record<string, number>;
  streak: number;
  bestStreak: number;
  lastPlayed: string | null;
  day: { date: string; counts: Partial<Record<EventKind, number>>; paid: string[]; /** Were shifts open when the day began? Keeps the goal list stable all day. */ shifts: boolean };
  served: number;
  bestShift: number;
  sound: boolean;
  unlockAll: boolean;
};

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Whole days between two local day keys, unaffected by clock changes. */
export const daysBetween = (a: string, b: string) => {
  const n = (k: string) => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  return n(b) - n(a);
};

export const freshSave = (today: string): Save => ({
  v: 1, xp: 0, stars: {}, streak: 0, bestStreak: 0, lastPlayed: null,
  day: { date: today, counts: {}, paid: [], shifts: false }, served: 0, bestShift: 0, sound: true, unlockAll: false,
});

/** Start a new day's counters, and drop the streak if a day was missed. */
export function rollDay(s: Save, today: string): Save {
  const lost = s.lastPlayed !== null && daysBetween(s.lastPlayed, today) > 1;
  if (s.day.date === today && !(lost && s.streak)) return s;
  return {
    ...s,
    streak: lost ? 0 : s.streak,
    day: s.day.date === today ? s.day : { date: today, counts: {}, paid: [], shifts: shiftOpen(s) },
  };
}

export const isUnlocked = (s: Save, id: string) => {
  const i = LESSONS.findIndex((l) => l.id === id);
  return s.unlockAll || i === 0 || (i > 0 && s.stars[LESSONS[i - 1].id] > 0);
};
export const nextLesson = (s: Save) => LESSONS.find((l) => !s.stars[l.id]);
export const SHIFT_NEEDS = 'shot';
export const shiftOpen = (s: Save) => s.unlockAll || s.stars[SHIFT_NEEDS] > 0;
export const knownDrinks = (s: Save) =>
  (Object.keys(DRINKS) as DrinkId[]).filter((d) => s.unlockAll || s.stars[DRINKS[d].lesson] > 0);

export type Goal = { id: string; kind: EventKind; n: number; text: L; shift?: boolean };
export const GOAL_XP = 15;
export const ALL_GOALS_XP = 30;

const POOL: Goal[] = [
  { id: 'l1', kind: 'lesson', n: 1, text: { en: 'Finish a lesson', tr: 'Bir ders bitir' } },
  { id: 'l2', kind: 'lesson', n: 2, text: { en: 'Finish 2 lessons', tr: '2 ders bitir' } },
  { id: 's3', kind: 'threeStar', n: 1, text: { en: 'Get 3 stars in a lesson', tr: 'Bir dersten 3 yıldız al' } },
  { id: 'x50', kind: 'xp', n: 50, text: { en: 'Earn 50 XP', tr: '50 XP kazan' } },
  { id: 'q4', kind: 'quiz', n: 4, text: { en: 'Answer 4 questions right', tr: '4 soruyu doğru cevapla' } },
  { id: 'sh2', kind: 'shot', n: 2, shift: true, text: { en: 'Pull 2 perfect shots', tr: '2 kusursuz shot çek' } },
  { id: 'c3', kind: 'serve', n: 3, shift: true, text: { en: 'Make coffee for 3 friends', tr: '3 arkadaşına kahve yap' } },
  { id: 'h2', kind: 'happy', n: 2, shift: true, text: { en: 'Make 2 friends very happy', tr: '2 arkadaşını çok mutlu et' } },
  { id: 'sf', kind: 'shift', n: 1, shift: true, text: { en: 'Host a coffee hour', tr: 'Bir kahve saati yap' } },
];

/** Three goals, one of each kind, fixed for the day. Shift goals only appear once shifts are open. */
export function goalsFor(date: string, open: boolean): Goal[] {
  let h = 2166136261;
  for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const pool = POOL.filter((g) => open || !g.shift);
  const out: Goal[] = [];
  while (out.length < 3) {
    h = (Math.imul(h ^ (h >>> 15), 2246822519) + 1) >>> 0;
    const g = pool[h % pool.length];
    if (!out.some((o) => o.kind === g.kind)) out.push(g);
  }
  return out;
}

export type Gain = { kind: EventKind; n: number };

/** Apply one play session: counts, XP, streak and any daily goals it finished. */
export function applyGains(s0: Save, gains: Gain[], today: string, playedThrough: boolean): { save: Save; goals: Goal[] } {
  let s = rollDay(s0, today);
  const goals = goalsToday(s);
  const counts = { ...s.day.counts };
  let xp = 0;
  for (const g of gains) {
    counts[g.kind] = (counts[g.kind] ?? 0) + g.n;
    if (g.kind === 'xp') xp += g.n;
  }
  const paid = [...s.day.paid];
  const done = goals.filter((g) => !paid.includes(g.id) && (counts[g.kind] ?? 0) >= g.n);
  done.forEach((g) => paid.push(g.id));
  xp += done.length * GOAL_XP;
  if (goals.every((g) => paid.includes(g.id)) && !paid.includes('all')) { paid.push('all'); xp += ALL_GOALS_XP; }
  let { streak, lastPlayed } = s;
  if (playedThrough && lastPlayed !== today) {
    streak = lastPlayed && daysBetween(lastPlayed, today) === 1 ? streak + 1 : 1;
    lastPlayed = today;
  }
  s = { ...s, xp: s.xp + xp, streak, lastPlayed, bestStreak: Math.max(s.bestStreak, streak), day: { ...s.day, counts, paid } };
  return { save: s, goals: done };
}

export const goalsToday = (s: Save) => goalsFor(s.day.date, s.day.shifts);

export const starsFor = (avg: number) => (avg >= 0.9 ? 3 : avg >= 0.65 ? 2 : 1);

export const RANKS: { xp: number; name: L }[] = [
  { xp: 0, name: { en: 'Trainee', tr: 'Çırak' } },
  { xp: 100, name: { en: 'Home brewer', tr: 'Ev baristası' } },
  { xp: 250, name: { en: 'Barista', tr: 'Barista' } },
  { xp: 500, name: { en: 'Senior barista', tr: 'Kıdemli barista' } },
  { xp: 900, name: { en: 'Head barista', tr: 'Baş barista' } },
  { xp: 1500, name: { en: 'Coffee master', tr: 'Kahve ustası' } },
];
export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1];
  return { i, name: RANKS[i].name, next, p: next ? (xp - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1 };
}
