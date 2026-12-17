export type MeClass = "nosioci" | "popularna" | "potencijal" | "prerada";

export interface MeInput { id: string; margin: number; sales: number }
export interface MeResult extends MeInput { cls: MeClass; share: number; highMargin: boolean; highPopularity: boolean }

export const ME_LABEL: Record<MeClass, { name: string; hint: string }> = {
  nosioci: { name: "Nosioci zarade", hint: "Visoka marža, puno prodaje. Zadrži i istakni na jelovniku." },
  popularna: { name: "Popularna, slaba marža", hint: "Puno prodaje, niska marža. Smanji trošak porcije ili lagano digni cijenu." },
  potencijal: { name: "Skriveni potencijal", hint: "Visoka marža, malo prodaje. Bolje pozicioniraj ili preporučuj gostima." },
  prerada: { name: "Za preradu ili micanje", hint: "Niska marža, malo prodaje. Preradi recept ili makni s jelovnika." },
};

/**
 * Zarada i prodaja po jelu (matrica marže i popularnosti): marža se uspoređuje s ponderiranom prosječnom maržom,
 * popularnost s pragom 70 % prosječnog udjela (0,7 / broj stavki).
 */
export function menuEngineering(items: MeInput[]): { rows: MeResult[]; avgMargin: number; popThreshold: number } {
  const total = items.reduce((s, i) => s + Math.max(0, i.sales), 0);
  const n = items.length;
  const avgMargin = total > 0 ? items.reduce((s, i) => s + i.margin * Math.max(0, i.sales), 0) / total : 0;
  const popThreshold = n ? 0.7 / n : 0;
  const rows = items.map((i) => {
    const share = total > 0 ? Math.max(0, i.sales) / total : 0;
    const highMargin = i.margin >= avgMargin;
    const highPopularity = share >= popThreshold;
    const cls: MeClass = highMargin ? (highPopularity ? "nosioci" : "potencijal") : highPopularity ? "popularna" : "prerada";
    return { ...i, share, highMargin, highPopularity, cls };
  });
  return { rows, avgMargin, popThreshold };
}
