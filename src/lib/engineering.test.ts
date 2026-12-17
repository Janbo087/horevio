import { describe, expect, it } from "vitest";
import { menuEngineering } from "./engineering";

describe("zarada i prodaja po jelu", () => {
  it("razvrstava jela u četiri skupine po marži i prodaji", () => {
    const { rows, avgMargin, popThreshold } = menuEngineering([
      { id: "star", margin: 15, sales: 200 },
      { id: "horse", margin: 8, sales: 300 },
      { id: "puzzle", margin: 18, sales: 30 },
      { id: "dog", margin: 6, sales: 20 },
    ]);
    expect(popThreshold).toBeCloseTo(0.175);
    expect(avgMargin).toBeCloseTo((15 * 200 + 8 * 300 + 18 * 30 + 6 * 20) / 550);
    const cls = Object.fromEntries(rows.map((r) => [r.id, r.cls]));
    expect(cls).toEqual({ star: "nosioci", horse: "popularna", puzzle: "potencijal", dog: "prerada" });
  });
  it("radi i bez prodaje", () => {
    const { rows } = menuEngineering([{ id: "a", margin: 1, sales: 0 }]);
    expect(rows[0].share).toBe(0);
  });
});
