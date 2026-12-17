import { describe, expect, it } from "vitest";
import { deliveryOk, haccpStatus, logStatus, missingToday } from "./haccp";

describe("HACCP", () => {
  it("status temperature prema rasponu uređaja", () => {
    expect(haccpStatus(3, 0, 4)).toBe("ok");
    expect(haccpStatus(4, 0, 4)).toBe("ok");
    expect(haccpStatus(4.1, 0, 4)).toBe("upozorenje");
    expect(haccpStatus(-17, -25, -18)).toBe("upozorenje");
  });
  it("mjerenje nepoznatog uređaja je upozorenje", () => {
    expect(logStatus({ id: "1", date: "2026-12-17", time: "08:00", deviceId: "x", temp: 2, note: "" }, [])).toBe("upozorenje");
  });
  it("prijem robe i nedostajuća mjerenja", () => {
    expect(deliveryOk({ temp: 3.9, maxTemp: 4, packagingOk: true })).toBe(true);
    expect(deliveryOk({ temp: 3, maxTemp: 4, packagingOk: false })).toBe(false);
    expect(deliveryOk({ temp: 6, maxTemp: 4, packagingOk: true })).toBe(false);
    const devices = [{ id: "a", name: "A", min: 0, max: 4 }, { id: "b", name: "B", min: 0, max: 4 }];
    expect(missingToday(devices, [{ id: "1", date: "2026-12-17", time: "08:00", deviceId: "a", temp: 2, note: "" }], "2026-12-17").map((d) => d.id)).toEqual(["b"]);
  });
});
