import type { DrinkId, Ingredient, L, Result, Tool } from './types';

export const INGREDIENTS: Record<Ingredient, { name: L; color: string; ink: string }> = {
  espresso: { name: { en: 'Espresso', tr: 'Espresso' }, color: '#5A2A14', ink: '#fff' },
  water: { name: { en: 'Hot water', tr: 'Sıcak su' }, color: '#8FD0E0', ink: '#12343B' },
  milk: { name: { en: 'Milk', tr: 'Süt' }, color: '#E9C9A0', ink: '#3A1D10' },
  foam: { name: { en: 'Foam', tr: 'Köpük' }, color: '#FFFFFF', ink: '#3A1D10' },
};

export type Drink = {
  id: DrinkId;
  name: L;
  about: L;
  /** Poured in this order, in ml. */
  recipe: [Ingredient, number][];
  cap: number;
  /** What a customer order asks you to do before building the cup. */
  prep: Tool[];
  /** Lesson that teaches it. */
  lesson: string;
  tip: L;
};

export const DRINKS: Record<DrinkId, Drink> = {
  espresso: {
    id: 'espresso', name: { en: 'Espresso', tr: 'Espresso' }, cap: 70, prep: ['grind', 'tamp', 'shot'], lesson: 'shot',
    recipe: [['espresso', 40]],
    about: { en: 'Small, strong and the base of almost everything.', tr: 'Küçük, güçlü ve neredeyse her şeyin temeli.' },
    tip: { en: '18 g in, 36 g out, 25–30 seconds.', tr: '18 g kahve, 36 g espresso, 25–30 saniye.' },
  },
  americano: {
    id: 'americano', name: { en: 'Americano', tr: 'Americano' }, cap: 220, prep: ['shot'], lesson: 'americano',
    recipe: [['water', 120], ['espresso', 40]],
    about: { en: 'Espresso opened up with hot water.', tr: 'Sıcak suyla açılmış espresso.' },
    tip: { en: 'Water first, espresso on top, and the crema survives.', tr: 'Önce su, üstüne espresso. Krema böyle korunur.' },
  },
  macchiato: {
    id: 'macchiato', name: { en: 'Macchiato', tr: 'Macchiato' }, cap: 90, prep: ['shot', 'stretch'], lesson: 'macchiato',
    recipe: [['espresso', 40], ['foam', 15]],
    about: { en: 'Espresso “stained” with a spoon of foam.', tr: 'Bir kaşık köpükle “lekelenmiş” espresso.' },
    tip: { en: 'Only a touch of foam. Coffee stays in charge.', tr: 'Sadece bir dokunuş köpük. Başrol kahvede.' },
  },
  latte: {
    id: 'latte', name: { en: 'Latte', tr: 'Latte' }, cap: 300, prep: ['shot', 'steam'], lesson: 'latte',
    recipe: [['espresso', 40], ['milk', 180], ['foam', 20]],
    about: { en: 'Mostly milk, soft and mild.', tr: 'Çoğu süt, yumuşak içimli.' },
    tip: { en: 'Lots of milk, about 1 cm of foam.', tr: 'Bol süt, yaklaşık 1 cm köpük.' },
  },
  cappuccino: {
    id: 'cappuccino', name: { en: 'Cappuccino', tr: 'Cappuccino' }, cap: 210, prep: ['shot', 'stretch', 'steam'], lesson: 'cappuccino',
    recipe: [['espresso', 40], ['milk', 60], ['foam', 60]],
    about: { en: 'Coffee, milk and foam in balance.', tr: 'Kahve, süt ve köpük dengede.' },
    tip: { en: 'As much foam as milk.', tr: 'Süt kadar köpük.' },
  },
  flatwhite: {
    id: 'flatwhite', name: { en: 'Flat white', tr: 'Flat white' }, cap: 210, prep: ['shot', 'steam'], lesson: 'flatwhite',
    recipe: [['espresso', 40], ['milk', 110], ['foam', 10]],
    about: { en: 'Smaller than a latte, so the coffee tastes stronger.', tr: 'Latte’den küçük, bu yüzden kahvesi daha belirgin.' },
    tip: { en: 'Less milk than a latte and a very thin foam.', tr: 'Latte’den az süt, incecik köpük.' },
  },
  turkish: {
    id: 'turkish', name: { en: 'Turkish coffee', tr: 'Türk kahvesi' }, cap: 90, prep: ['cezve'], lesson: 'cezve',
    recipe: [],
    about: { en: 'Powder-fine coffee, cooked slowly in a cezve.', tr: 'Pudra gibi öğütülmüş, cezvede ağır ağır pişen kahve.' },
    tip: { en: 'Cold water, low heat, never let it boil.', tr: 'Soğuk su, kısık ateş, asla kaynatma.' },
  },
};

export type Layer = { ing: Ingredient; ml: number };

export function scoreBuild(id: DrinkId, layers: Layer[]): Result {
  const { recipe, tip } = DRINKS[id];
  const got = (ing: Ingredient) => layers.filter((l) => l.ing === ing).reduce((a, l) => a + l.ml, 0);
  const extra = layers.find((l) => !recipe.some(([i]) => i === l.ing));
  if (extra) {
    const n = INGREDIENTS[extra.ing].name;
    return { score: 0.1, msg: { en: `No ${n.en.toLowerCase()} in this one. ${tip.en}`, tr: `Bunda ${n.tr.toLocaleLowerCase('tr')} yok. ${tip.tr}` } };
  }
  // Tolerance is 20% of the target, at least 8 ml.
  let worst: { ing: Ingredient; over: boolean; s: number } | null = null;
  let sum = 0;
  for (const [ing, ml] of recipe) {
    const d = got(ing) - ml;
    const tol = Math.max(8, ml * 0.2);
    const s = Math.abs(d) <= tol ? 1 : Math.max(0, 0.75 * (1 - (Math.abs(d) - tol) / Math.max(ml, 25)));
    sum += s;
    if (s < 1 && (!worst || s < worst.s)) worst = { ing, over: d > 0, s };
  }
  let score = sum / recipe.length;
  const seen = layers.map((l) => l.ing).filter((x, i, a) => a.indexOf(x) === i);
  const inOrder = seen.every((x, i) => x === recipe[i]?.[0]);
  if (worst) {
    const n = INGREDIENTS[worst.ing].name;
    // One badly wrong layer means a different drink, however good the rest is.
    score = Math.min(score, 0.45 + worst.s * 0.45);
    return {
      score: inOrder ? score : score * 0.8,
      msg: {
        en: `${worst.over ? 'Too much' : 'Not enough'} ${n.en.toLowerCase()}. ${tip.en}`,
        tr: `${n.tr} ${worst.over ? 'fazla' : 'az'}. ${tip.tr}`,
      },
    };
  }
  if (!inOrder) return { score: 0.7, msg: { en: `Right amounts, wrong order. ${tip.en}`, tr: `Miktarlar doğru, sıra yanlış. ${tip.tr}` } };
  return { score: 1, msg: { en: `That’s a proper ${DRINKS[id].name.en.toLowerCase()}.`, tr: `İşte tam bir ${DRINKS[id].name.tr.toLocaleLowerCase('tr')}.` } };
}
