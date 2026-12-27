export type Lang = 'tr' | 'en';
export type L = Record<Lang, string>;
export type Tool = 'grind' | 'tamp' | 'shot' | 'stretch' | 'steam' | 'cezve' | 'bloom' | 'v60';
export type Ingredient = 'espresso' | 'water' | 'milk' | 'foam';
export type DrinkId = 'espresso' | 'americano' | 'macchiato' | 'latte' | 'cappuccino' | 'flatwhite' | 'turkish';
export type Art = { tool: Tool; p: number } | { drink: DrinkId } | { icon: 'beans' };

export type Step =
  | { k: 'info'; art: Art; title: L; body: L }
  | { k: 'quiz'; q: L; options: L[]; answer: number; why: L }
  | { k: 'order'; q: L; items: L[] }
  /** blind: the target zone is hidden, so the player works from memory. */
  | { k: 'gauge'; tool: Tool; blind?: boolean }
  | { k: 'build'; drink: DrinkId; blind?: boolean };

export type Lesson = { id: string; title: L; steps: Step[] };
export type Chapter = { id: string; title: L; color: string; dark: string; lessons: Lesson[] };
export type Result = { score: number; msg: L };
