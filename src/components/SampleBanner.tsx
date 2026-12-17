import { Eraser, FlaskConical, RotateCcw } from "lucide-react";
import { useStore, emptyState, sampleState } from "../store";

export function SampleBanner() {
  const { state, replace, toast } = useStore();
  const hasData = state.ingredients.length + state.dishes.length > 0;
  if (state.isSample) {
    return (
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 text-sm text-amber-900">
          <FlaskConical size={18} className="mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold">Primjer podataka.</span> Namirnice, cijene, jela i dobavljači su izmišljeni i služe samo za isprobavanje.
          </div>
        </div>
        <button
          className="btn shrink-0 border border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
          onClick={() => {
            if (confirm("Obrisati primjer podataka i krenuti od nule?")) {
              replace(emptyState());
              toast("Primjer obrisan. Krenite s prvom namirnicom ili eRačunom.");
            }
          }}
        >
          <Eraser size={16} /> Obriši primjer i kreni od nule
        </button>
      </div>
    );
  }
  if (!hasData) {
    return (
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-slate-600">Prazan radni prostor. Dodajte namirnice ručno, učitajte eRačun ili vratite primjer.</div>
        <button
          className="btn-ghost shrink-0"
          onClick={() => {
            replace(sampleState());
            toast("Primjer podataka vraćen.");
          }}
        >
          <RotateCcw size={16} /> Vrati primjer podataka
        </button>
      </div>
    );
  }
  return null;
}
