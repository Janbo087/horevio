/**
 * Podaci pružatelja usluge za pravne stranice. Upisati prije javnog lansiranja.
 * Dok su polja prazna, stranice prikazuju napomenu da podaci nedostaju.
 */
export const LEGAL = {
  operator: "",
  oib: "",
  address: "",
  email: "",
  updated: "17. 12. 2026.",
};
export const legalComplete = Boolean(LEGAL.operator && LEGAL.oib && LEGAL.address && LEGAL.email);
