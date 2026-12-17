/**
 * Horevio znak: dva stupa (arhitektura, kuća), tanka linija tanjura između njih
 * i luk poklopca (cloche) iznad nje. Diskretna geometrija slova H, bez podloge.
 */
export function HorevioMark({ size = 28, className = "", color = "currentColor" }: { size?: number; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M8.5 5.5v21M23.5 5.5v21" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.5 18.25h15" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10.75 18.25c.55-4.1 2.6-6.35 5.25-6.35s4.7 2.25 5.25 6.35" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="16" cy="10.1" r="0.95" fill={color} />
    </svg>
  );
}

export function Logo({ light = false, size = 26 }: { light?: boolean; size?: number }) {
  return (
    <span className={`inline-flex items-center gap-2 ${light ? "text-white" : "text-ink"}`}>
      <HorevioMark size={size} />
      <span className="font-serif text-[22px] font-medium leading-none tracking-[-0.025em]">Horevio</span>
    </span>
  );
}
