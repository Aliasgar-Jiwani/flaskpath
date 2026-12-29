export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" className="brand-mark-felt" />
      <path d="M8 9h16v17H8z" fill="#fff" />
      <path d="M11 16h10M11 20h7" stroke="#3b3da8" strokeWidth="2" />
      <circle cx="16" cy="9" r="3.5" className="brand-mark-pin" />
    </svg>
  );
}
