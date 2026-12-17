export type MeClass = "zvijezda" | "konj" | "zagonetka" | "pas";

export interface MeInput { id: string; margin: number; sales: number }
export interface MeResult extends MeInput { cls: MeClass; share: number; highMargin: boolean; highPopularity: boolean }

export const ME_LABEL: Record<MeClass, { name: string; hint: string }> = {
  zvijezda: { name: "Zvijezde", hint: "Visoka marža, puno prodaje. Zadržati, istaknuti na jelovniku." },
  konj: { name: "Radni konji", hint: "Puno prodaje, niska marža. Smanjiti trošak porcije ili lagano podići cijenu." },
  zagonetka: { name: "Zagonetke", hint: "Visoka marža, malo prodaje. Bolja pozicija na jelovniku, preporuka konobara." },
  pas: { name: "Psi", hint: "Niska marža, malo prodaje. Preraditi ili ukloniti." },
};

/**
 * Menu engineering (Kasavana i Smith): marža se uspoređuje s ponderiranom prosječnom maržom,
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
    const cls: MeClass = highMargin ? (highPopularity ? "zvijezda" : "zagonetka") : highPopularity ? "konj" : "pas";
    return { ...i, share, highMargin, highPopularity, cls };
  });
  return { rows, avgMargin, popThreshold };
}
