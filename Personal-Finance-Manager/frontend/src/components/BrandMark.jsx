export default function BrandMark({ showName = true }) {
  return (
    <span className="brand-mark">
      <svg className="brand-mark__glyph" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="var(--color-accent)" />
        <rect x="7" y="15" width="3" height="6" rx="1.5" fill="var(--color-on-accent)" />
        <rect x="12.5" y="11" width="3" height="10" rx="1.5" fill="var(--color-on-accent)" />
        <rect x="18" y="7" width="3" height="14" rx="1.5" fill="var(--color-on-accent)" />
      </svg>
      {showName && <span className="brand-mark__name">Kosh</span>}
    </span>
  );
}
