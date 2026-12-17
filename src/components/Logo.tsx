export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={import.meta.env.BASE_URL + "icon.svg"} alt="" className="h-8 w-8 rounded-[10px] shadow-sm" />
      <span className={`text-lg font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>Horevio</span>
    </div>
  );
}
