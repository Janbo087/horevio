import { useEffect } from "react";
import { useStore, type TourStep } from "../store";

/** Pokreće akciju stranice kad vođena tura zatraži zadani korak. */
export function useTour(step: TourStep, run: () => void) {
  const { tour, clearTour } = useStore();
  useEffect(() => {
    if (tour?.step !== step) return;
    const t = setTimeout(() => {
      run();
      clearTour();
    }, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour?.nonce]);
}

export function scrollToId(id: string) {
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
