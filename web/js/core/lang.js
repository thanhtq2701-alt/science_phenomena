/**
 * English version, only with ?lang=en in the address. The site stays Vietnamese by default.
 * en.js holds the dictionary: menus and buttons (UI) and the translated simulations (SIMS). Other simulations stay Vietnamese.
 */
import { UI, SIMS } from './en.js';

export const ENGLISH = new URLSearchParams(globalThis.location?.search ?? '').get('lang') === 'en';

/** Splits a dictionary into exact strings and patterns: {n} stands for a number, {} for any text */
function compile(dict) {
  const patterns = Object.entries(dict).filter(([vi]) => /\{n?\}/.test(vi)).map(([vi, en]) => {
    const source = vi.replace(/[.*+?^$()|[\]\\/]/g, '\\$&').replace(/\{n\}/g, '(\\d+)').replace(/\{\}/g, '(.+)');
    return [new RegExp(`^${source}$`), en];
  });
  return { exact: new Map(Object.entries(dict)), patterns };
}

/** Returns the English text, or the same text when the dictionary does not have it */
function translate(dict, str) {
  if (dict.exact.has(str)) return dict.exact.get(str);
  for (const [pattern, en] of dict.patterns) {
    const found = str.match(pattern);
    if (!found) continue;
    let i = 1;
    return en.replace(/\{n?\}/g, () => translate(dict, found[i++]).replace(/(\d),(?=\d)/g, '$1.'));
  }
  return str;
}

const ui = compile(UI);
const sims = Object.fromEntries(Object.entries(SIMS).map(([id, dict]) => [id, compile(dict)]));
export const ENGLISH_SIMS = Object.keys(SIMS);

/** Text of the site itself: menus, buttons, headings */
export const tr = (str) => (ENGLISH ? translate(ui, String(str)) : str);

// The simulation being shown. Its canvas text and metrics are translated as they are drawn.
let current = null;
export function useSim(id) { current = (ENGLISH && sims[id]) || null; }
export const simText = (str) => (current ? translate(current, String(str)) : str);
/** Vietnamese writes 1,5 and English writes 1.5 */
export const decimalComma = () => !current;

/** Lower case without accents, so that a search typed without them still finds the text */
export const plainText = (str) => str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); // đ is a letter of its own, not d with an accent

const mapText = (value, fn) => (Array.isArray(value) ? value.map((v) => mapText(v, fn)) : typeof value === 'string' ? fn(value) : value);

/** Copy of a simulation with English titles, theory, quiz and control labels. Untranslated simulations are returned as they are. */
export function localizeSim(sim) {
  const dict = ENGLISH && sims[sim.id];
  if (!dict) return sim;
  const t = (value) => mapText(value, (s) => translate(dict, s));
  const texts = Object.fromEntries(['title', 'summary', 'equation', 'theory', 'observe', 'exam'].map((key) => [key, t(sim[key])]));
  return {
    ...sim, ...texts, english: true,
    keywords: [...sim.keywords, ...sim.keywords.map(t), sim.title],
    quiz: { ...sim.quiz, question: t(sim.quiz.question), options: t(sim.quiz.options), explanation: t(sim.quiz.explanation) },
    params: sim.params.map((p) => ({ ...p, label: t(p.label), options: p.options?.map(([value, name]) => [value, t(name)]) })),
    actions: sim.actions?.map((a) => ({ ...a, label: t(a.label) }))
  };
}

export function localizeCurriculum(curriculum) {
  return { ...curriculum, subjects: curriculum.subjects.map((s) => ({ ...s, name: tr(s.name), short: tr(s.short), tagline: tr(s.tagline), chapters: s.chapters.map((c) => ({ ...c, title: tr(c.title) })) })) };
}
