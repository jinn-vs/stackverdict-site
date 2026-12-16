/** Vendor logo on white, never cropped. Falls back to the first letter. */
export default function ToolLogo({ src, name, size = 48 }: { src: string | null; name: string; size?: number }) {
  const style = { width: size, height: size };
  if (!src)
    return (
      <span style={style} className="icon-circle shrink-0 text-[18px] font-bold" aria-hidden>
        {name.charAt(0).toUpperCase()}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- vendor logos live on arbitrary hosts
    <img src={src} alt={`${name} logo`} width={size} height={size} loading="lazy" style={style} className="shrink-0 rounded-[var(--radius-lg)] border border-hairline bg-white object-contain p-1" />
  );
}
