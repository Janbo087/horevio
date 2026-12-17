import type { DeliveryCheck, TempDevice, TempLog } from "./types";

export type HaccpStatus = "ok" | "upozorenje";

export function haccpStatus(temp: number, min: number, max: number): HaccpStatus {
  return temp >= min && temp <= max ? "ok" : "upozorenje";
}

export function logStatus(log: TempLog, devices: TempDevice[]): HaccpStatus {
  const d = devices.find((x) => x.id === log.deviceId);
  return d ? haccpStatus(log.temp, d.min, d.max) : "upozorenje";
}

/** Preporuka prijema robe: temperatura ispod maksimuma i ispravna ambalaža. */
export const deliveryOk = (c: Pick<DeliveryCheck, "temp" | "maxTemp" | "packagingOk">) => c.temp <= c.maxTemp && c.packagingOk;

/** Uređaji bez ijednog mjerenja na zadani dan. */
export const missingToday = (devices: TempDevice[], logs: TempLog[], date: string) =>
  devices.filter((d) => !logs.some((l) => l.deviceId === d.id && l.date === date));
