import type { L, Result, Tool } from './types';

export type ToolSpec = {
  /** hold: value rises while pressed. stop: value rises on its own until tapped. */
  mode: 'hold' | 'stop';
  unit: string;
  start: number;
  max: number;
  lo: number;
  hi: number;
  /** units per real second */
  speed: number;
  title: L;
  hint: L;
  go: L;
  low: L;
  high: L;
  good: L;
};

export const TOOLS: Record<Tool, ToolSpec> = {
  grind: {
    mode: 'hold', unit: 'g', start: 0, max: 28, lo: 17.3, hi: 18.7, speed: 6,
    title: { en: 'Dose the basket', tr: 'Kahveyi dozla' },
    hint: { en: 'A double basket takes about 18 g of coffee.', tr: 'Çift kişilik sepete yaklaşık 18 g kahve girer.' },
    go: { en: 'Hold to grind', tr: 'Öğütmek için basılı tut' },
    low: { en: 'Too little coffee. The shot will run fast and thin.', tr: 'Kahve az kaldı. Shot hızlı ve sulu akar.' },
    high: { en: 'Overfilled. The puck has no room and water struggles through.', tr: 'Sepet fazla doldu. Suya yer kalmaz, akış zorlanır.' },
    good: { en: 'Right on 18 grams.', tr: 'Tam 18 gram.' },
  },
  tamp: {
    mode: 'hold', unit: 'kg', start: 0, max: 30, lo: 13, hi: 17, speed: 11,
    title: { en: 'Tamp it level', tr: 'Düz tampla' },
    hint: { en: 'Press firmly, about 15 kg, and keep the tamper flat.', tr: 'Yaklaşık 15 kg ile, tamper düz dururken bastır.' },
    go: { en: 'Hold to press', tr: 'Bastırmak için basılı tut' },
    low: { en: 'Too light. Water will find gaps in loose coffee.', tr: 'Hafif kaldı. Su, gevşek kahvede boşluk bulur.' },
    high: { en: 'Harder than you need. Save your wrist, level matters more.', tr: 'Gereğinden sert. Bileğini koru, düz olması daha önemli.' },
    good: { en: 'Firm, flat and even.', tr: 'Sıkı, düz ve dengeli.' },
  },
  shot: {
    mode: 'stop', unit: 'g', start: 0, max: 60, lo: 33, hi: 39, speed: 8,
    title: { en: 'Pull the shot', tr: 'Shot’ı çek' },
    hint: { en: '18 g in, about 36 g out. Stop the pump in time.', tr: '18 g kahveden yaklaşık 36 g espresso. Pompayı zamanında durdur.' },
    go: { en: 'Start the pump', tr: 'Pompayı başlat' },
    low: { en: 'Stopped early. Short, sharp and sour.', tr: 'Erken durdu. Az, keskin ve ekşi.' },
    high: { en: 'Ran too long. Watery and bitter at the end.', tr: 'Fazla aktı. Sonu sulu ve acı.' },
    good: { en: 'A balanced double with golden crema.', tr: 'Altın kremalı, dengeli bir double.' },
  },
  stretch: {
    mode: 'hold', unit: '%', start: 0, max: 100, lo: 22, hi: 34, speed: 21,
    title: { en: 'Stretch the milk', tr: 'Sütü esnet' },
    hint: { en: 'Keep the tip near the surface until the milk grows by about a quarter.', tr: 'Ucu yüzeye yakın tut, süt yaklaşık dörtte bir büyüsün.' },
    go: { en: 'Hold to add air', tr: 'Hava vermek için basılı tut' },
    low: { en: 'Barely any air. The milk stays flat.', tr: 'Hava az. Süt düz kalır.' },
    high: { en: 'Too much air. You get stiff, dry bubbles.', tr: 'Hava fazla. Sert ve kuru köpük olur.' },
    good: { en: 'Glossy, like wet paint.', tr: 'Islak boya gibi parlak.' },
  },
  steam: {
    mode: 'stop', unit: '°C', start: 5, max: 85, lo: 57, hi: 65, speed: 13,
    title: { en: 'Heat the milk', tr: 'Sütü ısıt' },
    hint: { en: 'Stop around 60 °C. Milk is sweetest here.', tr: '60 °C civarında dur. Süt en tatlı burada olur.' },
    go: { en: 'Open the steam', tr: 'Buharı aç' },
    low: { en: 'Still lukewarm.', tr: 'Hâlâ ılık.' },
    high: { en: 'Scalded. Above 70 °C milk loses its sweetness.', tr: 'Süt yandı. 70 °C üstünde tatlılığını kaybeder.' },
    good: { en: 'Hot, sweet and silky.', tr: 'Sıcak, tatlı ve ipeksi.' },
  },
  cezve: {
    mode: 'stop', unit: '%', start: 0, max: 110, lo: 80, hi: 97, speed: 17,
    title: { en: 'Watch the foam rise', tr: 'Köpüğü izle' },
    hint: { en: 'Take the cezve off just before the foam reaches the rim.', tr: 'Köpük ağza ulaşmadan hemen önce cezveyi al.' },
    go: { en: 'Light the stove', tr: 'Ocağı yak' },
    low: { en: 'Off too soon. The foam hasn’t formed yet.', tr: 'Erken aldın. Köpük daha oluşmadı.' },
    high: { en: 'It boiled over! The foam is gone.', tr: 'Taştı! Köpük gitti.' },
    good: { en: 'Thick foam, no boiling.', tr: 'Bol köpüklü, hiç kaynamadan.' },
  },
  bloom: {
    mode: 'hold', unit: 'g', start: 0, max: 70, lo: 27, hi: 35, speed: 15,
    title: { en: 'Bloom the coffee', tr: 'Ön demleme yap' },
    hint: { en: '15 g of coffee: wet it with twice its weight in water, then wait 30 seconds.', tr: '15 g kahveyi ağırlığının iki katı suyla ıslat, 30 saniye bekle.' },
    go: { en: 'Hold to pour', tr: 'Dökmek için basılı tut' },
    low: { en: 'Some grounds are still dry.', tr: 'Kahvenin bir kısmı kuru kaldı.' },
    high: { en: 'Too much. Water runs through before the gas escapes.', tr: 'Fazla geldi. Gaz çıkmadan su akıp gider.' },
    good: { en: 'It swells and bubbles. That’s fresh coffee.', tr: 'Kabarıp köpürüyor. Taze kahve böyle olur.' },
  },
  v60: {
    mode: 'hold', unit: 'g', start: 30, max: 330, lo: 238, hi: 262, speed: 50,
    title: { en: 'Pour in slow circles', tr: 'Yavaş daireler çizerek dök' },
    hint: { en: 'Finish at about 250 g of water in total.', tr: 'Toplamda yaklaşık 250 g suda bitir.' },
    go: { en: 'Hold to pour', tr: 'Dökmek için basılı tut' },
    low: { en: 'Short on water. The cup will be heavy.', tr: 'Su az. Kahve ağır olur.' },
    high: { en: 'Too much water. The cup will be weak.', tr: 'Su fazla. Kahve zayıf olur.' },
    good: { en: 'Clean and balanced.', tr: 'Temiz ve dengeli.' },
  },
};

/** 1 inside the target zone, falling to 0 once you are 1.5 zone-widths outside it. */
export function scoreGauge(tool: Tool, v: number): Result {
  const t = TOOLS[tool];
  if (v >= t.lo && v <= t.hi) return { score: 1, msg: t.good };
  const miss = v < t.lo ? t.lo - v : v - t.hi;
  const score = Math.max(0, 0.75 * (1 - miss / ((t.hi - t.lo) * 1.5)));
  return { score, msg: v < t.lo ? t.low : t.high };
}
